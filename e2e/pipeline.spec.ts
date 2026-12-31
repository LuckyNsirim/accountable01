import { test, expect } from "./support/test";
test("SPEC-048 049 052 059 keyboard and pointer", async ({ page: p }) => {
  await p.setViewportSize({ width: 1600, height: 1000 });
  await p.goto("/pipeline");
  const lane = p.locator("[data-stage=new]"),
    first = lane.locator(".card").first();
  const original = await first.getAttribute("id");
  await first.focus();
  for (const key of ["Space", "ArrowDown", "Tab"])
    await p.keyboard.press(key);
  await expect(p.locator(".marker")).toHaveCount(0);
  await expect(lane.locator(".card").nth(1)).toBeFocused();
  await first.focus();
  for (const key of ["Space", "ArrowDown", "Escape"])
    await p.keyboard.press(key);
  await expect(first).toHaveAttribute("id", original!);
  for (const key of ["Space", "ArrowDown", "Space"])
    await p.keyboard.press(key);
  await expect(lane.locator(".card").nth(1)).toHaveAttribute("id", original!);
  await expect(p.getByText(/^Moved Store rollout/)).toBeAttached();
  await p.reload();
  const card = p.locator("#" + original),
    target = p.locator("[data-stage=qualified]");

  await card.dragTo(target, { targetPosition: { x: 60, y: 560 }, steps: 15 });
  await expect(target.locator(".card").last()).toHaveAttribute("id", original!);
  await expect(target.locator(".card").last()).toContainText("15%");
});
