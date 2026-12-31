import { useState } from "react";
import { useRead, useSave, type Row } from "../../api/client";
import { Panel, type Editor, type Field } from "../../components/FormPanel";
import type { Actions } from "../../components/DataTable";
import { activities, complete } from "./api";
import type { Entry } from "./types";
import { title } from "../../components/format";
export function ActivityForm(props: Editor) {
  const d = props.initial;
  const [initial] = useState(() => {
    const t = new Date(d.occurred_at ?? Date.now());
    const local = new Date(+t - t.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
    return { type: "note", ...d, occurred_at: local };
  });
  return (
    <Panel
      {...props}
      initial={initial}
      prepare={(v) => ({
        ...v,
        expected_follow_up_date:
          d.id && (v.done !== d.done || v.follow_up_date !== d.follow_up_date)
            ? d.follow_up_date
            : undefined,
      })}
      fields={(v) => [
        ["parent_name", "Record", "fixed"],
        ["type", "Type", "select", ["note", "call", "email"]],
        ["description", "Description (required)", "textarea"],
        ["occurred_at", "Occurred at (required)", "datetime-local"],
        ["follow_up_date", "Follow-up date", "date"],
        ...(d.id && v.follow_up_date && v.follow_up_date === d.follow_up_date
          ? [["done", "Done", "checkbox"] as Field]
          : []),
      ]}
    />
  );
}
export function Timeline({
  kind,
  row,
  action,
}: {
  kind: string;
  row: Row;
  action: Actions;
}) {
  const q = useRead<{ items: Entry[] }>(kind + "/" + row.id + "/timeline");
  const write = useSave(complete);
  const locked = write.isPending || q.isFetching || q.isError;
  return (
    <section>
      <div className="toolbar">
        <h2>Timeline</h2>
        <button
          className="primary"
          onClick={() =>
            action(activities, {
              parent_name: row.name,
              parent_type: kind.slice(0, -1),
              parent_id: row.id,
            })
          }
        >
          Log activity
        </button>
      </div>
      {write.error && <p role="alert">{write.error.message}</p>}
      {q.data?.items.length === 0 && "No recent activity"}
      {q.data?.items.map((e) => (
        <div key={e.kind + e.id} className="item">
          <div>
            {e.kind === "activity" && <small>{title(e.type)}</small>}
            <b>{e.description}</b>
            {e.follow_up_date && (
              <small>
                Follow-up {e.follow_up_date} · {e.done ? "Done" : "Open"}
              </small>
            )}
          </div>
          <time>{new Date(e.occurred_at).toLocaleString()}</time>
          {e.kind === "activity" && (
            <>
              {e.follow_up_date && (
                <button disabled={locked} onClick={() => write.mutate(e)}>
                  {e.done ? "Reopen" : "Mark done"}
                </button>
              )}
              <button disabled={locked} onClick={() => action(activities, e)}>
                Edit
              </button>
              <button
                className="danger"
                disabled={locked}
                onClick={() => action(activities, e, true)}
              >
                Delete
              </button>
            </>
          )}
        </div>
      ))}
    </section>
  );
}
