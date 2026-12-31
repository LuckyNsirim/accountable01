import { expect, type APIRequestContext } from "@playwright/test";

export async function deleteFixture(request: APIRequestContext, path: string) {
  const preview = await request.get(path + "/deletion-impact");
  expect(preview.status()).toBe(200);
  const impact = await preview.json();
  expect(impact.allowed).toBe(true);
  const counts = [
    impact.activities,
    impact.stage_events,
    impact.unfinished_tasks,
  ].join(",");
  const suffix = path.includes("/organizations/") ? "" : "?confirmed_counts=" + counts;
  expect((await request.delete(path + suffix)).status()).toBe(204);
}
