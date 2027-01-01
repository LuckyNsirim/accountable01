import { test, expect } from "./support/test";
import {
  checkFullRail,
  expectFullyVisible,
  switchOnRail,
} from "./support/visibility";
import { mkdirSync } from "node:fs";
import type { Page } from "@playwright/test";

async function capture(page: Page, route: string, suffix: string) {
  await page.mouse.move(0, 0);
  await checkFullRail(page, "Saved locally");
  if (!route) {
    await expectFullyVisible(page.locator(".recharts-line-dot"), 6);
    await expectFullyVisible(page.locator(".revenue-label"), 6);
  }
  const name = (route || "dashboard") + "-" + suffix;
  await page.screenshot({ path: "test-results/review/" + name + ".png" });
}

test("SPEC-007 011 016 022 024 026 135 Folio review", async ({
  page: p,
  browser,
}) => {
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
      if (!route) {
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
      const toggle = switchOnRail(p);
      await expect(toggle).not.toBeChecked();
      await capture(p, route, width + (height === 1149 ? "-tall" : ""));
      if (
        width === 1600 &&
        height === 1000 &&
        (!route || route === "pipeline")
      ) {
        await toggle.click();
        await expect(toggle).toBeChecked();
        await toggle.blur();
        await capture(p, route, width + "-dark");
        await toggle.click();
        await expect(toggle).not.toBeChecked();
      }
    }
  }
});
