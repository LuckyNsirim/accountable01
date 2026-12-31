import { deleteFixture } from "./support/cleanup";
import { test, expect } from "./support/test";
test("SPEC-048 052 drag stays aligned after scrolling both axes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/pipeline");
  const board = page.locator(".board");
  const source = page.locator("[data-stage=proposal] .card").first();
  const target = page.locator("[data-stage=negotiation] .card").nth(1);
  await source.hover();
  await page.mouse.down();
  const start = (await source.boundingBox())!;
  await page.mouse.move(start.x + 20, start.y + 20);
  await expect(page.locator(".ghost")).toBeVisible();
  await board.evaluate((el) => el.scrollTo(190, 100));
  const box = (await target.boundingBox())!;
  await page.mouse.move(box.x + 60, box.y + 20, { steps: 6 });
  await expect(target.locator("..")).toHaveClass("marker");
  await page.keyboard.press("Escape");
  await page.mouse.up();
});
test("SPEC-048 052 053 059 132 pointer cancel, empty lane and pending lock", async ({
  page: p,
  request,
}) => {
  await p.setViewportSize({ width: 1600, height: 1000 });
  const before = await (await request.get("/api/pipeline")).json();
  const people = await (await request.get("/api/contacts")).json();
  const person = people.items[0];
  const d = await (
    await request.post("/api/deals", {
      data: {
        name: "Gap check",
        organization_id: person.organization_id,
        main_contact_id: person.id,
        value_cents: 10,
        expected_close_date: "2026-12-29",
      },
    })
  ).json();
  const path = "/api/deals/" + d.id;
  const card = p.locator("#deal-" + d.id);
  await request.patch(path, { data: { probability: 35 } });
  await p.goto("/pipeline");
  let writes = 0;
  p.on("request", (r) => {
    if (r.method() === "PATCH") writes++;
  });
  await card.dragTo(p.locator("h1"), { steps: 10 });
  expect(writes).toBe(0);
  const first = p.locator("[data-stage=new] .card").first();
  await card.dragTo(first, { targetPosition: { x: 30, y: 10 }, steps: 14 });
  await expect(first).toHaveAttribute("id", "deal-" + d.id);
  await expect(p.getByText("Saved locally")).toBeVisible();
  expect((await (await request.get(path + "/timeline")).json()).items).toEqual(
    [],
  );
  await expect(first).toContainText("35%");
  const lost = p.locator("[data-stage=lost]");
  // Exercise the empty target without modifying unrelated deals.
  await p.route(
    "**/api/pipeline",
    async (route) => {
      const res = await route.fetch(),
        body = await res.json();
      body.columns[5] = {
        ...body.columns[5],
        cards: [],
        count: 0,
        value_cents: 0,
      };
      await route.fulfill({ response: res, json: body });
    },
    { times: 1 },
  );
  await p.reload();
  await expect(first).toHaveAttribute("id", "deal-" + d.id);
  await expect(lost.locator(".card")).toHaveCount(0);
  let release!: () => void;
  const gate = new Promise<void>((done) => {
    release = done;
  });
  await p.route("**" + path, async (route) => {
    await gate;
    await route.continue();
  });
  await card.dragTo(lost, { targetPosition: { x: 60, y: 170 }, steps: 16 });
  try {
    await expect(lost.locator(".card")).toHaveCount(1);
    await expect(p.locator(".board")).toHaveAttribute("aria-busy", "true");
    await expect(p.getByRole("button", { name: "Add deal" })).toBeDisabled();
  } finally {
    release();
  }
  await expect(p.getByText("Saved locally")).toBeVisible();
  expect(writes).toBe(2);
  await p.goto("about:blank");
  await deleteFixture(request, path);
  expect((await (await request.get("/api/pipeline")).json()).summary).toEqual(
    before.summary,
  );
});
