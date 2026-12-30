import type { Board, Intent } from "./types";
import type { Cents } from "../../components/format";

function sum(values: Cents[]): Cents {
  const total = values.reduce<bigint>((s, v) => s + BigInt(v), 0n);
  return total <= Number.MAX_SAFE_INTEGER ? Number(total) : total;
}

export function preview(saved: Board, { card, stage, position }: Intent) {
  const board = structuredClone(saved);
  const target = board.columns.find((c) => c.stage === stage)!;
  const source = board.columns.find((c) => c.stage === card.stage)!;
  if (source.cards[card.position]?.id !== card.id) return;
  const [d] = source.cards.splice(card.position, 1);
  if (position < 0 || position > target.cards.length) return;
  if (source !== target) {
    d.stage = stage;
    d.probability = target.default_probability;
    d.expected_cents = Number(
      (BigInt(d.value_cents) * BigInt(d.probability) + 50n) / 100n,
    );
    d.display_date = ["won", "lost"].includes(stage)
      ? board.today
      : d.expected_close_date;
    d.late = !["won", "lost"].includes(stage) && d.display_date < board.today;
  }
  target.cards.splice(position, 0, d);
  for (const col of [source, target]) {
    col.count = col.cards.length;
    col.cards.forEach((v, i) => (v.position = i));
    col.value_cents = sum(col.cards.map((v) => v.value_cents));
    col.expected_cents = sum(col.cards.map((v) => v.expected_cents));
  }
  const open = board.columns.slice(0, 4);
  board.summary = {
    open_count: open.reduce((s, c) => s + c.count, 0),
    open_value_cents: sum(open.map((c) => c.value_cents)),
    expected_cents: sum(open.map((c) => c.expected_cents)),
  };
  return board;
}
