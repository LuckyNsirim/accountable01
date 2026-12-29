export function gap(midpoints: number[], y: number) {
  return midpoints.filter((m) => m <= y).length;
}
export function next(allowed: string[], stage: string, delta: number) {
  return allowed[allowed.indexOf(stage) + delta] || stage;
}
export function pointer(x: number, y: number, id: number) {
  const lane = document.elementFromPoint(x, y)?.closest<HTMLElement>(".lane");
  if (!lane) return;
  const cards = Array.from(lane.querySelectorAll<HTMLElement>(".card")).filter(
    (el) => el.id !== "deal-" + id,
  );
  const midpoints = cards.map((el) => {
    const r = el.getBoundingClientRect();
    return r.top + r.height / 2;
  });
  return { stage: lane.dataset.stage!, position: gap(midpoints, y) };
}
