import { TriangleAlert } from "lucide-react";
export const title = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const usd = (n: number) =>
  "$" +
  (n / 100).toLocaleString("en-US", {
    minimumFractionDigits: n % 100 ? 2 : 0,
    maximumFractionDigits: 2,
  });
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
