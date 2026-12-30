import { expect, test, vi } from "vitest";
import { preview } from "./state";
import type { Board } from "./types";
import type { Deal } from "../deals/types";
import { stages, usd } from "../../components/format";
import { request } from "../../api/client";
test("SPEC-053 059 preview changes totals without mutating rollback snapshot", () => {
  const card = {
    id: 9,
    stage: "proposal",
    position: 0,
    value_cents: 1000000,
    expected_cents: 450000,
    probability: 45,
    expected_close_date: "2026-12-28",
  } as Deal;
  const saved: Board = {
    today: "2026-12-29",
    summary: {
      open_count: 1,
      open_value_cents: 1000000,
      expected_cents: 450000,
    },
    columns: stages.map((stage, i) => ({
      stage,
      default_probability: [5, 15, 50, 70, 100, 0][i],
      count: i === 2 ? 1 : 0,
      cards: i === 2 ? [card] : [],
      expected_cents: i === 2 ? 450000 : 0,
      value_cents: i === 2 ? 1000000 : 0,
    })),
  };
  const result = preview(saved, { card, stage: "negotiation", position: 0 })!;
  expect(result.summary.expected_cents).toBe(700000);
  expect(result.columns[3].cards[0].late).toBe(true);
  expect(saved.columns[2].cards[0].probability).toBe(45);
  expect(preview(saved, { card, stage: "proposal", position: 0 })).toEqual(
    saved,
  );
});

test("SPEC-053 stale drag cannot preview a missing or replacement card", () => {
  const card = { id: 1, stage: "new", position: 0 } as Deal;
  for (const cards of [[], [{ ...card, id: 2 }]]) {
    const board = {
      columns: [
        { stage: "new", cards },
        { stage: "qualified", cards: [] },
      ],
    } as Board;
    expect(
      preview(board, { card, stage: "qualified", position: 0 }),
    ).toBeUndefined();
  }
});

test("SPEC-075 080 exact preview and JSON totals beyond safe integer precision", async () => {
  const card = {
    id: 1,
    stage: "proposal",
    position: 0,
    value_cents: Number.MAX_SAFE_INTEGER,
  } as Deal;
  const board = {
    columns: [
      { stage: "proposal", cards: [card] },
      {
        stage: "negotiation",
        default_probability: 70,
        cards: [{ value_cents: 2, expected_cents: 1 }],
      },
    ],
  } as Board;
  const result = preview(board, { card, stage: "negotiation", position: 0 })!;
  expect(result.columns[1].cards[0].expected_cents).toBe(6305039478318694);
  expect(usd(result.summary.open_value_cents)).toBe("$90,071,992,547,409.93");
  vi.stubGlobal(
    "fetch",
    async () => new Response('{"open_value_cents":9007199254740993}'),
  );
  try {
    const summary = await request<Board["summary"]>("pipeline");
    expect(usd(summary.open_value_cents)).toBe("$90,071,992,547,409.93");
  } finally {
    vi.unstubAllGlobals();
  }
});
