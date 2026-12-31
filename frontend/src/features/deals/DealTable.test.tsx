import { test, vi, expect } from "vitest";
import { render, screen, within, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { client } from "../../api/client";
import { DataTable } from "../../components/DataTable";
import { deals } from "./api";
test("SPEC-018 038 default chronological dates, numeric amounts, stable stage order, clear search", async () => {
  const user = userEvent.setup();
  const items = ["won", "proposal", "new", "proposal"].map((stage, i) => ({
    id: i + 1,
    stage,
    name: "Deal " + i,
    display_date: "2026-12-" + [22, 21, 20, 23][i],
    value_cents: [200, 1000, 100, 600][i],
  }));
  vi.stubGlobal("fetch", async () => Response.json({ items }));
  try {
    render(
      <QueryClientProvider client={client}>
        <MemoryRouter>
          <DataTable resource={deals} action={() => {}} />
        </MemoryRouter>
      </QueryClientProvider>,
    );
    await screen.findByText("Deal 0");
    const order = () =>
      screen
        .getAllByRole("link")
        .map((el) => el.textContent!.slice(-1))
        .join("");
    expect(order()).toBe("2103");
    const stage = screen.getByRole("columnheader", { name: /Stage/ });
    await user.click(within(stage).getByRole("button"));
    expect(order()).toBe("2130");
    await user.click(within(stage).getByRole("button"));
    expect(order()).toBe("0132");
    expect(stage.getAttribute("aria-sort")).toBe("descending");
    await user.click(screen.getByRole("button", { name: /Value/ }));
    expect(order()).toBe("2031");
    await user.type(screen.getByRole("searchbox"), " PROPOSAL ");
    expect(order()).toBe("31");
    await user.click(screen.getByText("Clear filters"));
    expect(order()).toBe("2031");
  } finally {
    cleanup();
    client.clear();
    vi.unstubAllGlobals();
  }
});

test.each(["2.001", "-10", "90071992547409.92"])(
  "SPEC-072 reject invalid deal value %s before posting",
  async (value_cents) => {
    await expect(deals.save({ value_cents })).rejects.toMatchObject({
      fields: { value_cents: expect.any(String) },
    });
  },
);
