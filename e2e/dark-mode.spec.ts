import { test, expect, type Page, type Locator } from "@playwright/test";

const light = {
  page: "rgb(240, 244, 245)",
  surface: "rgb(255, 255, 255)",
  ink: "rgb(7, 59, 76)",
};
const dark = {
  page: "rgb(4, 35, 46)",
  surface: "rgb(0, 0, 0)",
  ink: "rgb(205, 216, 219)",
};

function switchOnRail(page: Page) {
  return page.getByRole("switch", { name: "Dark mode" });
}

async function checkFullRail(page: Page, message: string) {
  const rail = page.getByRole("complementary");
  const status = rail.getByRole("status");
  await expect(status).toHaveText(message);
  await page.evaluate(() => document.fonts.ready);
  const links = rail.getByRole("link");
  await expect(links).toHaveCount(5);
  for (const link of await links.all())
    await expect(link).toBeInViewport({ ratio: 1 });
  await expect(switchOnRail(page)).toBeInViewport({ ratio: 1 });
  await expect(status).toBeInViewport({ ratio: 1 });
}

test("SPEC-011 093 095 the full rail fits a short window in both modes", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 384 });
  await page.route("**/api/dashboard", (route) => route.abort(), { times: 1 });
  await page.goto("/");
  await checkFullRail(page, "Read failed");

  await switchOnRail(page).click();
  await expect(switchOnRail(page)).toBeChecked();
  await page.getByRole("button", { name: "Retry" }).click();
  await checkFullRail(page, "Saved locally");
});

test("SPEC-011 019 tabbing through a shorter rail keeps the status in view", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 320 });
  await page.goto("/contacts");
  const rail = page.getByRole("complementary");
  const status = rail.getByRole("status");
  await expect(status).toHaveText("Saved locally");
  const links = rail.getByRole("link");
  await expect(links).toHaveCount(5);
  for (const link of await links.all()) {
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(link).toBeInViewport({ ratio: 1 });
    await expect(switchOnRail(page)).toBeInViewport({ ratio: 1 });
    await expect(status).toBeInViewport({ ratio: 1 });
  }
  await page.keyboard.press("Tab");
  await expect(switchOnRail(page)).toBeFocused();
});

async function checkMode(page: Page, panel: Locator, mode: "light" | "dark") {
  const colors = mode === "dark" ? dark : light;
  await expect(switchOnRail(page)).toBeChecked({ checked: mode === "dark" });
  await expect(page.locator("body")).toHaveCSS("background-color", colors.page);
  await expect(page.locator("aside")).toHaveCSS(
    "background-color",
    colors.surface,
  );
  await expect(panel).toHaveCSS("background-color", colors.surface);
  await expect(panel).toHaveCSS("color", colors.ink);
}

test("SPEC-007 018 128 keyboard choice overrides a dark device and survives reloads", async ({
  page,
}) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/");
  const panel = page.locator(".funnel");
  const toggle = switchOnRail(page);
  await checkMode(page, panel, "light");
  await page.getByRole("link", { name: "Pipeline", exact: true }).focus();
  await page.keyboard.press("Tab");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveCSS("outline-style", "solid");
  await page.keyboard.press("Space");
  await expect(toggle).toBeFocused();
  await checkMode(page, panel, "dark");

  await page.getByRole("link", { name: "Open pipeline" }).click();
  const card = page.locator(".card article").first();
  await checkMode(page, card, "dark");
  await page.reload();
  await checkMode(page, card, "dark");
  await toggle.click();
  await checkMode(page, card, "light");
  await page.reload();
  await checkMode(page, card, "light");
});

test("SPEC-007 017 020 026 dark charts, lists, direct record links and validation", async ({
  page,
}) => {
  await page.route("**/api/dashboard", async (route) => {
    const response = await route.fetch();
    const json = await response.json();
    json.months[0].won_count = 0;
    json.months[0].won_cents = 0;
    json.months[1].won_count = 1;
    json.months[2].won_count = 22;
    await route.fulfill({ response, json });
  });
  await page.goto("/");
  await switchOnRail(page).click();
  await expect(page.locator(".revenue-label").first()).toHaveCSS(
    "fill",
    dark.ink,
  );
  await expect(page.locator(".recharts-line-curve")).toHaveCSS(
    "stroke",
    "rgb(6, 214, 160)",
  );
  const counts = page.locator(".plot .recharts-label");
  const shortBar = counts.filter({ hasText: /^1$/ }).first();
  await expect(shortBar).toHaveCSS("fill", light.ink);
  // A short bar leaves part of the digit over the black panel.
  await expect(shortBar).toHaveCSS("stroke", "rgb(247, 140, 107)");
  await expect(counts.filter({ hasText: /^0$/ }).first()).toHaveCSS(
    "fill",
    dark.ink,
  );

  for (const section of ["Organizations", "Contacts", "Deals"]) {
    await page.getByRole("link", { name: section, exact: true }).click();
    await expect(page.locator("tbody a").first()).toBeVisible();
    await checkMode(page, page.locator("section"), "dark");
  }
  const href = await page.locator("tbody a").first().getAttribute("href");
  await page.goto(href!);
  await checkMode(page, page.locator("section").first(), "dark");
  await page.getByRole("button", { name: "Edit", exact: true }).first().click();
  const dialog = page.getByRole("dialog");
  const field = dialog.getByLabel("Name (required)");
  await expect(dialog).toHaveCSS("background-color", dark.surface);
  await expect(dialog).toHaveCSS("color", dark.ink);
  await expect(field).toHaveCSS("background-color", dark.surface);
  await expect(field).toHaveCSS("color", dark.ink);
  await field.fill(" ");
  await dialog.getByRole("button", { name: "Save" }).click();
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(dialog.locator(".body")).toHaveCSS(
    "background-color",
    dark.page,
  );
  await expect(dialog.locator("small.alert")).toHaveCSS(
    "color",
    "rgb(255, 134, 162)",
  );
  await expect(dialog.getByRole("alert")).toHaveCSS(
    "color",
    "rgb(255, 134, 162)",
  );
  await page.keyboard.press("Escape");
  await dialog.getByRole("button", { name: "Discard" }).click();
  await page.getByRole("link", { name: "Pipeline", exact: true }).click();
  await checkMode(page, page.locator(".card article").first(), "dark");
});
