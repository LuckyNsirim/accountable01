import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";

process.env.UV_CACHE_DIR ??= resolve(".uv-cache");
const npm = [process.execPath, process.env.npm_execpath];
const uv = ["uv", "run", "--frozen", "--offline"];
const failures = [];

function check(label, [cmd, ...args]) {
  console.log("\n> " + label);
  const result = spawnSync(cmd, args, { stdio: "inherit" });
  if (result.error) console.error(result.error.message);
  if (result.status !== 0) failures.push(label);
}

// Gitleaks dir doesn't read .gitignore. Scan the actual working copies of
// tracked and new files without copying ignored secrets or local CRM data.
function scanWorktree() {
  const files = execFileSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    { encoding: "utf8" },
  );
  const root = mkdtempSync(join(tmpdir(), "accountable-scan-"));
  try {
    for (const file of files.split("\0")) {
      if (!file || !lstatSync(file, { throwIfNoEntry: false })?.isFile())
        continue;
      const dest = join(root, file);
      mkdirSync(dirname(dest), { recursive: true });
      copyFileSync(file, dest);
    }
    check("Gitleaks working tree", [
      ...npm,
      "run",
      "secrets",
      "--",
      "dir",
      root,
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true, maxRetries: 4 });
  }
}

const format = process.argv.includes("--format");
const commit = process.argv.includes("--commit");
if (!commit) {
  check("Prettier", [
    ...npm,
    "run",
    "prettier",
    "--",
    format ? "--write" : "--check",
  ]);
  check("Ruff format", [
    ...uv,
    "ruff",
    "format",
    "backend",
    ...(format ? [] : ["--check"]),
  ]);
}
if (!format) {
  check("ESLint", [...npm, "run", "lint"]);
  check("Ruff check", [...uv, "ruff", "check", "backend"]);
  check("TypeScript", [...npm, "run", "typecheck", "-w", "frontend"]);
  check("ty", [...uv, "ty", "check", "--error-on-warning", "backend"]);
  const secrets = [...npm, "run", "secrets", "--", "git"];
  if (!commit) check("Gitleaks history", [...secrets, "--log-opts=--all"]);
  check("Gitleaks index", [...secrets, "--staged"]);
}
if (!format && !commit) {
  try {
    scanWorktree();
  } catch (error) {
    console.error(error.message);
    failures.push("Gitleaks working tree");
  }
  const quick = process.argv.includes("--quick");
  check("Tests", [...npm, "test", ...(quick ? ["--", "--quick"] : [])]);
}

if (failures.length) {
  console.error("\nFailed checks: " + failures.join(", "));
  process.exitCode = 1;
} else {
  console.log(format ? "\nFormatting complete." : "\nAll checks passed.");
}
