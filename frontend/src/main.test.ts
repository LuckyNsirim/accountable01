import { test, expect, vi, afterEach } from "vitest";
import { request } from "./api/client";
afterEach(() => vi.unstubAllGlobals());
test("SPEC-085 097 use local API and never replay an uncertain write", async () => {
  const fetch = vi.fn().mockRejectedValue(new TypeError("disconnected"));
  vi.stubGlobal("fetch", fetch);
  await expect(
    request("deals/42", "PATCH", { stage: "qualified" }),
  ).rejects.toMatchObject({ unknown: true });
  expect(fetch).toHaveBeenCalledOnce();
  expect(fetch.mock.calls[0][0]).toBe("/api/deals/42");
});
test("SPEC-093 113 error fields and impact survive transport", async () => {
  const error = {
    message: "Linked",
    fields: { organization_id: "Reassign" },
    impact: { allowed: false },
  };
  vi.stubGlobal("fetch", async () => Response.json({ error }, { status: 409 }));
  await expect(request("contacts/1", "DELETE")).rejects.toMatchObject({
    ...error,
    status: 409,
    unknown: false,
  });
});
