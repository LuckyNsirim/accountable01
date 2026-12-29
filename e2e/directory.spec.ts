import { test, expect } from "./support/test";
test("SPEC-041 037 023 lead assignment, links, Back, deletion", async ({
  page: p,
}) => {
  await p.goto("/contacts");
  const click = (name: string) =>
    p.getByRole("button", { name, exact: true }).click();
  await click("Add contact");
  await expect(p.getByText(/Without a company/)).toBeVisible();
  await p.getByLabel("Name (required)").fill("Unassigned");
  await click("Save");
  const row = p.getByRole("row").filter({ hasText: "Unassigned" });
  await expect(row).toContainText("independant");
  await p.getByRole("searchbox").fill(" UnASsi ");
  await p.getByLabel("Filter by status").selectOption("lead");
  await row.getByText("Edit").click();
  await p
    .getByLabel("Organization", { exact: true })
    .selectOption({ label: "Northline" });
  await click("Save");
  await expect(row).toContainText("Northline");
  await row.getByRole("link").click();
  await p.getByRole("link", { name: "Northline" }).click();
  await p.locator("section").first().getByText("Delete").click();
  await expect(p.getByRole("dialog")).toContainText("Reassign");
  await click("Cancel");
  await p.goBack();
  await p.goBack();
  await expect(p.getByRole("searchbox")).toHaveValue(" UnASsi ");
  await row.getByText("Delete").click();
  await p.getByRole("dialog").getByText("Delete", { exact: true }).click();
  await expect(row).toHaveCount(0);
});
