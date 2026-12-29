import { spawn } from "node:child_process";
import { createServer } from "vite";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
process.chdir(fileURLToPath(new URL("..", import.meta.url)));
const port = process.env.API_PORT || 8000;
let backend,
  ui,
  stopping = false;
async function stop(code) {
  if (stopping) return;
  stopping = true;
  backend?.stdin.end();
  await ui?.close();
  if (process.connected) process.disconnect();
  process.exitCode = code;
}
for (const sig of ["SIGINT", "SIGTERM"]) process.on(sig, () => stop(0));
if (process.env.CRM_TEST_DIR && process.env.CRM_STOP_ON_EOF) {
  process.stdin.resume();
  process.stdin.once("end", () => stop(0));
}
if (process.send)
  process.on("message", (m) => {
    if (m === "stop") {
      process.disconnect();
      stop(0);
    }
  });
try {
  ui = await createServer({ root: "frontend" });
  await ui.listen();
  process.env.CRM_RUN = String(process.pid);
  backend = spawn(
    "uv",
    ["run", "--offline", "--frozen", "-m", "backend.serve", port],
    { stdio: ["pipe", "inherit", "inherit"] },
  );
  backend.on("error", (e) => {
    console.error(e.message);
    stop(1);
  });
  backend.on("exit", () => {
    if (!stopping) {
      console.error("API stopped on port " + port);
      stop(1);
    }
  });
  for (let i = 0; !stopping; i++) {
    if (i >= 200) throw Error("API readiness timeout on " + port);
    await delay(100);
    const res = await fetch("http://127.0.0.1:" + port + "/api/health", {
      signal: AbortSignal.timeout(1000),
    }).catch(() => null);
    if (res?.ok && (await res.json()).pid === String(process.pid)) {
      console.log(
        "Ready " + ("http://127.0.0.1:" + ui.config.server.port + "/"),
      );
      process.send?.("ready");
      break;
    }
  }
} catch (e) {
  console.error(e.message);
  await stop(1);
}
