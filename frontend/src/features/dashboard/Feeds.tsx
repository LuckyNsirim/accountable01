import { Fragment } from "react";
import { Link } from "react-router-dom";
import { ArrowRightLeft, Phone, Mail, Notebook } from "lucide-react";
import { useSave } from "../../api/client";
import { dateLabel } from "../../components/format";
import { complete } from "../activities/api";
import type { Entry } from "../activities/types";
import type { Report } from "./types";
export const group = (d: string, today: string) =>
  d < today ? "Overdue" : d === today ? "Today" : "Upcoming";
function Owner({ e, feed }: { e: Entry; feed: "tasks" | "recent" }) {
  return (
    <Link
      data-entry={feed + "-" + e.kind + "-" + e.id}
      to={"/" + e.parent_type + "s/" + e.parent_id}
    >
      {e.parent_name}
    </Link>
  );
}
export function Feeds({
  report: r,
  readOnly,
}: {
  report: Report;
  readOnly: boolean;
}) {
  const write = useSave(complete);
  return (
    <>
      <section className="feed">
        <h2>
          Follow-ups <em>{r.follow_ups.length}</em>
        </h2>
        {write.error && <p role="alert">{write.error.message}</p>}
        {!r.follow_ups.length && "No follow-ups due"}
        {r.follow_ups.map((e, i) => {
          const date = e.follow_up_date!,
            label = group(date, r.today);
          return (
            <Fragment key={e.id}>
              {(!i ||
                group(r.follow_ups[i - 1].follow_up_date!, r.today) !==
                  label) && (
                <h3 className={label === "Overdue" ? "alert" : ""}>{label}</h3>
              )}
              <div className="item">
                <input
                  type="checkbox"
                  checked={write.isPending && write.variables?.id === e.id}
                  disabled={write.isPending || readOnly}
                  aria-label={"Mark done " + e.description}
                  onChange={() => write.mutate(e)}
                />
                <div>
                  <b>{e.description}</b>
                  <Owner e={e} feed="tasks" />
                </div>
                <time
                  aria-label={date}
                  className={date < r.today ? "alert" : ""}
                >
                  {dateLabel(date, r.today)}
                </time>
              </div>
            </Fragment>
          );
        })}
      </section>
      <section className="feed">
        <h2>Recent activity</h2>
        {!r.recent.length && "No recent activity"}
        {r.recent.map((e) => {
          const Icon =
            e.kind === "stage_event"
              ? ArrowRightLeft
              : e.type === "call"
                ? Phone
                : e.type === "email"
                  ? Mail
                  : Notebook;
          const t = new Date(e.occurred_at),
            local = new Date(+t - t.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 10);
          return (
            <div className="item" key={e.kind + e.id}>
              <span
                className={
                  "badge " +
                  (e.kind === "stage_event"
                    ? "arrow-right-left"
                    : e.type === "call"
                      ? "phone"
                      : "")
                }
              >
                <Icon />
              </span>
              <div>
                <Owner e={e} feed="recent" />
                <small>{e.description}</small>
              </div>
              <time aria-label={t.toLocaleString()}>
                {local === r.today
                  ? t.toLocaleTimeString([], {
                      hour: "numeric",
                      minute: "2-digit",
                    })
                  : dateLabel(local, r.today)}
              </time>
            </div>
          );
        })}
      </section>
    </>
  );
}
