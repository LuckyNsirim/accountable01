import { test, expect } from "vitest";
import { gap, next } from "./input";
test("SPEC-048 049 052 gap and permitted keyboard destinations", () => {
  expect(gap([], 12)).toBe(0);
  expect(gap([50, 100], 49)).toBe(0);
  expect(gap([50, 100], 50)).toBe(1);
  expect(gap([50, 100], 200)).toBe(2);
  expect(next(["new", "qualified", "lost"], "qualified", 1)).toBe("lost");
  expect(next(["new", "qualified", "lost"], "new", -1)).toBe("new");
});
