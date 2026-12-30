import { test, expect } from "./support/test";
import { mkdirSync } from "node:fs";
test("SPEC-007 016 022 024 135 Folio review", async ({ page: p, browser }) => {
  test.setTimeout(90000);
  console.log("Chrome", browser.version());
  mkdirSync("test-results/review", { recursive: true });
  for (const [width, height] of [
    [1366, 768],
    [1600, 1000],
    [1600, 1149],
    [1320, 800],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height });
    for (const route of [
      "",
      "pipeline",
      "organizations",
      "contacts",
      "deals",
    ]) {
      await p.goto("/" + route);
      await expect(p.getByText("Saved locally")).toBeVisible();
      if (!route) {
        await expect(p.locator(".recharts-line-dot")).toHaveCount(6);
        const point = p.locator(".points button").first();
        await point.focus();
        await expect(p.locator("output")).toContainText("2026-07");
        await point.blur();
      } else if (route === "pipeline")
        await expect(p.locator(".lane")).toHaveCount(6);
      else await expect(p.locator("tbody a").first()).toBeVisible();
      await p.evaluate(() => document.fonts.ready);
      await expect(p.locator("nav a.active")).toHaveCount(1);
      expect(
        await p.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (height === 1149 && !route) {
        for (const feed of await p.locator(".feed").all())
          expect(
            await feed.evaluate((el) => el.scrollHeight - el.clientHeight),
          ).toBeLessThanOrEqual(1);
      }
      if (route === "pipeline") {
        await expect(
          p.locator(".lane").first().locator("header + button"),
        ).toHaveText("Add deal");
      }
      await p.screenshot({
        path:
          "test-results/review/" +
          (route || "dashboard") +
          "-" +
          width +
          (height === 1149 ? "-tall" : "") +
          ".png",
      });
    }
  }
});
