import { test, expect } from "./support/test";
for (const kind of ["contacts", "deals"])
  test(
    "SPEC-060 061 133 activity lifecycle on " + kind,
    async ({ page: p }) => {
      await p.goto("/" + kind);
      await p.locator("tbody a").first().click();
      const url = p.url();
      for (const type of ["note", "call", "email"]) {
        await p.getByRole("button", { name: "Log activity" }).click();
        const dialog = p.getByRole("dialog");
        await dialog.getByLabel("Type").selectOption(type);
        await dialog.getByLabel(/Description/).fill("Proof " + type);
        await dialog.getByLabel("Follow-up date").fill("2026-12-29");
        await expect(dialog.getByLabel("Done")).toHaveCount(0);
        await dialog.getByText("Save", { exact: true }).click();
        const row = p.locator(".item").filter({ hasText: "Proof " + type });
        await row.getByText("Edit").click();
        await dialog
          .getByLabel(/Description/)
          .fill("Proof " + type + " edited");
        await dialog.getByText("Save", { exact: true }).click();
        await expect(row).toContainText("edited");
        await p.goto("/");
        const task = p.getByLabel("Mark done Proof " + type + " edited");
        await task.click();
        await expect(task).toHaveCount(0);
        await p.goto(url);
        await row.getByRole("button", { name: "Edit" }).click();
        await dialog.getByLabel("Follow-up date").fill("2026-12-30");
        await dialog.getByLabel("Follow-up date").fill("2026-12-29");
        await expect(dialog.getByLabel("Done")).toBeChecked();
        await dialog.getByText("Save", { exact: true }).click();
        await expect(row).toContainText("Done");
        await row.getByText("Reopen").click();
        await expect(row).toContainText("Open");
        await row.getByText("Delete").click();
        await expect(dialog).toContainText("1 open follow-ups");
        await dialog.getByText("Delete", { exact: true }).click();
        await expect(row).toHaveCount(0);
      }
    },
  );
