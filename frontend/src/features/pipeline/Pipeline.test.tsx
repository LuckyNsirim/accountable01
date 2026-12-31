import { afterEach, expect, test, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { client } from "../../api/client";
import { stages } from "../../components/format";
import type { Deal } from "../deals/types";
import type { Board } from "./types";
import { Pipeline } from "./index";
import { preview } from "./state";

const card: Deal = {
  id: 1,
  name: "Renewal",
  organization_id: 2,
  organization_name: "Harbor",
  main_contact_id: 3,
  main_contact_name: "Ada",
  stage: "proposal",
  allowed_targets: ["negotiation", "lost"],
  value_cents: 1000000,
  expected_cents: 450000,
  probability: 45,
  position: 0,
  actual_close_date: null,
  expected_close_date: "2026-12-28",
  display_date: "2026-12-28",
  late: true,
};
const board: Board = {
  today: "2026-12-29",
  summary: { open_count: 1, open_value_cents: 1000000, expected_cents: 450000 },
  columns: stages.map((stage, i) => ({
    stage,
    default_probability: [5, 15, 50, 70, 100, 0][i],
    count: i === 2 ? 1 : 0,
    cards: i === 2 ? [card] : [],
    value_cents: i === 2 ? card.value_cents : 0,
    expected_cents: i === 2 ? card.expected_cents : 0,
  })),
};

async function setup(reject = false) {
  HTMLElement.prototype.scrollIntoView = vi.fn();
  let saved = board;
  const move = vi.fn();
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    if (init.method === "GET") return Response.json(saved);
    const payload = JSON.parse(String(init.body));
    move(url, init.method, payload);
    if (reject)
      return Response.json(
        { error: { message: "Move rejected" } },
        { status: 409 },
      );
    saved = preview(saved, { card, ...payload })!;
    return Response.json(saved.columns[3].cards[0]);
  });
  const add = vi.fn();
  render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <Pipeline add={add} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  const link = await screen.findByRole("link", { name: /Renewal/ });
  link.focus();
  function press(...keys: string[]) {
    for (const key of keys) fireEvent.keyDown(link, { key });
  }
  return { press, move, add };
}

afterEach(() => {
  cleanup();
  client.clear();
  vi.unstubAllGlobals();
});

test("SPEC-049 051 053 moving with the keyboard updates the forecast and restores focus", async () => {
  const { press, move, add } = await setup();
  fireEvent.click(screen.getByRole("button", { name: /Add deal/ }));
  expect(add).toHaveBeenCalledOnce();
  press(" ", "ArrowRight", "ArrowDown", "ArrowUp", "ArrowRight", "ArrowLeft");
  expect(screen.getByText("Negotiation, position 1")).toBeTruthy();
  press(" ");
  await screen.findByText("Moved Renewal to Negotiation, position 1");
  expect(move).toHaveBeenCalledExactlyOnceWith("/api/deals/1", "PATCH", {
    stage: "negotiation",
    position: 0,
    expected_stage: "proposal",
  });
  expect(screen.getByText("70%")).toBeTruthy();
  expect(screen.getAllByText("$7,000")).toHaveLength(2);
  await waitFor(() =>
    expect(document.activeElement).toBe(
      screen.getByRole("link", { name: /Renewal/ }),
    ),
  );
});

test("SPEC-049 059 invalid keys, cancellation and unchanged order never write", async () => {
  const { press, move } = await setup();
  press("ArrowRight", " ", "ArrowRight", "Escape");
  expect(screen.getByText("Move cancelled")).toBeTruthy();
  press(" ", "ArrowRight", "Tab");
  expect(screen.getByText("Move cancelled")).toBeTruthy();
  press(" ", " ");
  expect(screen.getByText("Order unchanged")).toBeTruthy();
  expect(move).not.toHaveBeenCalled();
});

test("SPEC-053 a replaced board cancels a pending drag", async () => {
  const { press, move } = await setup();
  press(" ", "ArrowRight");
  act(() => {
    client.setQueryData(["pipeline"], {
      ...board,
      today: "2026-12-30",
      columns: board.columns.map((c) => ({
        ...c,
        cards: c.cards.map((d) => ({ ...d, name: "Amended" })),
      })),
    });
  });
  await screen.findByRole("link", { name: /Amended/ });
  press(" ");
  await screen.findByText(/Board changed/);
  expect(move).not.toHaveBeenCalled();
});

test("SPEC-096 rejected move restores saved forecast without replaying", async () => {
  const { press, move } = await setup(true);
  press(" ", "ArrowRight", " ");
  await screen.findByText("Move rejected");
  expect(screen.getByText("45%")).toBeTruthy();
  expect(screen.getAllByText("$4,500")).toHaveLength(2);
  expect(move).toHaveBeenCalledOnce();
});
