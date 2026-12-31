import { Link, useSearchParams } from "react-router-dom";
import { createTable, getCoreRowModel } from "@tanstack/react-table";
import { useRead, type Resource, type Row, type Draft } from "../api/client";
import { title, usd, stages, Due, dateLabel } from "./format";
export function compare(
  a: unknown,
  b: unknown,
  desc: boolean,
  x: number,
  y: number,
) {
  if (a == null || b == null) return a == b ? x - y : a == null ? 1 : -1;
  return (
    (typeof a === "string"
      ? a.localeCompare(String(b), undefined, { sensitivity: "base" })
      : Number(a) - Number(b)) * (desc ? -1 : 1) || x - y
  );
}
export function matches(
  values: string[],
  term: string,
  status: string,
  actual?: string,
) {
  return (
    (!status || status === actual) &&
    values.some((v) => v.toLowerCase().includes(term.trim().toLowerCase()))
  );
}
export function display(key: string, v: unknown): string {
  if (v == null) return "";
  if (
    key.endsWith("_cents") &&
    (typeof v === "number" || typeof v === "bigint")
  )
    return usd(v);
  if (key === "probability") return v + "%";
  if (key === "display_date") return dateLabel(String(v));
  return ["stage", "status"].includes(key) ? title(String(v)) : String(v);
}
export type Actions = (
  resource: Resource,
  draft: Draft,
  remove?: boolean,
) => void;
function useTableControls(r: Resource, filter: Draft) {
  const [params, set] = useSearchParams();
  const prefix = Object.keys(filter).length ? r.kind + "_" : "";
  const get = (k: string) => params.get(prefix + k) || "";
  function change(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(values)) {
      if (v) next.set(prefix + k, v);
      else next.delete(prefix + k);
    }
    set(next, { replace: true });
  }
  const term = get("search"),
    status = r.kind === "contacts" ? get("status") : "",
    sort = Object.hasOwn(r.columns, get("sort"))
      ? get("sort")
      : r.kind === "deals"
        ? "display_date"
        : "name",
    desc = get("dir") === "desc";
  return { term, status, sort, desc, change };
}

export function DataTable({
  resource: r,
  action,
  filter = {},
  defaults = filter,
}: {
  resource: Resource;
  action: Actions;
  filter?: Draft;
  defaults?: Draft;
}) {
  const { term, status, sort, desc, change } = useTableControls(r, filter);
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(filter))
    params.set(key, String(value));
  const query = useRead<{ items: Row[] }>(r.kind + "?" + params);
  const all = query.data?.items || [];
  const keys = Object.keys(r.columns);
  const sortValue = (row: Row) =>
    sort === "stage" ? stages.indexOf(String(row.stage)) : row[sort];
  const data = all
    .filter((row) =>
      matches(
        keys.map((k) => display(k, row[k])).concat(row.late ? "Late" : ""),
        term,
        status,
        row.status,
      ),
    )
    .sort((a, b) => compare(sortValue(a), sortValue(b), desc, a.id, b.id));
  // The URL owns all controls. Derive a fresh row model from this render's data.
  const table = createTable<Row>({
    state: { columnPinning: { left: [], right: [] } },
    onStateChange: () => {},
    renderFallbackValue: null,
    data,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel<Row>(),
    columns: keys.map((k) => ({
      accessorKey: k,
      header: r.columns[k],
    })),
  });
  return (
    <section>
      <div className="toolbar">
        <h2>{title(r.kind)}</h2>
        <input
          type="search"
          aria-label={"Search " + r.kind}
          placeholder="Search"
          value={term}
          onChange={(e) => change({ search: e.target.value })}
        />
        {r.kind === "contacts" && (
          <select
            aria-label="Filter by status"
            value={status}
            onChange={(e) => change({ status: e.target.value })}
          >
            {["", "lead", "qualified", "customer"].map((v) => (
              <option key={v} value={v}>
                {title(v) || "All"}
              </option>
            ))}
          </select>
        )}
        {(term || status) && (
          <button onClick={() => change({ search: "", status: "" })}>
            Clear filters
          </button>
        )}
        <small>{query.data && data.length}</small>
        <button className="primary" onClick={() => action(r, defaults)}>
          Add {r.label}
        </button>
      </div>
      {query.data && !data.length ? (
        <p>{all.length ? "No matches" : "No " + r.kind + " yet"}</p>
      ) : (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                {keys.map((k) => (
                  <th
                    key={k}
                    aria-sort={
                      sort !== k ? "none" : desc ? "descending" : "ascending"
                    }
                  >
                    <button
                      onClick={() =>
                        change({
                          sort: k,
                          dir: sort === k && !desc ? "desc" : "asc",
                        })
                      }
                    >
                      {r.columns[k]} {sort !== k ? "↕" : desc ? "↓" : "↑"}
                    </button>
                  </th>
                ))}
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr key={row.original.id}>
                  {row.getVisibleCells().map((c) => (
                    <td
                      key={c.id}
                      className={
                        typeof row.original[c.column.id] === "number"
                          ? "num"
                          : ""
                      }
                    >
                      <RecordCell
                        record={row.original}
                        field={c.column.id}
                        kind={r.kind}
                      />
                    </td>
                  ))}
                  <td>
                    <div className="actions">
                      <button onClick={() => action(r, row.original)}>
                        Edit
                      </button>
                      <button
                        className="danger"
                        onClick={() => action(r, row.original, true)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

function RecordCell({
  record,
  field,
  kind,
}: {
  record: Row;
  field: string;
  kind: string;
}) {
  if (field === "name")
    return <Link to={"/" + kind + "/" + record.id}>{record.name}</Link>;
  if (field === "display_date" && typeof record.display_date === "string")
    return (
      <Due row={{ display_date: record.display_date, late: !!record.late }} />
    );
  return display(field, record[field]) || "—";
}
