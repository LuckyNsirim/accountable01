import { deleteFixture } from "./support/cleanup";
import { test, expect, type APIRequestContext } from "@playwright/test";

async function contact(request: APIRequestContext) {
  const response = await request.post("/api/contacts", {
    data: { name: "Review contact" },
  });
  expect(response.status()).toBe(201);
  return response.json();
}

async function task(request: APIRequestContext, contact_id: number) {
  const response = await request.post("/api/activities", {
    data: {
      type: "call",
      contact_id,
      description: "Review follow-up",
      follow_up_date: "2026-12-29",
      occurred_at: "2026-12-29T23:59:59Z",
    },
  });
  expect(response.status()).toBe(201);
  return response.json();
}

test("SPEC-097 lost DELETE response reconciles the open record", async ({
  page,
  request,
}) => {
  const { id } = await contact(request);
  await task(request, id);
  let deletes = 0;
  await page.route("**/api/contacts/" + id + "**", async (route) => {
    if (route.request().method() !== "DELETE") return route.continue();
    deletes++;
    expect((await route.fetch()).status()).toBe(204);
    await route.abort();
  });
  await page.goto("/contacts/" + id);
  await expect(page.getByText("Review follow-up")).toBeVisible();
  await page.getByRole("button", { name: "Delete" }).first().click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Delete" }).click();
  await expect(dialog.getByRole("alert")).toContainText("confirm save");
  await dialog.getByText("Cancel").click();
  await expect(page.getByText(/This record is unavailable/)).toBeVisible();
  await expect(page.getByText("Review follow-up")).toHaveCount(0);
  expect(deletes).toBe(1);
});

test("SPEC-063 editing a stale description preserves completion", async ({
  page,
  request,
}) => {
  const { id } = await contact(request);
  const activity = await task(request, id);
  await page.goto("/contacts/" + id);
  const row = page.locator(".item").filter({ hasText: "Review follow-up" });
  await row.getByText("Edit").click();
  const path = "/api/activities/" + activity.id;
  expect((await request.patch(path, { data: { done: true } })).ok()).toBe(true);
  await page.getByLabel(/Description/).fill("Review follow-up edited");
  await page.getByRole("dialog").getByText("Save").click();
  await expect(row).toContainText("edited");
  expect((await (await request.get(path)).json()).done).toBe(true);
  await deleteFixture(request, "/api/contacts/" + id);
});

async function negotiation(request: APIRequestContext, stopAtProposal = false) {
  const person = await contact(request);
  const deal = await (
    await request.post("/api/deals", {
      data: {
        name: "Review sale",
        main_contact_id: person.id,
        organization_id: person.organization_id,
        value_cents: 10000,
        expected_close_date: "2026-12-29",
      },
    })
  ).json();
  const path = "/api/deals/" + deal.id;
  for (const stage of stopAtProposal
    ? ["qualified", "proposal"]
    : ["qualified", "proposal", "negotiation"])
    expect((await request.patch(path, { data: { stage } })).ok()).toBe(true);
  return { person, deal, path };
}

test("SPEC-058 stale editor cannot reopen a later win", async ({
  page,
  request,
}) => {
  const { person, deal, path } = await negotiation(request, true);
  try {
    await page.goto("/deals/" + deal.id);
    await page.getByRole("button", { name: "Edit" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Stage").selectOption("negotiation");
    for (const stage of ["negotiation", "won"])
      expect((await request.patch(path, { data: { stage } })).ok()).toBe(true);
    const before = await (await request.get(path + "/timeline")).json();
    const response = page.waitForResponse(
      (r) => r.url().endsWith(path) && r.request().method() === "PATCH",
    );
    await dialog.getByText("Save").click();
    expect((await response).status()).toBe(409);
    await expect(dialog.getByRole("alert")).toContainText("changed stage");
    expect((await (await request.get(path)).json()).stage).toBe("won");
    expect(await (await request.get(path + "/timeline")).json()).toEqual(
      before,
    );
  } finally {
    await deleteFixture(request, path);
    await deleteFixture(request, "/api/contacts/" + person.id);
  }
});

test("SPEC-053 a refreshed board cancels an in-progress move without writing", async ({
  page,
  request,
}) => {
  const { person, deal, path } = await negotiation(request);
  try {
    await page.goto("/pipeline");
    const card = page.locator("#deal-" + deal.id);
    await card.press("Space");
    await card.press("ArrowRight");
    expect(
      (await request.patch(path, { data: { name: "Updated sale" } })).ok(),
    ).toBe(true);
    await page.evaluate(() => window.dispatchEvent(new Event("focus")));
    await expect(card).toContainText("Updated sale");
    await card.press("Space");
    await expect(page.getByText(/Board changed/)).toBeVisible();
    expect((await (await request.get(path)).json()).stage).toBe("negotiation");
  } finally {
    await deleteFixture(request, path);
    await deleteFixture(request, "/api/contacts/" + person.id);
  }
});

test("SPEC-063 stale completion leaves a rescheduled task open", async ({
  page,
  request,
}) => {
  const { id } = await contact(request);
  try {
    const item = await task(request, id);
    const path = "/api/activities/" + item.id;
    await page.goto("/");
    const checkbox = page.getByRole("checkbox", {
      name: "Mark done Review follow-up",
    });
    await expect(checkbox).toBeEnabled();
    const data = { follow_up_date: "2027-01-12" };
    expect((await request.patch(path, { data })).ok()).toBe(true);
    const response = page.waitForResponse(
      (r) => r.url().endsWith(path) && r.request().method() === "PATCH",
    );
    await checkbox.click();
    expect((await response).status()).toBe(409);
    await expect(page.getByLabel(data.follow_up_date).first()).toBeVisible();
    expect(await (await request.get(path)).json()).toMatchObject({
      ...data,
      done: false,
    });
  } finally {
    await deleteFixture(request, "/api/contacts/" + id);
  }
});

test("SPEC-051 058 renaming a stale negotiation preserves a later win", async ({
  page,
  request,
}) => {
  const { person, deal, path } = await negotiation(request);
  await page.goto("/deals/" + deal.id);
  await page.getByRole("button", { name: "Edit" }).click();
  await page.getByLabel("Name (required)").fill("Renamed sale");
  expect((await request.patch(path, { data: { stage: "won" } })).ok()).toBe(
    true,
  );
  await page.getByRole("dialog").getByText("Save").click();
  await expect(
    page.getByRole("heading", { name: "Renamed sale" }),
  ).toBeVisible();
  expect((await (await request.get(path)).json()).stage).toBe("won");
  expect(
    (await (await request.get(path + "/timeline")).json()).items,
  ).toHaveLength(4);
  await deleteFixture(request, path);
  await deleteFixture(request, "/api/contacts/" + person.id);
});

test("SPEC-023 Back restores the exact Dashboard entry for a repeated owner", async ({
  page,
  request,
}) => {
  const { id } = await contact(request);
  await task(request, id);
  await task(request, id);
  await page.goto("/");
  const links = page.locator('.feed a[href="/contacts/' + id + '"]');
  await expect(links).toHaveCount(4);
  await links.last().click();
  await expect(
    page.getByRole("heading", { name: "Review contact" }),
  ).toBeVisible();
  await page.goBack();
  await expect(links.last()).toBeFocused();
  await deleteFixture(request, "/api/contacts/" + id);
});

test("SPEC-052 059 a stale reorder cannot reopen or reorder a later win", async ({
  page,
  request,
}) => {
  const { person, deal, path } = await negotiation(request);
  try {
    await page.goto("/pipeline");
    const card = page.locator("#deal-" + deal.id);
    await card.focus();
    const win = await request.patch(path, { data: { stage: "won" } });
    expect(win.ok()).toBe(true);
    const before = await (await request.get("/api/dashboard")).json();
    const response = page.waitForResponse(
      (r) => r.url().endsWith(path) && r.request().method() === "PATCH",
    );
    for (const key of ["Space", "ArrowUp", "Space"])
      await page.keyboard.press(key);
    expect((await response).status()).toBe(409);
    await expect(
      page.locator("[data-stage=won] #deal-" + deal.id),
    ).toBeVisible();
    await expect(card).toBeFocused();
    expect(await (await request.get(path)).json()).toEqual(await win.json());
    expect(await (await request.get("/api/dashboard")).json()).toEqual(before);
    expect(
      (await (await request.get(path + "/timeline")).json()).items,
    ).toHaveLength(4);
  } finally {
    await deleteFixture(request, path);
    await deleteFixture(request, "/api/contacts/" + person.id);
  }
});

for (const [kind, changes] of [
  ["contacts", { phone: "001-223", status: "customer" }],
  ["organizations", { industry: "Retail", notes: "Updated notes" }],
] as const)
  test(
    "SPEC-100 stale rename preserves newer " + kind + " fields",
    async ({ page, request }) => {
      const { id } = await (
        await request.post("/api/" + kind, { data: { name: "Original" } })
      ).json();
      const path = "/" + kind + "/" + id;
      try {
        await page.goto(path);
        await page
          .getByRole("button", { name: "Edit", exact: true })
          .first()
          .click();
        const dialog = page.getByRole("dialog");
        await dialog.getByLabel("Name (required)").fill("Renamed");
        expect(
          (await request.patch("/api" + path, { data: changes })).ok(),
        ).toBe(true);
        await dialog.getByText("Save").click();
        await expect(dialog).toHaveCount(0);
        expect(await (await request.get("/api" + path)).json()).toMatchObject({
          name: "Renamed",
          ...changes,
        });
      } finally {
        await deleteFixture(request, "/api" + path);
      }
    },
  );

for (const view of ["dashboard", "timeline"])
  test(
    "SPEC-097 " +
      view +
      " waits for a successful read after a lost completion response",
    async ({ page, request }) => {
      const { id } = await contact(request);
      const activity = await task(request, id);
      const dashboard = view === "dashboard";
      const parent = "/contacts/" + id;
      let writes = 0,
        failRead = false;
      try {
        await page.route(
          "**/api/" +
            (dashboard ? "dashboard" : "contacts/" + id + "/timeline"),
          (route) => (failRead ? route.abort() : route.continue()),
        );
        await page.route("**/api/activities/" + activity.id, async (route) => {
          if (route.request().method() !== "PATCH") return route.continue();
          writes++;
          expect((await route.fetch()).ok()).toBe(true);
          failRead = true;
          await route.abort();
        });
        await page.goto(dashboard ? "/" : parent);
        const control = dashboard
          ? page.getByRole("checkbox", { name: "Mark done Review follow-up" })
          : page.getByRole("button", { name: "Mark done" });
        await control.click();
        await expect(page.getByText(/confirm save/)).toBeVisible();
        const retry = page.getByRole("button", { name: "Retry" });
        await expect(retry).toBeVisible();
        await expect(control).toBeDisabled();
        if (!dashboard)
          await expect(page.locator(".item").getByText("Edit")).toBeDisabled();
        failRead = false;
        await retry.click();
        await expect(control).toHaveCount(0);
        if (!dashboard)
          await expect(
            page.getByRole("button", { name: "Reopen" }),
          ).toBeEnabled();
        expect(writes).toBe(1);
      } finally {
        await deleteFixture(request, "/api" + parent);
      }
    },
  );

test("CRM proxy denies other local browser origins and preflight", async ({
  request,
  baseURL,
}) => {
  const path = "/api/contacts";
  const origin = new URL(baseURL!).origin;
  const headers = { Origin: "http://127.0.0.1:1234" };
  expect((await request.get(path, { headers: { Origin: origin } })).ok()).toBe(
    true,
  );
  const read = await request.get(path, { headers });
  expect(read.headers()["access-control-allow-origin"]).toBeUndefined();
  expect(read.status()).toBe(403);
  const preflight = await request.fetch(path, {
    method: "OPTIONS",
    headers: { ...headers, "Access-Control-Request-Method": "POST" },
  });
  expect(preflight.headers()["access-control-allow-origin"]).toBeUndefined();
  expect(preflight.status()).toBe(403);
});
