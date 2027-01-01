import { test, expect } from "./support/test";
test("SPEC-002 009 042 046 049 053 057 130 132 134 capture, close, correct, reopen and clean up", async ({
  page: p,
  request,
}) => {
  test.setTimeout(60000);
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  const dialog = p.getByRole("dialog");
  const save = async () => {
    await dialog.getByText("Save", { exact: true }).click();
    await expect(dialog).toHaveCount(0);
  };
  const report = async () => (await request.get("/api/dashboard")).json();
  const original = await report();
  await p.goto("/pipeline");
  await button("Add deal").click();
  await dialog.getByLabel(/Name/).fill("Seasonal order");
  await dialog.getByLabel(/Organization/).selectOption({ label: "Northline" });
  await dialog.getByLabel(/Main contact/).selectOption({ index: 1 });
  await dialog.getByLabel(/Value/).fill("10000");
  await dialog.getByLabel(/Expected date/).fill("2026-12-21");
  await save();
  const card = p.locator(".card").filter({ hasText: "Seasonal order" });
  await expect(card).toContainText("5%");
  await expect(card).toContainText("Late");
  const url = "/api/deals/" + (await card.getAttribute("id"))!.slice(5);
  await card.focus();
  const move = async (stage: string, arrows: number) => {
    await p.keyboard.press("Space");
    for (let i = 0; i < Math.abs(arrows); i++)
      await p.keyboard.press(arrows > 0 ? "ArrowRight" : "ArrowLeft");
    await p.keyboard.press("Space");
    await expect(
      p
        .locator("[data-stage=" + stage + "] .card")
        .filter({ hasText: "Seasonal order" }),
    ).toBeVisible();
    // The preview can appear while the rail still shows the previous save.
    await expect(p.locator(".board")).toHaveAttribute("aria-busy", "false");
    await expect(card).toBeFocused();
    await expect(p.getByText("Saved locally")).toBeVisible();
    expect((await (await request.get(url)).json()).stage).toBe(stage);
  };
  for (const [i, s] of [
    "new",
    "qualified",
    "proposal",
    "negotiation",
  ].entries()) {
    await move("lost", 2);
    await move(s, -1);
    if (i < 3) await move(["qualified", "proposal", "negotiation"][i], 1);
  }
  await move("won", 1);
  expect((await report()).months[5].won_cents).toBe(
    original.months[5].won_cents + 1000000,
  );
  await card.click();
  await button("Edit").first().click();
  await dialog.getByLabel("Actual date").fill("2026-11-20");
  await dialog.getByLabel(/Value/).fill("12500.50");
  await save();
  const corrected = await report();
  expect(corrected.months[5]).toEqual(original.months[5]);
  expect(corrected.months[4].won_cents).toBe(
    original.months[4].won_cents + 1250050,
  );
  await button("Edit").first().click();
  await dialog.getByLabel("Stage").selectOption("negotiation");
  await save();
  expect((await report()).months).toEqual(original.months);
  await expect(p.getByText("Moved from Won to Negotiation")).toBeVisible();
  await p.goto("/deals");
  await p.getByRole("searchbox").fill("Seasonal order");
  await p.getByRole("columnheader", { name: /Value/ }).click();
  const row = p.getByRole("row").filter({ hasText: "Seasonal order" });
  await expect(row).toContainText("Late");
  await row.getByText("Delete").click();
  await button("Cancel").click();
  await row.getByText("Delete").click();
  await dialog.getByText("Delete", { exact: true }).click();
  await expect(row).toHaveCount(0);
  expect((await report()).summary).toEqual(original.summary);
});
test("SPEC-034 040 062 130 organization CRUD", async ({ page: p }) => {
  await p.goto("/organizations");
  const dialog = p.getByRole("dialog");
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  await p.getByRole("searchbox").fill("hidden");
  await button("Add organization").click();
  await dialog.getByLabel(/Name/).fill("Temporary company");
  await dialog.getByLabel("Notes").fill("<script>Plain text</script>");
  await button("Save").click();
  await p.getByRole("link", { name: "Temporary company" }).click();
  await expect(p.getByText("<script>Plain text</script>")).toBeVisible();
  await p.goBack();
  await p.getByRole("searchbox").fill("temporary");
  await p.getByRole("columnheader", { name: /Name/ }).click();
  await button("Edit").click();
  await dialog.getByLabel("Industry").fill("Manufacturing");
  await button("Save").click();
  await expect(p.getByText("Manufacturing")).toBeVisible();
  await p.reload();
  await button("Delete").click();
  await button("Cancel").click();
  await button("Delete").click();
  await dialog.getByText("Delete", { exact: true }).click();
  await expect(p.getByText("No matches")).toBeVisible();
});
