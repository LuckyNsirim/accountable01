import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import config from "../.codex/hooks.json" with { type: "json" };

function hook(event, input, cwd = "frontend") {
  const [group] = config.hooks[event];
  if (group.matcher) assert.match(input.tool_name, new RegExp(group.matcher));
  const result = spawnSync(group.hooks[0].command, {
    cwd,
    shell: true,
    encoding: "utf8",
    input: JSON.stringify({ hook_event_name: event, ...input }),
  });
  assert.equal(result.status, 0, result.stderr);
  return result.stdout ? JSON.parse(result.stdout) : {};
}

function preTool(tool_name, tool_input) {
  return hook("PreToolUse", { tool_name, tool_input }).hookSpecificOutput;
}

test("Codex rejects .env patch targets, shell access and file tool destinations", () => {
  for (const header of [
    "Add File: .env",
    "Update File: nested/.env",
    "Delete File: C:\\work\\.ENV",
    "Update File: notes\n*** Move to: .env",
  ]) {
    const command = "*** Begin Patch\n*** " + header + "\n*** End Patch";
    const output = preTool("apply_patch", { command });
    assert.equal(output.hookEventName, "PreToolUse");
    assert.equal(output.permissionDecision, "deny");
  }
  for (const command of [
    'Set-Content -LiteralPath ".\\.env" value',
    "echo value >>dir/.env",
    "mv settings '.env'",
  ]) {
    assert.equal(preTool("Bash", { command }).permissionDecision, "deny");
  }
  const move = preTool("mcp__fs__move_file", { destination: "sub/.env" });
  assert.equal(move.permissionDecision, "deny");
  const script = preTool("mcp__node_repl__js", {
    code: "fs.writeFileSync('.env', 'value')",
  });
  assert.equal(script.permissionDecision, "deny");
});

test("Codex allows templates, code and documentation about .env", () => {
  const command =
    "*** Begin Patch\n*** Add File: .env.example\n+# Copy to .env\n*** End Patch";
  assert.equal(preTool("apply_patch", { command }), undefined);
  assert.equal(
    preTool("Bash", { command: "echo text > .env.example" }),
    undefined,
  );
  assert.equal(
    preTool("Bash", { command: "node -p process.env.CI" }),
    undefined,
  );
  assert.equal(
    preTool("mcp__fs__write_file", {
      path: "README.md",
      content: "Copy the template to .env",
    }),
    undefined,
  );
});

test("Stop returns failed quick checks once, then allows stopping", (t) => {
  const root = mkdtempSync(join(tmpdir(), "accountable-hook-"));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 4 }));
  execFileSync("git", ["init", "--quiet"], { cwd: root });
  const cwd = join(root, "scripts");
  mkdirSync(cwd);
  copyFileSync("scripts/codex-hook.mjs", join(cwd, "codex-hook.mjs"));
  const child = join(root, "probe.cjs");
  const count = join(root, "runs");
  const pkg = { scripts: { "check:quick": "node probe.cjs" } };
  writeFileSync(join(root, "package.json"), JSON.stringify(pkg));
  const mark = "require('node:fs').appendFileSync('runs', 'x');";
  writeFileSync(
    child,
    mark + "console.error('probe failed'); process.exit(1);",
  );

  const stop = (stop_hook_active) => hook("Stop", { stop_hook_active }, cwd);
  const failure = stop(false);
  assert.equal(failure.decision, "block");
  assert.match(failure.reason, /probe failed/);
  assert.deepEqual(stop(true), {});
  assert.equal(readFileSync(count, "utf8"), "x");

  writeFileSync(child, mark);
  assert.deepEqual(stop(false), {});
  assert.equal(readFileSync(count, "utf8"), "xx");
});
