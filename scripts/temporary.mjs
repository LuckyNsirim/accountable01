import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import net from "node:net";
import { once } from "node:events";
export async function temporary() {
  const servers = [0, 1].map(() => net.createServer().listen(0, "127.0.0.1"));
  await Promise.all(servers.map((s) => once(s, "listening")));
  const [UI_PORT, API_PORT] = servers.map((s) => String(s.address().port));
  servers.forEach((s) => s.close());
  return {
    ...process.env,
    UI_PORT,
    API_PORT,
    CRM_TEST_DIR: mkdtempSync(join(tmpdir(), "accountable-")),
    CRM_DATE: "2026-12-29",
  };
}
