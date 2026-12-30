import { once } from "node:events";
import { spawnSync, fork } from "node:child_process";
import { temporary } from "./temporary.mjs";
import { rmSync } from "node:fs";
import { resolve } from "node:path";
const env = await temporary();
env.UV_CACHE_DIR ??= resolve(".uv-cache");
let dev;
try {
  for (const [cmd, ...args] of [
    ["uv", "run", "--frozen", "--offline", "pytest", "-q"],
    [process.execPath, "--test", "scripts/**/*.test.mjs"],
    [process.execPath, process.env.npm_execpath, "test", "-w", "frontend"],
    [process.execPath, "node_modules/@playwright/test/cli.js", "test"],
  ]) {
    if (args.includes("node_modules/@playwright/test/cli.js")) {
      dev = fork("scripts/dev.mjs", { env });
      await Promise.race([
        once(dev, "message"),
        once(dev, "exit").then(() => {
          throw Error("Service failed");
        }),
      ]);
    }
    const r = spawnSync(cmd, args, { env, stdio: "inherit" });
    if (r.error) console.error(r.error);
    if (r.error || r.status !== 0) process.exitCode = 1;
  }
} finally {
  if (dev?.connected) {
    dev.send("stop");
    await once(dev, "exit");
  }
  rmSync(env.CRM_TEST_DIR, { recursive: true, force: true, maxRetries: 4 });
}
