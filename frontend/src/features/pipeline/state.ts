import type { Board, Intent } from "./types";
export function preview(saved: Board, { card, stage, position }: Intent) {
  const board = structuredClone(saved);
  const target = board.columns.find((c) => c.stage === stage)!;
  const source = board.columns.find((c) => c.stage === card.stage)!;
  const [d] = source.cards.splice(card.position, 1);
  if (source !== target) {
    d.stage = stage;
    d.probability = target.default_probability;
    d.expected_cents = Math.floor((d.value_cents * d.probability + 50) / 100);
    d.display_date = ["won", "lost"].includes(stage)
      ? board.today
      : d.expected_close_date;
    d.late = !["won", "lost"].includes(stage) && d.display_date < board.today;
  }
  target.cards.splice(position, 0, d);
  for (const col of [source, target]) {
    col.count = col.cards.length;
    col.cards.forEach((v, i) => (v.position = i));
    col.value_cents = col.cards.reduce((s, v) => s + v.value_cents, 0);
    col.expected_cents = col.cards.reduce((s, v) => s + v.expected_cents, 0);
  }
  const open = board.columns.slice(0, 4);
  board.summary = {
    open_count: open.reduce((s, c) => s + c.count, 0),
    open_value_cents: open.reduce((s, c) => s + c.value_cents, 0),
    expected_cents: open.reduce((s, c) => s + c.expected_cents, 0),
  };
  return board;
}
