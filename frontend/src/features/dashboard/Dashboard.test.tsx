import { test, expect } from "vitest";
import { render } from "@testing-library/react";
import { Bands, Sales } from "./Charts";
import { group } from "./Feeds";
import { usd } from "../../components/format";
test("SPEC-021 026 027 031 empty months and tracks", () => {
  const stages = ["new", "qualified", "proposal", "negotiation"].map(
    (stage) => ({ stage, count: 0, value_cents: 0 }),
  );
  const { container } = render(<Bands stages={stages} />);
  expect(
    Array.from(container.querySelectorAll<HTMLElement>(".track div")).map(
      (v) => v.style.width,
    ),
  ).toEqual(Array(4).fill("0%"));
  const months = Array.from({ length: 6 }, (_, i) => ({
    month: "2026-0" + (i + 1),
    won_count: 0,
    won_cents: 0,
  }));
  expect(
    render(<Sales months={months} />).container.querySelectorAll("tbody tr"),
  ).toHaveLength(6);
  expect(usd(1250050)).toBe("$12,500.50");
});
test("SPEC-028 groups", () =>
  expect(["01", "02", "03"].map((d) => group(d, "02"))).toEqual([
    "Overdue",
    "Today",
    "Upcoming",
  ]));
