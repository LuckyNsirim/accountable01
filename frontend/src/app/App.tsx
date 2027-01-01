import {
  useState,
  useEffect,
  useSyncExternalStore,
  lazy,
  Suspense,
} from "react";
import { useNavigation } from "./navigation";
import { setDisplayMode } from "./displayMode";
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
import {
  useRead,
  type Resource,
  type Row,
  client,
  Failure,
} from "../api/client";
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
  const q = useRead<Row>(r.kind + "/" + id);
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
                      {String(d[k])}
                    </Link>
                  ) : k === "main_contact_name" ? (
                    <Link to={"/contacts/" + d.main_contact_id}>
                      {String(d[k])}
                    </Link>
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
const cache = client.getQueryCache();
const subscribe = (notify: () => void) => cache.subscribe(notify);
function readErrors() {
  return cache
    .getAll()
    .filter(
      (q) =>
        q.isActive() &&
        q.state.error &&
        (q.state.error as Failure).status !== 404,
    );
}
function readWarning() {
  const errors = readErrors();
  if (!errors.length) return null;
  return errors.some((q) => q.state.data)
    ? "Saved data may be stale."
    : "Could not load records.";
}
function storageMessage() {
  return readErrors().find(
    (q) => (q.state.error as Failure).code === "unavailable",
  )?.state.error?.message;
}

function DarkModeSwitch() {
  const [dark, setDark] = useState(
    () => document.documentElement.dataset.mode === "dark",
  );
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={() => {
        setDisplayMode(dark ? "light" : "dark");
        setDark(!dark);
      }}
    >
      Dark mode
      <span aria-hidden="true" />
    </button>
  );
}

export function App() {
  useNavigation();
  // Include both the deal draft and any nested contact editor.
  const blocker = useBlocker(
    () => !!document.querySelector('dialog[open][data-dirty="true"]'),
  );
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
  const { pathname } = useLocation();
  const active = pathname.split("/")[1] || "dashboard";
  const fetching = useIsFetching(),
    saving = useIsMutating();
  // A fast retry can change the error without changing the fetching count.
  const warning = useSyncExternalStore(subscribe, readWarning);
  const guidance = useSyncExternalStore(subscribe, storageMessage);
  const health = useRead<{ today: string }>("health");
  return (
    <>
      <aside>
        <div className="brand">
          <svg width="37" height="36" viewBox="0 0 37 36" aria-hidden="true">
            <path fill="var(--green)" d="M0 32 14 4h10L10 32Z" />
            <path fill="var(--marigold)" d="m16 32 10-20 5 10-5 10Z" />
            <path fill="var(--coral)" d="m29 32 4-8 4 8Z" />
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
        <DarkModeSwitch />
        <div className="local" role="status">
          <HardDrive />
          {saving
            ? "Saving"
            : warning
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
        {warning && (
          <section role="alert">
            {warning}
            {guidance && <p>{guidance}</p>}
            <button onClick={() => client.refetchQueries({ type: "active" })}>
              Retry
            </button>
          </section>
        )}
        <Screen key={pathname} pathname={pathname} active={active} />
      </main>
    </>
  );
}

// Switching records clears the editor and notice. Search changes keep both.
function Screen({ pathname, active }: { pathname: string; active: string }) {
  const navigate = useNavigate();
  const id = pathname.split("/")[2];
  const [params] = useSearchParams();
  const r = resources.find((x) => x.kind === active);
  const [editor, open] = useState<Editor | null>(null),
    [notice, notify] = useState<{ row: Row; r: Resource } | null>(null);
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

  return (
    <>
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
      {editor && <RecordEditor {...editor} />}
    </>
  );
}

function RecordEditor(editor: Editor) {
  if (editor.remove) return <Panel {...editor} fields={[]} />;
  if (editor.resource === activities) return <ActivityForm {...editor} />;
  if (editor.resource === organizations)
    return <OrganizationForm {...editor} />;
  if (editor.resource === deals) return <DealForm {...editor} />;
  return <ContactForm {...editor} />;
}
