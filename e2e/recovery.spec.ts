import { test, expect } from "@playwright/test";
test("SPEC-099 storage guidance clears after retry", async ({ page }) => {
  const message = "Check access to data/test.sqlite3.";
  await page.route("**/api/pipeline", (route) => route.fulfill({
    status: 500,
    json: { error: { code: "unavailable", message } },
  }), { times: 1 });
  await page.goto("/pipeline");
  await expect(page.getByRole("alert")).toContainText(message);
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.locator(".board")).toBeVisible();
  await expect(page.getByText(message)).toHaveCount(0);
});
test("SPEC-023 Back after deletion replaces cached details", async ({
  page,
  request,
}) => {
  const path = "/api/organizations";
  const name = "Deleted history record";
  const { id } = await (await request.post(path, { data: { name } })).json();
  await page.goto("/organizations/" + id);
  await expect(page.getByRole("heading", { name })).toBeVisible();
  await page.getByRole("link", { name: "Organizations", exact: true }).click();
  await expect(page.getByRole("link", { name })).toBeVisible();
  expect((await request.delete(path + "/" + id)).status()).toBe(204);
  await page.goBack();
  await expect(page.getByText(/This record is unavailable/)).toBeVisible();
  await expect(page.getByRole("heading", { name })).toHaveCount(0);
});
for (const mode of ["reject", "unknown", "stale"])
  test("SPEC-096 097 098 " + mode, async ({ page: p }) => {
    let writes = 0,
      failRead = false;
    await p.route("**/api/pipeline", (route) =>
      failRead ? route.abort() : route.continue(),
    );
    await p.route("**/api/deals/*", async (route) => {
      if (route.request().method() !== "PATCH") return route.continue();
      writes++;
      if (mode === "reject")
        return route.fulfill({
          status: 409,
          json: { error: { message: "Move rejected" } },
        });
      const response = await route.fetch();
      if (mode === "unknown") return route.abort();
      failRead = true;
      return route.fulfill({ response });
    });
    await p.goto("/pipeline");
    const from = p.locator("[data-stage=proposal] .card").first();
    const id = await from.getAttribute("id");
    await from.focus();
    for (const key of ["Space", "ArrowRight", "Space"])
      await p.keyboard.press(key);
    if (mode === "stale") {
      await expect(p.getByText(/may be stale/)).toBeVisible();
      failRead = false;
      await p.getByText("Retry").click();
    } else
      await expect(
        p.getByText(
          mode === "reject" ? "Move rejected" : "Couldn’t confirm save",
        ),
      ).toBeVisible();
    const stage = mode === "reject" ? "proposal" : "negotiation";
    await expect(p.locator("[data-stage=" + stage + "] #" + id)).toBeVisible();
    expect(writes).toBe(1);
  });
test("SPEC-093 023 039 019 020 retry, draft, focus and Back", async ({
  page: p,
}) => {
  await p.route("**/api/dashboard", (r) => r.abort(), { times: 1 });
  await p.goto("/");
  await expect(p.locator(".summary")).toHaveCount(0);
  await p.getByRole("button", { name: "Retry" }).click();
  await expect(p.locator(".summary")).toBeVisible();
  await p.getByText("Open pipeline").click();
  const link = p.locator(".card").first();
  await link.click();
  await p.getByRole("button", { name: "Edit", exact: true }).first().click();
  const name = p.getByLabel("Name (required)");

  await expect(name).toBeFocused();
  await name.fill("  ");
  await p.getByText("Save", { exact: true }).click();
  await expect(name).toHaveAttribute("aria-invalid", "true");
  await expect(name).toBeFocused();
  await p.keyboard.press("Escape");
  await p.getByText("Discard", { exact: true }).click();
  await expect(
    p.getByRole("button", { name: "Edit", exact: true }).first(),
  ).toBeFocused();
  await p.goBack();
  await expect(link).toBeFocused();
});

test("SPEC-018 019 023 missing record and keyboard return to scrolled card", async ({
  page: p,
}) => {
  await p.goto("/deals/99999999");
  await expect(p.getByText(/record is unavailable/)).toBeVisible();
  await p.getByRole("link", { name: "Open deals" }).click();
  await expect(p.locator("tbody a").first()).toBeVisible();
  await p.goto("/pipeline");
  const link = p.locator("[data-stage=won] .card").last();
  await link.focus();
  const board = p.locator(".board");
  const scroll = await board.evaluate((el) => el.scrollTop);
  expect(scroll).toBeGreaterThan(0);
  await p.keyboard.press("Enter");
  await expect(p).toHaveURL(/deals\/\d+$/);
  const edit = p.getByRole("button", { name: "Edit", exact: true }).first();
  await edit.focus();
  await p.keyboard.press("Enter");
  const dialog = p.getByRole("dialog");
  await expect(dialog.getByLabel("Name (required)")).toBeFocused();
  await p.keyboard.press("Tab");
  await expect(dialog.getByLabel(/Organization/)).toBeFocused();
  await p.keyboard.press("Escape");
  await expect(edit).toBeFocused();
  await p.goBack();
  await expect(link).toBeFocused();
  await expect.poll(() => board.evaluate((el) => el.scrollTop)).toBe(scroll);
});
test("SPEC-039 Back requires confirmation before discarding a draft", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Organizations" }).click();
  await page.getByRole("button", { name: /Add organization/i }).click();
  const field = page.getByLabel("Name (required)");
  await field.fill("Unsaved");
  for (const discard of [false, true]) {
    const prompt = page.waitForEvent("dialog", { timeout: 3000 });
    await page.evaluate(() => history.back());
    const dialog = await prompt;
    if (discard) await dialog.accept();
    else {
      await dialog.dismiss();
      await expect(page).toHaveURL(/\/organizations$/);
      await expect(field).toHaveValue("Unsaved");
    }
  }
  await expect(page).toHaveURL(/\/$/);
  await expect(field).toHaveCount(0);
});
