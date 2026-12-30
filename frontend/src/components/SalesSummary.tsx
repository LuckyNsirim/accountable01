import { BriefcaseBusiness, Target, Layers } from "lucide-react";
import { usd, type Cents } from "./format";
export type Summary = {
  open_count: number;
  open_value_cents: Cents;
  expected_cents: Cents;
};
export function SalesSummary({ summary: s }: { summary: Summary }) {
  const values = [usd(s.open_value_cents), usd(s.expected_cents), s.open_count];
  return (
    <div className="summary">
      {[BriefcaseBusiness, Target, Layers].map((Icon, i) => (
        <div className="metric" key={i}>
          <span className="symbol">
            <Icon />
          </span>
          <div>
            <div className="label">
              {["Open value", "Expected revenue", "Open deals"][i]}
            </div>
            <strong>{values[i]}</strong>
          </div>
        </div>
      ))}
    </div>
  );
}
