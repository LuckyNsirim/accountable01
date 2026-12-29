import { test, expect } from "vitest";
import { compare, matches } from "./DataTable";
test("SPEC-033 037 038 search status blanks ties", () => {
  expect(matches(["Will", "Acme"], " ACm ", "lead", "lead")).toBe(true);
  expect(matches(["Will"], "will", "lead", "customer")).toBe(false);
  expect(compare(null, 1, true, 1, 2)).toBeGreaterThan(0);
  expect(compare("2026-12-31", "2027-01-01", false, 1, 2)).toBeLessThan(0);
  expect(compare(12, 2, false, 1, 2)).toBeGreaterThan(0);
  expect(compare(2, 2, true, 1, 2)).toBeLessThan(0);
});
