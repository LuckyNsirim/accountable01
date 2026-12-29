import { Link, useSearchParams } from "react-router-dom";
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
} from "@tanstack/react-table";
import { read, type Resource, type Row, type Draft } from "../api/client";
import { title, usd, stages, Due, dateLabel } from "./format";
export function compare(a: any, b: any, desc: boolean, x: number, y: number) {
  if (a == null || b == null) return a == b ? x - y : a == null ? 1 : -1;
  return (
    (typeof a === "string"
      ? a.localeCompare(b, undefined, { sensitivity: "base" })
      : a - b) * (desc ? -1 : 1) || x - y
  );
}
export function matches(
  values: string[],
  term: string,
  status: string,
  actual: string,
) {
  return (
    (!status || status === actual) &&
    values.some((v) => v.toLowerCase().includes(term.trim().toLowerCase()))
  );
}
export function display(key: string, v: any): string {
  if (v == null) return "";
  if (key.endsWith("_cents")) return usd(v);
  if (key === "probability") return v + "%";
  if (key === "display_date") return dateLabel(v);
  return ["stage", "status"].includes(key) ? title(v) : String(v);
}
export type Actions = (
  resource: Resource,
  draft: Draft,
  remove?: boolean,
) => void;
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
  const [params, set] = useSearchParams();
  const prefix = Object.keys(filter).length ? r.kind + "_" : "";
  const get = (k: string) => params.get(prefix + k) || "";
  function change(values: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(values))
      v ? next.set(prefix + k, v) : next.delete(prefix + k);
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
  const query = read<{ items: Row[] }>(
    r.kind + "?" + new URLSearchParams(filter),
  );
  const all = query.data?.items || [];
  const keys = Object.keys(r.columns);
  const sortValue = (row: Row) =>
    sort === "stage" ? stages.indexOf(row.stage) : row[sort];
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
  const table = useReactTable<Row>({
    data,
    autoResetPageIndex: false,
    getCoreRowModel: getCoreRowModel<Row>(),
    columns: keys.map((k) => ({
      accessorKey: k,
      header: r.columns[k],
      cell: ({ row: { original: o } }) =>
        k === "name" ? (
          <Link to={"/" + r.kind + "/" + o.id}>{o.name}</Link>
        ) : k === "display_date" ? (
          <Due row={o as any} />
        ) : (
          display(k, o[k]) || "—"
        ),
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
                      {flexRender(c.column.columnDef.cell, c.getContext())}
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
