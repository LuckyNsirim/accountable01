import { useState, useEffect, lazy, Suspense } from "react";
import { useNavigation } from "./navigation";
import {
  useNavigate,
  useBlocker,
  NavLink,
  Link,
  useLocation,
  useSearchParams,
} from "react-router-dom";
import { useIsFetching, useIsMutating } from "@tanstack/react-query";
import {
  LayoutDashboard,
  Building2,
  Users,
  CircleDollarSign,
  Columns3,
  HardDrive,
  Calendar,
  ArrowRight,
} from "lucide-react";
import { read, type Resource, type Row, client, Failure } from "../api/client";
import { DataTable, display, type Actions } from "../components/DataTable";
import { title } from "../components/format";
import { type Editor, Panel } from "../components/FormPanel";
import { organizations } from "../features/organizations/api";
import { contacts } from "../features/contacts/api";
import { ContactForm } from "../features/contacts/ContactForm";
import { OrganizationForm } from "../features/organizations/OrganizationForm";
import { deals } from "../features/deals/api";
import { DealForm } from "../features/deals/DealForm";
import { Pipeline } from "../features/pipeline";
const Dashboard = lazy(() =>
  import("../features/dashboard").then((m) => ({ default: m.Dashboard })),
);
import { Timeline, ActivityForm } from "../features/activities/Timeline";
import { activities } from "../features/activities/api";
const resources = [organizations, contacts, deals];
const icons = [LayoutDashboard, Building2, Users, CircleDollarSign, Columns3];
const names = ["dashboard", "organizations", "contacts", "deals", "pipeline"];
function Detail({
  r,
  id,
  action,
}: {
  r: Resource;
  id: string;
  action: Actions;
}) {
  const q = read<Row>(r.kind + "/" + id);
  if (q.error?.status === 404)
    return (
      <section>
        This record is unavailable. <Link to={"/" + r.kind}>Open {r.kind}</Link>
      </section>
    );
  const d = q.data;
  if (!d) return null;
  return (
    <>
      <section>
        <div className="toolbar">
          <h2>{d.name}</h2>
          <b>{title(d.status || d.stage || "")}</b>
          <button onClick={() => action(r, d)}>Edit</button>
          <button className="danger" onClick={() => action(r, d, true)}>
            Delete
          </button>
        </div>
        <dl>
          {Object.entries({
            ...r.columns,
            ...(r === deals
              ? {
                  expected_close_date: "Expected close",
                  actual_close_date: "Actual close",
                  expected_cents: "Expected revenue",
                }
              : {}),
            ...(r === organizations ? { notes: "Notes" } : {}),
          })
            .filter(([k]) => k !== "name")
            .map(([k, v]) => (
              <div key={k}>
                <dt>{v}</dt>
                <dd>
                  {k === "organization_name" ? (
                    <Link to={"/organizations/" + d.organization_id}>
                      {d[k]}
                    </Link>
                  ) : k === "main_contact_name" ? (
                    <Link to={"/contacts/" + d.main_contact_id}>{d[k]}</Link>
                  ) : (
                    display(k, d[k]) || "—"
                  )}
                </dd>
              </div>
            ))}
        </dl>
      </section>
      {r === organizations && (
        <DataTable
          resource={contacts}
          filter={{ organization_id: d.id }}
          action={action}
        />
      )}
      {r !== organizations && (
        <Timeline kind={r.kind} row={d} action={action} />
      )}
      {r !== deals && (
        <DataTable
          resource={deals}
          defaults={
            r === organizations
              ? { organization_id: d.id }
              : { organization_id: d.organization_id, main_contact_id: d.id }
          }
          filter={
            r === organizations
              ? { organization_id: d.id }
              : { main_contact_id: d.id }
          }
          action={action}
        />
      )}
    </>
  );
}
export function App() {
  useNavigation();
  // Include both the deal draft and any nested contact editor.
  const blocker = useBlocker(() => !!document.querySelector('dialog[open][data-dirty="true"]'));
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (document.querySelector('dialog[open][data-saving="true"]')) {
      blocker.reset();
    } else if (window.confirm("Discard unsaved changes and leave this page?")) {
      blocker.proceed();
    } else {
      blocker.reset();
    }
  }, [blocker]);
  const navigate = useNavigate();
  const { pathname } = useLocation(),
    [, kind = "dashboard", id] = pathname.split("/"),
    active = kind || "dashboard";
  const [params] = useSearchParams();
  const r = resources.find((x) => x.kind === active);
  const [editor, open] = useState<Editor | null>(null),
    [notice, notify] = useState<{ row: Row; r: Resource } | null>(null);
  useEffect(() => {
    notify(null);
    open(null);
  }, [pathname]);
  const action: Actions = (resource, initial, remove) => {
    notify(null);
    open({
      resource,
      initial,
      remove,
      close: (row) => {
        open(null);
        if (
          remove &&
          row === null &&
          pathname === "/" + resource.kind + "/" + initial.id
        )
          navigate("/" + resource.kind, { replace: true });
        if (row && resource !== activities) notify({ row, r: resource });
      },
    });
  };
  const fetching = useIsFetching(),
    saving = useIsMutating();
  const errors = client
    .getQueryCache()
    .getAll()
    .filter(
      (q) =>
        q.isActive() &&
        q.state.error &&
        (q.state.error as Failure).status !== 404,
    );
  const storageError = errors.find(
    (q) => (q.state.error as Failure).code === "unavailable",
  )?.state.error;
  const health = read<{ today: string }>("health");
  return (
    <>
      <aside>
        <div className="brand">
          <svg width="37" height="36" viewBox="0 0 37 36" aria-hidden="true">
            <path fill="#06D6A0" d="M0 32 14 4h10L10 32Z" />
            <path fill="#FFC145" d="m16 32 10-20 5 10-5 10Z" />
            <path fill="#F78C6B" d="m29 32 4-8 4 8Z" />
          </svg>
          Accountable
        </div>
        <nav>
          {names.map((n, i) => {
            const Icon = icons[i];
            return (
              <NavLink key={n} to={i ? "/" + n : "/"}>
                <Icon />
                {title(n)}
              </NavLink>
            );
          })}
        </nav>
        <div className="local" role="status">
          <HardDrive />
          {saving
            ? "Saving"
            : errors.length
              ? "Read failed"
              : fetching || !health.data
                ? "Loading"
                : "Saved locally"}
        </div>
      </aside>
      <main>
        <div className="heading">
          <h1>{title(active)}</h1>
          <span className="date">
            <Calendar />
            {health.data &&
              new Date(health.data.today + "T12:00").toLocaleDateString(
                "en-US",
                {
                  weekday: "long",
                  month: "short",
                  day: "numeric",
                  year: "numeric",
                },
              )}
          </span>
          {active === "dashboard" && (
            <Link className="cta" to="/pipeline">
              Open pipeline <ArrowRight />
            </Link>
          )}
        </div>
        {errors.length > 0 && (
          <section role="alert">
            {errors.some((e) => e.state.data)
              ? "Saved data may be stale."
              : "Could not load records."}
            {storageError && <p>{storageError.message}</p>}
            <button onClick={() => client.refetchQueries({ type: "active" })}>
              Retry
            </button>
          </section>
        )}
        {notice && (
          <p role="status">
            Saved{" "}
            <Link to={"/" + notice.r.kind + "/" + notice.row.id}>
              {notice.row.name}
            </Link>
          </p>
        )}
        {active === "dashboard" && (
          <Suspense fallback={<section>Loading dashboard…</section>}>
            <Dashboard />
          </Suspense>
        )}
        {active === "pipeline" && <Pipeline add={() => action(deals, {})} />}
        {r &&
          (id ? (
            <Detail r={r} id={id} action={action} />
          ) : (
            <DataTable
              resource={r}
              filter={Object.fromEntries(
                ["organization_id", "main_contact_id"]
                  .filter((k) => params.has(k))
                  .map((k) => [k, Number(params.get(k))]),
              )}
              action={action}
            />
          ))}
        {editor &&
          (editor.remove ? (
            <Panel {...editor} fields={[]} />
          ) : editor.resource === activities ? (
            <ActivityForm {...editor} />
          ) : editor.resource === organizations ? (
            <OrganizationForm {...editor} />
          ) : editor.resource === deals ? (
            <DealForm {...editor} />
          ) : (
            <ContactForm {...editor} />
          ))}
      </main>
    </>
  );
}
