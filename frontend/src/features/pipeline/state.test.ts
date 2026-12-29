import { expect, test } from "vitest";
import { preview } from "./state";
import type { Board } from "./types";
import type { Deal } from "../deals/types";
import { stages } from "../../components/format";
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
  const result = preview(saved, { card, stage: "negotiation", position: 0 });
  expect(result.summary.expected_cents - saved.summary.expected_cents).toBe(
    250000,
  );
  expect(result.columns[3].cards[0].late).toBe(true);
  expect(saved.columns[2].cards[0].probability).toBe(45);
  expect(preview(saved, { card, stage: "proposal", position: 0 })).toEqual(
    saved,
  );
});
