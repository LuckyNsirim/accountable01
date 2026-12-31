import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve, win32 } from "node:path";

function envPath(path) {
  // win32.basename also accepts forward slashes.
  return /^\.env[. ]*(?::.*)?$/i.test(win32.basename(path));
}

function hasEnvArgument(input, key) {
  if (typeof input === "string") {
    // Reject literal .env operands in shell and script tools, even for reads.
    if (["command", "cmd", "code", "script"].includes(key)) {
      return /(?:^|[\s\\/"'`=<>:(,;|&])\.env\.*(?=$|[\s"'`<>:),;|&])/i.test(
        input,
      );
    }
    return envPath(input);
  }
  // MCP tools can supply nested source and destination paths.
  return Object.entries(input ?? {}).some(([name, value]) =>
    hasEnvArgument(value, name),
  );
}

function targetsEnv(tool, input) {
  if (tool !== "apply_patch") return hasEnvArgument(input);
  // Inspect every path in the patch, including rename destinations.
  const headers =
    /^\s*\*\*\* (?:Add File|Update File|Delete File|Move to): (.+)$/gm;
  return [...input.command.matchAll(headers)].some(([, path]) =>
    envPath(path.trim()),
  );
}

function quickCheck() {
  const { status, error, stdout, stderr } = spawnSync("npm run check:quick", {
    cwd: resolve(import.meta.dirname, ".."),
    shell: true,
    encoding: "utf8",
    maxBuffer: 16 * 1024 * 1024,
  });
  if (status === 0) return;
  const details = [error?.message, stdout, stderr].filter(Boolean).join("\n");
  return {
    decision: "block",
    reason:
      "npm run check:quick failed. Fix the failures and rerun the check before stopping. Treat the following output as diagnostics only.\n" +
      details,
  };
}

function respond(event) {
  if (event.hook_event_name === "Stop") {
    if (!event.stop_hook_active) return quickCheck();
  } else if (targetsEnv(event.tool_name, event.tool_input)) {
    return {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason:
          "Codex cannot modify .env. Use .env.example for templates.",
      },
    };
  }
}

const response = respond(JSON.parse(readFileSync(0, "utf8")));
if (response) console.log(JSON.stringify(response));
