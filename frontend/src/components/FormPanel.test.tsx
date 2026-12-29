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
import { client, Failure } from "../api/client";
import { OrganizationForm } from "../features/organizations/OrganizationForm";
import { organizations } from "../features/organizations/api";
import { Panel } from "./FormPanel";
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
  let resolve!: (value: unknown) => void;
  const save = vi.fn(
    () =>
      new Promise<any>((done) => {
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
