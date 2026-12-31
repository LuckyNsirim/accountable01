import { once } from "node:events";
import { spawnSync, fork } from "node:child_process";
import { temporary } from "./temporary.mjs";
import { rmSync } from "node:fs";
import { resolve } from "node:path";
const env = await temporary();
env.UV_CACHE_DIR ??= resolve(".uv-cache");

function run(cmd, ...args) {
  const result = spawnSync(cmd, args, { env, stdio: "inherit" });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) process.exitCode = 1;
}

let dev;
try {
  run("uv", "run", "--frozen", "--offline", "pytest", "-q", "--cov");
  run(
    process.execPath,
    "--test",
    "--experimental-test-coverage",
    "--test-coverage-include=scripts/**/*.mjs",
    "--test-coverage-exclude=**/*.test.mjs",
    "--test-coverage-lines=80",
    "--test-coverage-branches=80",
    "--test-coverage-functions=80",
    "scripts/**/*.test.mjs",
  );
  run(process.execPath, process.env.npm_execpath, "test", "-w", "frontend");

  if (!process.argv.includes("--quick")) {
    dev = fork("scripts/dev.mjs", { env });
    await Promise.race([
      once(dev, "message"),
      once(dev, "exit").then(() => {
        throw Error("Service failed");
      }),
    ]);
    // Playwright sets FORCE_COLOR on workers. Avoid passing conflicting flags.
    if (env.NO_COLOR) {
      env.FORCE_COLOR ??= "0";
      delete env.NO_COLOR;
    }
    run(process.execPath, "node_modules/@playwright/test/cli.js", "test");
  }
} finally {
  if (dev?.connected) {
    dev.send("stop");
    await once(dev, "exit");
  }
  rmSync(env.CRM_TEST_DIR, { recursive: true, force: true, maxRetries: 4 });
}
