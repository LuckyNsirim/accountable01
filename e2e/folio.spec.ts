import { test, expect } from "./support/test";
import { fork, spawnSync } from "node:child_process";
import { once } from "node:events";
import { rmSync } from "node:fs";
import { temporary } from "../scripts/temporary.mjs";

test("SPEC-094 115 116 126 131 Folio forecast survives offline restart", async ({
  page: p,
  request,
}) => {
  test.setTimeout(90000);
  await p.addInitScript(() =>
    Object.defineProperty(navigator, "onLine", { get: () => false }),
  );
  const env = await temporary();
  const origin = "http://127.0.0.1:" + env.UI_PORT;
  const start = async () => {
    const dev = fork("scripts/dev.mjs", { env, execArgv: [] });
    await Promise.race([
      once(dev, "message"),
      once(dev, "exit").then(() => {
        throw Error("Startup failed");
      }),
    ]);
    return async () => {
      if (!dev.connected) return;
      dev.send("stop");
      await once(dev, "exit");
    };
  };
  let stop = await start();
  const api = origin + "/api/";
  const get = async (path: string) => (await request.get(api + path)).json();
  try {
    await p.setViewportSize({ width: 1600, height: 1000 });
    await p.goto(origin);
    await expect(p.locator(".feed").first()).toContainText("Overdue");
    await p.goto("about:blank");
    for (const row of (await get("deals")).items)
      expect((await request.delete(api + "deals/" + row.id)).status()).toBe(
        204,
      );
    for (const item of (await get("activities")).items)
      expect(
        (await request.delete(api + "activities/" + item.id)).status(),
      ).toBe(204);
    await p.goto(origin);
    await expect(p.getByText("No recent activity")).toBeVisible();
    await expect(p.getByText("No follow-ups due")).toBeVisible();
    await expect(p.locator(".points button")).toHaveCount(6);
    await p.goto(origin + "/deals");
    await expect(p.getByText("No deals yet")).toBeVisible();
    await p.goto(origin + "/pipeline");
    await expect(p.locator(".lane")).toHaveCount(6);
    await expect(p.locator(".card")).toHaveCount(0);
    await p.goto("about:blank");
    const person = (await get("contacts")).items[0];
    const cards = [
      [
        ["Store rollout", 42000],
        ["Team licenses", 18500],
        ["Studio expansion", 26000],
        ["Service plan", 12500],
        ["Regional launch", 21000],
      ],
      [
        ["Annual renewal", 32000],
        ["Fleet upgrade", 27500],
        ["Onboarding", 14500],
        ["Site survey", 16000],
      ],
      [
        ["Warehouse fit-out", 36000],
        ["Retail pilot", 18000],
        ["Support contract", 14000],
      ],
      [
        ["West coast launch", 24500],
        ["Platform renewal", 16000],
        ["Training series", 9500],
      ],
    ] as const;
    let id = 0;
    for (const [index, group] of cards.entries())
      for (const [name, amount] of group) {
        const data = {
          name,
          value_cents: amount * 100,
          main_contact_id: person.id,
          organization_id: person.organization_id,
          expected_close_date:
            name === "Annual renewal"
              ? "2026-12-22"
              : name === "Retail pilot"
                ? "2026-12-24"
                : "2027-01-12",
        };
        const row = await (await request.post(api + "deals", { data })).json();
        if (name === "Warehouse fit-out") id = row.id;
        for (const stage of ["qualified", "proposal", "negotiation"].slice(
          0,
          index,
        ))
          expect(
            (
              await request.patch(api + "deals/" + row.id, { data: { stage } })
            ).ok(),
          ).toBeTruthy();
      }
    await p.goto(origin);
    await expect(p.locator(".summary")).toContainText("$88,500");
    await p.getByText("Open pipeline").click();
    await expect(p.locator(".card").filter({ hasText: "Late" })).toHaveCount(2);
    const target = p.locator("[data-stage=negotiation] .card");
    const card = p.locator("#deal-" + id);
    await card.dragTo(target.nth(1), {
      targetPosition: { x: 36, y: 15 },
      steps: 20,
    });
    const verify = async () => {
      await expect(p.locator(".summary")).toContainText("$95,700");
      await expect(target.nth(1)).toContainText("Warehouse fit-out");
      await expect(target.nth(1)).toContainText("70%");
      await expect(p.locator("[data-stage=proposal] header")).toContainText(
        "$16,000",
      );
      await expect(p.locator("[data-stage=negotiation] header")).toContainText(
        "$60,200",
      );
      await expect(p.getByText("Saved locally")).toBeVisible();
      const b = await get("pipeline");
      expect(b.summary).toEqual({
        open_count: 15,
        open_value_cents: 32800000,
        expected_cents: 9570000,
      });
      expect(b.columns[2].value_cents).toBe(3200000);
      expect(b.columns[3].value_cents).toBe(8600000);
      expect(b.columns[3].cards[1].position).toBe(1);
      const events = (await get("deals/" + id + "/timeline")).items;
      expect(events).toHaveLength(3);
      expect(events[0].description).toBe("Moved from Proposal to Negotiation");
      expect((await get("dashboard")).recent[0]).toEqual(events[0]);
    };
    await verify();
    await p.reload();
    await verify();
    await p.goto("about:blank");
    await stop();
    stop = await start();
    await p.goto(origin + "/pipeline");
    await verify();
    await p.goto(origin + "/deals");
    await expect(
      p.getByRole("row").filter({ hasText: "Warehouse fit-out" }),
    ).toContainText("Negotiation");
    const other = (await get("pipeline")).columns[2].cards[0];
    const url = api + "deals/" + other.id;
    await request.patch(url, {
      data: { value_cents: 1000000, probability: 45 },
    });
    const initialSummary = (await get("dashboard")).summary;
    const before = initialSummary.expected_cents;
    const overrideChecks = async () => {
      const board = await get("pipeline");
      expect(board.summary.open_value_cents).toBe(
        initialSummary.open_value_cents,
      );
      expect(board.summary.expected_cents - before).toBe(250000);
      expect(board.columns[2]).toMatchObject({
        count: 1,
        value_cents: 1400000,
        expected_cents: 700000,
      });
      expect(board.columns[3]).toMatchObject({
        count: 5,
        value_cents: 9600000,
        expected_cents: 6720000,
      });
      const events = (await get("deals/" + other.id + "/timeline")).items;
      expect(events).toHaveLength(3);
      expect((await get("dashboard")).recent[0]).toEqual(events[0]);
      expect(
        (await get("deals")).items.find(
          (item: { id: number }) => item.id === other.id,
        ),
      ).toMatchObject({ stage: "negotiation", probability: 70, position: 1 });
    };
    await p.goto(origin + "/pipeline");
    const overridden = p.locator("#deal-" + other.id);
    await expect(overridden).toContainText("45%");
    await overridden.dragTo(target.nth(1), {
      targetPosition: { x: 40, y: 12 },
      steps: 18,
    });
    await expect(target.nth(1)).toHaveAttribute("id", "deal-" + other.id);
    await expect(target.nth(1)).toContainText("70%");
    await expect(p.getByText("Saved locally")).toBeVisible();
    await overrideChecks();
    await p.reload();
    await expect(target.nth(1)).toHaveAttribute("id", "deal-" + other.id);
    const ordered = (await get("pipeline")).columns[3].cards.map(
      (c: { id: number }) => c.id,
    );
    await p.goto("about:blank");
    await stop();
    stop = await start();
    await p.goto(origin + "/pipeline");
    await expect(target.nth(1)).toHaveAttribute("id", "deal-" + other.id);
    expect(
      (await get("pipeline")).columns[3].cards.map((c: { id: number }) => c.id),
    ).toEqual(ordered);
    await overrideChecks();
    expect((await get("dashboard")).summary.expected_cents - before).toBe(
      250000,
    );
    await p.goto("about:blank");
    await stop();
    const reset = process.env.npm_execpath
      ? spawnSync(process.execPath, [process.env.npm_execpath, "run", "seed"], {
          env,
          stdio: "inherit",
        })
      : spawnSync(
          "uv",
          ["run", "--offline", "--frozen", "-m", "backend.database.seed"],
          { env, stdio: "inherit" },
        );
    expect(reset.status).toBe(0);
    stop = await start();
    expect((await get("deals")).items).toHaveLength(22);
  } finally {
    await stop();
    rmSync(env.CRM_TEST_DIR, { recursive: true, force: true, maxRetries: 5 });
  }
});
