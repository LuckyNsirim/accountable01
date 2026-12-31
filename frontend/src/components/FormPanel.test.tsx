import { beforeAll, afterEach, test, vi, expect } from "vitest";
import {
  render,
  screen,
  cleanup,
  fireEvent,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router-dom";
import { client, Failure, type Row } from "../api/client";
import { OrganizationForm } from "../features/organizations/OrganizationForm";
import { organizations } from "../features/organizations/api";
import { Panel } from "./FormPanel";
import { DealForm } from "../features/deals/DealForm";
import { deals } from "../features/deals/api";
import { usd } from "./format";
import { ActivityForm } from "../features/activities/Timeline";
import { activities } from "../features/activities/api";

test("SPEC-063 reverting a date preserves the completed task", async () => {
  const save = vi.fn().mockResolvedValue({});
  const initial = { id: 1, follow_up_date: "2026-12-29", done: true };
  render(
    <QueryClientProvider client={client}>
      <ActivityForm
        initial={initial}
        resource={{ ...activities, save }}
        close={vi.fn()}
      />
    </QueryClientProvider>,
  );
  const date = screen.getByLabelText("Follow-up date");
  fireEvent.change(date, { target: { value: "" } });
  fireEvent.change(date, { target: { value: initial.follow_up_date } });
  fireEvent.click(screen.getByText("Save"));
  await waitFor(() => expect(save).toHaveBeenCalledWith({ id: 1 }));
});
beforeAll(() => {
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
  vi.unstubAllGlobals();
});
test("SPEC-039 095 field error retains draft, focus and dirty cancel", async () => {
  const user = userEvent.setup(),
    close = vi.fn(),
    save = vi
      .fn()
      .mockRejectedValue(
        new Failure("Check input", { website: "Invalid website" }),
      );
  render(
    <QueryClientProvider client={client}>
      <OrganizationForm
        resource={{ ...organizations, save }}
        initial={{}}
        close={close}
      />
    </QueryClientProvider>,
  );
  const field = screen.getByLabelText("Name (required)") as HTMLInputElement;
  expect(document.activeElement).toBe(field);
  await user.type(field, "Keep");
  const website = screen.getByLabelText("Website");
  await user.type(website, "invalid");
  await user.click(screen.getByText("Save"));
  await screen.findByText("Invalid website");
  expect(document.activeElement).toBe(website);
  expect(field.value).toBe("Keep");
  await user.click(screen.getByText("Cancel"));
  expect(close).not.toHaveBeenCalled();
  await user.click(screen.getByText("Discard"));
  expect(close).toHaveBeenCalledOnce();
});
test("SPEC-095 duplicate submission while pending", async () => {
  const close = vi.fn();
  let resolve!: (value: Row) => void;
  const save = vi.fn(
    () =>
      new Promise<Row>((done) => {
        resolve = done;
      }),
  );
  render(
    <QueryClientProvider client={client}>
      <OrganizationForm
        resource={{ ...organizations, save }}
        initial={{ name: "Hi" }}
        close={close}
      />
    </QueryClientProvider>,
  );
  const button = screen.getByText("Save");
  fireEvent.click(button);
  await screen.findByText("Saving");
  expect(screen.getByLabelText("Name (required)").matches(":disabled")).toBe(
    true,
  );
  fireEvent.click(button);
  expect(save).toHaveBeenCalledOnce();
  resolve({ id: 1, name: "Hi" });
  await waitFor(() => expect(close).toHaveBeenCalledOnce());
});
test("SPEC-062 linked deletion displays counts and blocks submit", async () => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      Response.json({
        allowed: false,
        activities: 3,
        stage_events: 2,
        unfinished_tasks: 1,
        blockers: [{ route: "/contacts", count: 4, resource: "contacts" }],
      }),
    ),
  );
  render(
    <MemoryRouter>
      <QueryClientProvider client={client}>
        <Panel
          resource={organizations}
          initial={{ name: "Company", id: 1 }}
          fields={[]}
          remove
          close={() => {}}
        />
      </QueryClientProvider>
    </MemoryRouter>,
  );
  await screen.findByText("4 contacts");
  expect(screen.getByText(/5 timeline entries/)).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
});

test("SPEC-062 cached approval cannot authorize deletion during or after a failed refresh", async () => {
  client.setQueryData(["organizations/1/deletion-impact"], {
    allowed: true,
    blockers: [],
    activities: 0,
    stage_events: 0,
    unfinished_tasks: 0,
  });
  let fail!: () => void;
  vi.stubGlobal(
    "fetch",
    () =>
      new Promise((_, reject) => {
        fail = () => reject(Error());
      }),
  );
  render(
    <QueryClientProvider client={client}>
      <Panel
        resource={organizations}
        initial={{ id: 1, name: "Company" }}
        fields={[]}
        remove
        close={() => {}}
      />
    </QueryClientProvider>,
  );
  const button = () => screen.queryByRole("button", { name: "Delete" });
  expect(button()).toBeNull();
  fail();
  await screen.findByText("Retry preview");
  expect(button()).toBeNull();
});

test("SPEC-075 preserve exact cents when editing a large deal", () => {
  vi.stubGlobal("fetch", async () => Response.json({ items: [] }));
  render(
    <QueryClientProvider client={client}>
      <DealForm
        resource={deals}
        initial={{ id: 1, value_cents: 9007199254740990 }}
        close={() => {}}
      />
    </QueryClientProvider>,
  );
  expect((screen.getByLabelText(/Value/) as HTMLInputElement).value).toBe(
    "90071992547409.90",
  );
  expect(usd(9007199254740990)).toBe("$90,071,992,547,409.90");
});

test("SPEC-057 clearing the actual date reports a field error", async () => {
  await expect(
    deals.save({
      id: 1,
      stage: "won",
      value_cents: "1",
      actual_close_date: "",
    }),
  ).rejects.toMatchObject({
    fields: { actual_close_date: expect.any(String) },
  });
});
