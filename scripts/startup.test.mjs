import test from "node:test";
import assert from "node:assert/strict";
import net from "node:net";
import { fork, spawn } from "node:child_process";
import { once } from "node:events";
import { rmSync } from "node:fs";
import { temporary } from "./temporary.mjs";
import { resolve } from "node:path";
import { resolveConfig } from "vite";

test("the UI server excludes CRM storage from its file roots", async () => {
  const config = await resolveConfig({ root: "frontend" }, "serve");
  const database = resolve("data/accountable.sqlite3");
  for (const root of config.server.fs.allow) {
    assert.equal(database.startsWith(resolve(root)), false, root);
  }
});

async function bind(port) {
  const server = net
    .createServer((socket) => socket.destroy())
    .listen(+port, "127.0.0.1");
  await once(server, "listening");
  return server;
}

for (const busy of ["UI_PORT", "API_PORT"])
  test(
    "SPEC-122 busy " + busy + " releases companion",
    { timeout: 15000 },
    async () => {
      const env = await temporary();
      const server = await bind(env[busy]);
      const child = spawn(process.execPath, ["scripts/dev.mjs"], {
        env,
        stdio: "ignore",
      });
      try {
        assert.equal((await once(child, "exit"))[0], 1);
        const other = await bind(
          busy === "UI_PORT" ? env.API_PORT : env.UI_PORT,
        );
        other.close();
      } finally {
        server.close();
        rmSync(env.CRM_TEST_DIR, {
          recursive: true,
          force: true,
          maxRetries: 4,
        });
      }
    },
  );

test(
  "SPEC-115 120 121 122 restart intentionally empty file from another working directory",
  { timeout: 30000 },
  async () => {
    const env = await temporary();
    const api = "http://127.0.0.1:" + env.UI_PORT + "/api/";
    async function run(check) {
      const dev = fork(new URL("./dev.mjs", import.meta.url), [], {
        env,
        cwd: env.CRM_TEST_DIR,
      });
      try {
        await Promise.race([
          once(dev, "message"),
          once(dev, "exit").then(() => {
            throw Error("Startup failed");
          }),
        ]);
        await check();
      } finally {
        if (dev.connected) {
          dev.send("stop");
          await once(dev, "exit");
        }
      }
      for (const port of [env.API_PORT, env.UI_PORT])
        (await bind(port)).close();
    }
    const list = async (kind) => (await (await fetch(api + kind)).json()).items;
    try {
      await run(async () => {
        for (const kind of ["deals", "contacts", "organizations"]) {
          const rows = await list(kind);
          assert.ok(rows.length);
          for (const row of rows) {
            const url = new URL(api + kind + "/" + row.id);
            if (kind !== "organizations") {
              const impact = await (await fetch(url + "/deletion-impact")).json();
              url.searchParams.set("confirmed_counts", [
                impact.activities, impact.stage_events, impact.unfinished_tasks,
              ].join(","));
            }
            assert.equal((await fetch(url, { method: "DELETE" })).status, 204);
          }
        }
      });
      await run(async () => {
        for (const kind of ["organizations", "contacts", "deals", "activities"])
          assert.deepEqual(await list(kind), []);
      });
    } finally {
      rmSync(env.CRM_TEST_DIR, { recursive: true, force: true, maxRetries: 4 });
    }
  },
);

test(
  "SPEC-115 npm run dev starts the proxied app and shuts down",
  { timeout: 30000 },
  async () => {
    const env = await temporary();
    env.CRM_STOP_ON_EOF = "1";
    const dev = spawn(
      process.execPath,
      [process.env.npm_execpath, "run", "dev"],
      { env, stdio: ["pipe", "pipe", "inherit"] },
    );
    const exit = once(dev, "exit");
    try {
      await new Promise((resolve, reject) => {
        dev.stdout.on("data", (chunk) => {
          if (chunk.toString().includes("Ready http://")) resolve();
        });
        dev.once("exit", () => reject(Error("dev exited before readiness")));
      });
      const res = await fetch(
        "http://127.0.0.1:" + env.UI_PORT + "/api/dashboard",
      );
      assert.equal((await res.json()).months.length, 6);
    } finally {
      dev.stdin.end();
      assert.equal((await exit)[0], 0);
      rmSync(env.CRM_TEST_DIR, { recursive: true, force: true, maxRetries: 4 });
    }
  },
);
