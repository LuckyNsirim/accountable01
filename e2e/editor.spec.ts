import { deleteFixture } from "./support/cleanup";
import { test, expect } from "./support/test";

test("SPEC-051 132 editor offers only legal transitions and preserves overrides on ordinary edits", async ({
  page: p,
  request,
}) => {
  test.setTimeout(60000);
  const person = (await (await request.get("/api/contacts")).json()).items[0];
  const created = await request.post("/api/deals", {
    data: {
      name: "Editor matrix",
      main_contact_id: person.id,
      organization_id: person.organization_id,
      value_cents: 10,
      expected_close_date: "2026-12-29",
    },
  });
  const id = (await created.json()).id;
  await p.goto("/deals/" + id);
  const dialog = p.getByRole("dialog");
  const stage = dialog.getByLabel("Stage");
  const probability = dialog.getByLabel("Probability (%)");
  async function edit() {
    await p.getByRole("button", { name: "Edit", exact: true }).first().click();
  }
  async function save() {
    await dialog.getByText("Save", { exact: true }).click();
    await expect(dialog).toHaveCount(0);
  }
  await edit();
  await probability.fill("45");
  await save();
  await edit();
  await expect(probability).toHaveValue("45");
  await dialog.getByLabel(/Name/).fill("Editor retained");
  await save();
  const sequence = ["new", "qualified", "proposal", "negotiation", "won"];
  for (const [i, s] of sequence.entries()) {
    await edit();
    await expect(stage.locator("option")).toHaveText(
      (s === "won" ? [s, "negotiation"] : [s, sequence[i + 1], "lost"]).map(
        (v) => v[0].toUpperCase() + v.slice(1),
      ),
    );
    await expect(probability).toHaveValue(String([45, 15, 50, 70, 100][i]));
    if (s !== "won") {
      await stage.selectOption("lost");
      await save();
      await edit();
      await expect(probability).toBeDisabled();
      await expect(stage.locator("option")).toHaveCount(2);
      await stage.selectOption(s);
      await save();
      await edit();
    }
    await stage.selectOption(sequence[i + 1] || "negotiation");
    await save();
  }
  const events = await (
    await request.get("/api/deals/" + id + "/timeline")
  ).json();
  expect(events.items).toHaveLength(13);
  await p.goto("/");
  await deleteFixture(request, "/api/deals/" + id);
});
