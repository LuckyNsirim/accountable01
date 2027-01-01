import { expect, type Locator, type Page } from "@playwright/test";

export async function expectFullyVisible(items: Locator, count = 1) {
  await expect(items).toHaveCount(count);
  for (let i = 0; i < count; i++) {
    const item = items.nth(i);
    await expect(item).toBeVisible();
    await expect(item).toBeInViewport({ ratio: 1 });
  }
}

export function switchOnRail(page: Page) {
  return page
    .getByRole("complementary")
    .getByRole("switch", { name: "Dark mode" });
}

export async function checkFullRail(page: Page, message: string) {
  const rail = page.getByRole("complementary");
  const status = rail.getByRole("status");
  await expect(status).toHaveText(message);
  await page.evaluate(() => document.fonts.ready);
  await expectFullyVisible(rail.getByRole("link"), 5);
  await expectFullyVisible(switchOnRail(page));
  await expectFullyVisible(status);
}
