import { afterEach, beforeEach, expect, test, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { createMemoryRouter, RouterProvider } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { client } from "../api/client";
import { App } from "./App";

const org = {
  id: 1,
  name: "Harbor",
  industry: "Retail",
  contact_count: 1,
  deal_count: 1,
};
const contact = {
  id: 2,
  name: "Ada",
  status: "lead",
  organization_id: 1,
  organization_name: org.name,
};
const deal = {
  id: 3,
  name: "Renewal",
  organization_id: 1,
  organization_name: org.name,
  main_contact_id: 2,
  main_contact_name: contact.name,
  stage: "proposal",
  allowed_targets: ["negotiation", "lost"],
  value_cents: 100010,
  probability: 45,
  display_date: "2026-12-28",
  expected_close_date: "2026-12-28",
  late: true,
};
const note = {
  id: 4,
  kind: "activity",
  type: "note",
  description: "Check quote",
  occurred_at: "2026-12-28T16:00:00Z",
  follow_up_date: "2026-12-29",
  done: false,
  parent_name: "Ada",
};
const impact = {
  allowed: true,
  blockers: [],
  activities: 1,
  stage_events: 0,
  unfinished_tasks: 1,
};
const health = {
  today: "2026-12-29",
  probabilities: { proposal: 50, negotiation: 70 },
};
const reads: Record<string, unknown> = {
  health,
  organizations: { items: [org] },
  "organizations/1": org,
  contacts: { items: [contact] },
  "contacts/2": contact,
  "contacts/2/timeline": { items: [note] },
  deals: { items: [deal] },
  "deals/3": deal,
  "deals/3/timeline": { items: [] },
  "contacts/2/deletion-impact": impact,
  "activities/4/deletion-impact": impact,
};

function mount(path: string, responses: Record<string, unknown> = {}) {
  const writes = vi.fn();
  const router = createMemoryRouter([{ path: "*", element: <App /> }], {
    initialEntries: [path],
  });
  vi.stubGlobal("fetch", async (url: string, { method, body }: RequestInit) => {
    const key = url.slice(5);
    if (method === "GET") {
      const value = responses[key] ?? reads[key.split("?")[0]];
      if (value instanceof Response) return value.clone();
      if (!value)
        return Response.json(
          { error: { message: "Missing" } },
          { status: 404 },
        );
      return Response.json(value);
    }
    const data = body ? JSON.parse(String(body)) : undefined;
    writes(method, key, data);
    if (method === "DELETE") return new Response(null, { status: 204 });
    if (method === "PATCH")
      return Response.json({ ...(reads[key] as object), ...data });
    return Response.json({ id: 12, ...data });
  });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return { writes, router };
}

beforeEach(() => {
  vi.stubGlobal("scrollTo", vi.fn());
  HTMLElement.prototype.scrollTo = vi.fn();
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
});
afterEach(() => {
  cleanup();
  client.clear();
  localStorage.clear();
  delete document.documentElement.dataset.mode;
  vi.unstubAllGlobals();
});
function change(label: string | RegExp, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}
function click(label: string) {
  fireEvent.click(screen.getByRole("button", { name: label }));
}
function link(name: string) {
  return screen.findByRole("link", { name });
}

test("SPEC-007 018 changing display mode preserves the filtered list, record and save state", async () => {
  const { router, writes } = mount("/contacts?search=Ada&status=lead");
  const person = await link(contact.name);
  const status = await screen.findByText("Saved locally");
  const rail = within(screen.getByRole("complementary"));
  const toggle = rail.getByRole("switch", { name: "Dark mode" });
  expect(status.previousElementSibling).toBe(toggle);
  expect(toggle.getAttribute("aria-checked")).toBe("false");

  const location = router.state.location;
  toggle.focus();
  fireEvent.click(toggle);
  expect(document.activeElement).toBe(toggle);
  expect(toggle.getAttribute("aria-checked")).toBe("true");
  expect(document.documentElement.dataset.mode).toBe("dark");
  expect(localStorage.getItem("accountable.displayMode")).toBe("dark");
  expect(router.state.location).toBe(location);
  expect(screen.getByDisplayValue("Ada")).toBeTruthy();
  expect(screen.getByDisplayValue("Lead")).toBeTruthy();
  expect(status.textContent).toBe("Saved locally");

  fireEvent.click(person);
  await screen.findByText(note.description);
  await screen.findByText("Saved locally");
  expect(router.state.location.pathname).toBe("/contacts/2");
  expect(rail.getByRole("switch", { checked: true })).toBe(toggle);
  expect(document.documentElement.dataset.mode).toBe("dark");
  toggle.focus();
  fireEvent.click(toggle);
  expect(document.activeElement).toBe(toggle);
  expect(toggle.getAttribute("aria-checked")).toBe("false");
  expect(document.documentElement.dataset.mode).toBe("light");
  expect(localStorage.getItem("accountable.displayMode")).toBe("light");
  expect(router.state.location.pathname).toBe("/contacts/2");
  expect(status.textContent).toBe("Saved locally");
  expect(writes).not.toHaveBeenCalled();
});

test("SPEC-023 033 035 related links, contact status and Back restore the list", async () => {
  const { router } = mount("/organizations");
  fireEvent.click(await link(org.name));
  const person = await link(contact.name);
  expect(person.getAttribute("href")).toBe("/contacts/2");
  expect((await link(deal.name)).getAttribute("href")).toBe("/deals/3");
  fireEvent.click(person);
  await screen.findByText(note.description);
  expect((await link(org.name)).getAttribute("href")).toBe("/organizations/1");
  await act(() => router.navigate(-1));
  const restored = await link(contact.name);
  expect(document.activeElement).toBe(restored);
  change("Filter by status", "customer");
  expect(screen.getByText("No matches")).toBeTruthy();
  expect(router.state.location.search).toBe("?contacts_status=customer");
  click("Clear filters");
  fireEvent.click(await link(deal.name));
  await screen.findByText("No recent activity");
  expect((await link(contact.name)).getAttribute("href")).toBe("/contacts/2");
  expect(screen.getByText("45%")).toBeTruthy();
});

test("SPEC-039 leaving a dirty organization draft requires confirmation", async () => {
  const { writes } = mount("/organizations");
  const confirm = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
  vi.stubGlobal("confirm", confirm);
  await link(org.name);
  click("Add organization");
  change("Name (required)", "Pier");
  const unload = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(unload);
  expect(unload.defaultPrevented).toBe(true);
  fireEvent.click(await link("Contacts"));
  expect(confirm).toHaveBeenCalledOnce();
  expect(screen.getByDisplayValue("Pier")).toBeTruthy();
  fireEvent.click(await link("Contacts"));
  await link(contact.name);
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(writes).not.toHaveBeenCalled();
});

test("SPEC-039 040 100 editing sends only changed fields and shows a saved link", async () => {
  const { writes } = mount("/organizations");
  await link(org.name);
  click("Edit");
  change("Industry", "Sales");
  click("Save");
  const saved = await screen.findByText("Saved");
  expect(within(saved).getByRole("link").getAttribute("href")).toBe(
    "/organizations/1",
  );
  expect(writes).toHaveBeenCalledWith("PATCH", "organizations/1", {
    industry: "Sales",
  });
});

test("SPEC-041 new contact defaults to a lead and explains the fallback", async () => {
  const { writes } = mount("/contacts");
  await link(contact.name);
  click("Add contact");
  expect(screen.getByText(/independant/)).toBeTruthy();
  change("Name (required)", "Mira");
  click("Save");
  await link("Mira");
  expect(writes).toHaveBeenCalledWith("POST", "contacts", {
    name: "Mira",
    status: "lead",
  });
});

test("SPEC-042 051 changing a deal stage resets its override and preserves the source guard", async () => {
  const { writes } = mount("/deals/3");
  await screen.findByText("No recent activity");
  click("Edit");
  await screen.findByRole("option", { name: contact.name });
  change("Stage", "negotiation");
  const probability = screen.getByLabelText(
    "Probability (%)",
  ) as HTMLInputElement;
  expect(probability.value).toBe("70");
  expect(probability.disabled).toBe(true);
  click("Save");
  await screen.findByText("Saved");
  expect(writes).toHaveBeenCalledWith("PATCH", "deals/3", {
    expected_stage: "proposal",
    stage: "negotiation",
  });
});

test("SPEC-042 a new nested contact is selected without losing the deal draft", async () => {
  const { writes } = mount("/deals");
  await link(deal.name);
  click("Add deal");
  change("Name (required)", "Launch");
  await screen.findByRole("option", { name: org.name });
  change("Organization (required)", "1");
  change("Main contact (required)", "2");
  change("Organization (required)", "");
  expect(
    (screen.getByLabelText("Main contact (required)") as HTMLSelectElement)
      .value,
  ).toBe("");
  change("Organization (required)", "1");
  click("Add contact");
  const nested = within(screen.getByRole("dialog", { name: "Add contact" }));
  fireEvent.change(nested.getByLabelText("Name (required)"), {
    target: { value: "Ben" },
  });
  fireEvent.click(nested.getByText("Save"));
  await waitFor(() => expect(screen.getAllByRole("dialog")).toHaveLength(1));
  change("Value (USD, required)", "234.50");
  change("Expected date (required)", "2027-01-20");
  click("Save");
  await link("Launch");
  expect(writes).toHaveBeenCalledWith("POST", "deals", {
    name: "Launch",
    stage: "new",
    organization_id: 1,
    main_contact_id: 12,
    value_cents: 23450,
    probability: 5,
    expected_close_date: "2027-01-20",
  });
});

test("SPEC-060 063 contact timeline posts local time once and guards completion", async () => {
  const { writes } = mount("/contacts/2");
  await screen.findByText(note.description);
  click("Log activity");
  change("Description (required)", "Follow up");
  change("Occurred at (required)", "2026-12-30T10:30");
  click("Save");
  await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  expect(writes).toHaveBeenCalledWith("POST", "activities", {
    contact_id: 2,
    type: "note",
    description: "Follow up",
    occurred_at: new Date(2026, 11, 30, 10, 30).toISOString(),
  });
  click("Mark done");
  await waitFor(() =>
    expect(writes).toHaveBeenCalledWith("PATCH", "activities/4", {
      done: true,
      expected_follow_up_date: note.follow_up_date,
    }),
  );
});

test("SPEC-063 105 timeline edits keep the parent and guard the original date", async () => {
  const { writes } = mount("/contacts/2");
  const item = (await screen.findByText(note.description)).closest(".item")!;
  fireEvent.click(within(item as HTMLElement).getByText("Edit"));
  fireEvent.click(screen.getByLabelText("Done"));
  click("Save");
  await waitFor(() =>
    expect(writes).toHaveBeenCalledWith("PATCH", "activities/4", {
      done: true,
      expected_follow_up_date: note.follow_up_date,
    }),
  );
});

test("SPEC-062 107 deleting from detail confirms counts and returns to the list", async () => {
  const { writes, router } = mount("/contacts/2");
  await screen.findByText(note.description);
  fireEvent.click(screen.getAllByRole("button", { name: "Delete" })[0]);
  const panel = within(screen.getByRole("dialog"));
  fireEvent.click(await panel.findByRole("button", { name: "Delete" }));
  await link(contact.name);
  expect(writes).toHaveBeenCalledWith(
    "DELETE",
    "contacts/2?confirmed_counts=1,0,1",
    undefined,
  );
  expect(router.state.location.pathname).toBe("/contacts");
});

test("SPEC-093 099 storage errors can be retried and missing records have a return link", async () => {
  const responses: Record<string, unknown> = {
    "organizations/1": Response.json(
      { error: { message: "Check database access.", code: "unavailable" } },
      { status: 500 },
    ),
  };
  mount("/organizations/1", responses);
  await screen.findByText("Check database access.");
  responses["organizations/1"] = Response.json(
    { error: { message: "Missing" } },
    { status: 404 },
  );
  click("Retry");
  expect((await link("Open organizations")).getAttribute("href")).toBe(
    "/organizations",
  );
  await waitFor(() => expect(screen.queryByRole("alert")).toBeNull());
});

test("SPEC-024 026 028 029 dashboard reconciles sales and tasks and links to the board", async () => {
  const summary = {
    open_count: 1,
    open_value_cents: 50000,
    expected_cents: 2500,
  };
  const task = { ...note, parent_type: "contact", parent_id: 2 };
  const dashboard = {
    today: health.today,
    summary,
    months: [
      "2026-10",
      "2026-11",
      "2026-12",
      "2027-01",
      "2027-02",
      "2027-03",
    ].map((month, i) => ({ month, won_count: i, won_cents: i * 1000 })),
    stages: [{ stage: "new", count: 1, value_cents: 50000 }],
    follow_ups: [
      { ...task, id: 1, description: "Ask", follow_up_date: "2026-12-28" },
      task,
      { ...task, id: 3, description: "Call", follow_up_date: "2026-12-30" },
    ],
    recent: [
      task,
      {
        ...task,
        id: 5,
        type: "call",
        occurred_at: new Date(2026, 11, 29, 12).toISOString(),
      },
      { ...task, id: 6, type: "email" },
      {
        ...task,
        id: 7,
        kind: "stage_event",
        parent_type: "deal",
        parent_id: 3,
        description: "Moved from New to Qualified",
      },
    ],
  };
  // Load the lazy chart bundle before the first UI assertion starts its timer.
  await import("../features/dashboard");
  const { writes } = mount("/", {
    dashboard,
    pipeline: { summary, columns: [], today: health.today },
  });
  await screen.findByText("Moved from New to Qualified");
  for (const heading of ["Overdue", "Today", "Upcoming"])
    expect(screen.getByRole("heading", { name: heading })).toBeTruthy();
  const point = screen.getByRole("button", { name: /2026-12 .*2 deals/ });
  fireEvent.focus(point);
  expect(screen.getByText("2026-12 · $20 · 2 deals")).toBeTruthy();
  fireEvent.blur(point);
  expect(screen.queryByText("2026-12 · $20 · 2 deals")).toBeNull();
  fireEvent.mouseEnter(point);
  expect(screen.getByText("2026-12 · $20 · 2 deals")).toBeTruthy();
  fireEvent.mouseLeave(point);
  fireEvent.click(
    screen.getByRole("checkbox", { name: "Mark done Check quote" }),
  );
  await waitFor(() =>
    expect(writes).toHaveBeenCalledWith("PATCH", "activities/4", {
      done: true,
      expected_follow_up_date: task.follow_up_date,
    }),
  );
  fireEvent.click(await link("Open pipeline"));
  await screen.findByRole("heading", { name: "Pipeline" });
  expect(await screen.findByText("Open value")).toBeTruthy();
});
