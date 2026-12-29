import { test, expect } from "./support/test";

test("SPEC-018 033 038 043 092 130 133 linked tables, editing, owner dates and cleanup", async ({
  page: p,
  request,
}) => {
  test.setTimeout(60000);
  const org = await (
    await request.post("/api/organizations", {
      data: { name: "Field partners" },
    })
  ).json();
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  const dialog = p.getByRole("dialog");
  const save = async () => {
    await dialog.getByText("Save", { exact: true }).click();
    await expect(dialog).toHaveCount(0);
  };
  const linked = (name: string) => p.getByRole("row").filter({ hasText: name });
  await p.goto("/organizations/" + org.id);
  await button("Add contact").click();
  await expect(dialog.getByLabel("Organization")).toHaveValue(String(org.id));
  await dialog.getByLabel(/Name/).fill("Paris Quinn");
  await save();
  await p.getByLabel("Search contacts").fill(" paris");
  const sort = p.getByRole("columnheader", { name: /Name/ }).first();
  await expect(sort).toHaveAttribute("aria-sort", "ascending");
  await sort.getByRole("button").click();
  await expect(sort).toHaveAttribute("aria-sort", "descending");
  await linked("Paris Quinn").getByText("Edit").click();
  await dialog.getByLabel(/Name/).fill("Paris James");
  await save();
  await linked("Paris James").getByRole("link").click();
  const person = p.url();
  await button("Add deal").click();
  await expect(dialog.getByLabel(/Organization/)).toHaveValue(String(org.id));
  await expect(dialog.getByLabel(/Main contact/)).toHaveValue(
    person.split("/").pop()!,
  );
  await dialog.getByLabel(/Name/).fill("Linked opportunity");
  await dialog.getByLabel(/Value/).fill("25000.20");
  await dialog.getByLabel(/Expected date/).fill("2026-12-30");
  await save();
  await p.getByLabel("Search deals").fill(" linked ");
  await p
    .getByRole("columnheader", { name: /Stage/ })
    .getByRole("button")
    .click();
  await expect(linked("Linked opportunity")).toContainText("$25,000.20");
  await expect(linked("Linked opportunity")).not.toContainText("Late");
  await linked("Linked opportunity").getByText("Edit").click();
  await dialog.getByLabel(/Expected date/).fill("2026-12-28");
  await save();
  await expect(linked("Linked opportunity")).toContainText("Late");
  await linked("Linked opportunity").getByRole("link").click();
  await button("Log activity").click();
  await expect(dialog.getByLabel("Record")).toBeDisabled();
  await dialog.getByLabel(/Description/).fill("Calendar check");
  await dialog.getByLabel(/Occurred/).fill("2026-11-10T14:45");
  await dialog.getByLabel("Follow-up date").fill("2026-12-29");
  await save();
  await button("Log activity").click();
  await dialog.getByLabel(/Description/).fill("Earlier note");
  await dialog.getByLabel(/Occurred/).fill("2026-11-01T09:30");
  await save();
  await expect(p.locator(".item").first()).toContainText("Calendar check");
  await button("Edit").first().click();
  await dialog.getByLabel(/Name/).fill("Updated opportunity");
  await save();
  await p.getByRole("link", { name: "Dashboard" }).click();
  const task = p.locator(".item").filter({ hasText: "Calendar check" });
  await expect(task).toContainText("Updated opportunity");
  await task.getByRole("link").click();
  await p.getByRole("link", { name: "Field partners" }).click();
  await button("Edit").first().click();
  await dialog.getByLabel(/Name/).fill("Updated partners");
  await save();
  await p.getByRole("link", { name: "Pipeline", exact: true }).click();
  const card = p.locator(".card").filter({ hasText: "Updated opportunity" });
  await expect(card).toContainText("Updated partners");
  await expect(card).toContainText("Late");
  await p.goto("/organizations/" + org.id);
  await linked("Updated opportunity").getByText("Delete").click();
  await expect(dialog).toContainText("2 timeline entries");
  await button("Cancel").click();
  await linked("Updated opportunity").getByText("Delete").click();
  await dialog.getByText("Delete", { exact: true }).click();
  await expect(linked("Updated opportunity")).toHaveCount(0);
  await linked("Paris James").getByText("Delete").click();
  await button("Cancel").click();
  await linked("Paris James").getByText("Delete").click();
  await dialog.getByText("Delete", { exact: true }).click();
  await expect(linked("Paris James")).toHaveCount(0);
  await button("Delete").click();
  await dialog.getByText("Delete", { exact: true }).click();
  await expect(p).toHaveURL(/\/organizations$/);
});
test("SPEC-125 older wins stay on board outside reporting window", async ({
  page: p,
  request,
}) => {
  const get = async (path: string) =>
    (await request.get("/api/" + path)).json();
  const before = await get("dashboard"),
    wins = (await get("pipeline")).columns[4].cards;
  const oldest = wins.at(-1);
  const url = "/api/deals/" + oldest.id;
  try {
    expect(
      (
        await request.patch(url, { data: { actual_close_date: "2020-02-02" } })
      ).ok(),
    ).toBeTruthy();
    await p.goto("/pipeline");
    const cards = p.locator("[data-stage=won] .card");
    await expect(cards).toHaveCount(wins.length);
    await cards.last().scrollIntoViewIfNeeded();
    await expect(cards.last()).toContainText("2020");
    const months = (await get("dashboard")).months;
    for (const m of months) {
      const group = wins.filter(
        (v: any) =>
          v.id !== oldest.id && v.actual_close_date.startsWith(m.month),
      );
      expect(m.won_count).toBe(group.length);
      expect(m.won_cents).toBe(
        group.reduce((s: number, v: any) => s + v.value_cents, 0),
      );
    }
  } finally {
    await request.patch(url, {
      data: { actual_close_date: oldest.actual_close_date },
    });
  }
  expect((await get("dashboard")).months).toEqual(before.months);
});
