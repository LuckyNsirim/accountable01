import { test, expect } from "./support/test";
test("SPEC-042 044 054 nested contact and related deal", async ({
  page: p,
}) => {
  await p.goto("/deals");
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  await click("Add deal");
  const dialog = p.getByRole("dialog", { name: "Add deal" });
  await dialog.getByLabel("Name (required)").fill("Nested deal");
  await dialog
    .getByLabel("Organization (required)")
    .selectOption({ label: "Forma" });
  await click("Add contact");
  const nested = p.getByRole("dialog", { name: "Add contact" });
  await nested.getByLabel("Name (required)").fill("Nested person");
  await nested.getByText("Save", { exact: true }).click();
  await expect(
    dialog.getByLabel("Main contact (required)").locator("option:checked"),
  ).toHaveText("Nested person");
  await dialog.getByLabel(/Value/).fill("10000");
  await dialog.getByLabel(/Expected date/).fill("2026-12-29");
  await click("Save");
  await p
    .getByRole("row")
    .filter({ hasText: "Nested deal" })
    .getByRole("link")
    .click();
  await p.reload();
  await p.getByRole("link", { name: "Nested person" }).click();
  await expect(
    p.getByRole("row").filter({ hasText: "Nested deal" }),
  ).toContainText("5%");
});
