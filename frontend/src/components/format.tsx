import { TriangleAlert } from "lucide-react";
export const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export type Cents = number | bigint;
export function dollars(cents: Cents, grouped = false) {
  const amount = BigInt(cents);
  const whole = amount / 100n;
  const fraction = String(amount % 100n).padStart(2, "0");
  return (grouped ? whole.toLocaleString("en-US") : whole) + "." + fraction;
}
export const usd = (n: Cents) => "$" + dollars(n, true).replace(/\.00$/, "");
export const stages = [
  "new",
  "qualified",
  "proposal",
  "negotiation",
  "won",
  "lost",
];
export function dateLabel(
  s: string,
  today = new Date().getFullYear().toString(),
) {
  return new Date(s + "T12:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: s.slice(0, 4) !== today.slice(0, 4) ? "numeric" : undefined,
  });
}
export function Due({ row }: { row: { display_date: string; late: boolean } }) {
  return (
    <span className="due">
      <time aria-label={row.display_date}>{dateLabel(row.display_date)}</time>
      {row.late && (
        <em className="alert">
          <TriangleAlert /> Late
        </em>
      )}
    </span>
  );
}
