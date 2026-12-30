import { createPortal } from "react-dom";
import { useRef, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  changedFields,
  read,
  request,
  useSave,
  type Resource,
  type Draft,
  type Row,
  type Impact,
} from "../api/client";
import { title } from "./format";
export type Field = [string, string, string?, (string | Row[] | string[])?];
export type Editor = {
  resource: Resource;
  initial: Draft;
  remove?: boolean;
  close: (saved?: Row) => void;
};
export function Panel({
  resource: r,
  initial,
  remove,
  close,
  fields,
  children,
  prepare,
  fieldValue,
}: {
  fieldValue?: (d: Draft, key: string) => string | number | undefined;
  fields: Field[] | ((d: Draft) => Field[]);
  children?: (d: Draft, set: (v: Draft) => void) => ReactNode;
  prepare?: (d: Draft) => Draft;
} & Editor) {
  const dialog = useRef<HTMLDialogElement>(null);
  const original = useRef(initial);
  const [d, set] = useState(initial);
  const [discard, ask] = useState(false);
  const path = r.kind + "/" + d.id;
  const preview = read<Impact>(path + "/deletion-impact", !!remove);
  const save = useSave(
    (v: Draft) => {
      if (!remove) return r.save(changedFields(original.current, v));
      const counts = [v.activities, v.stage_events, v.unfinished_tasks].join(",");
      const suffix = r.kind === "organizations" ? "" : "?confirmed_counts=" + counts;
      return request<Row>(path + suffix, "DELETE");
    },
    remove ? path : undefined,
  );
  const impact = remove && (preview.isFetching || preview.isError)
    ? undefined
    : save.error?.impact || (remove ? preview.data : undefined);
  const dirty = !remove && JSON.stringify(original.current) !== JSON.stringify(d);
  useEffect(() => {
    if (!dirty) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  const cancel = () => {
    if (save.isPending) return;
    if (discard) ask(false);
    else if (dirty) ask(true);
    else close();
  };
  useEffect(() => {
    const node = dialog.current!,
      trigger = document.activeElement as HTMLElement;
    node.showModal();
    node
      .querySelector<HTMLElement>(
        "input:enabled,select:enabled,textarea:enabled,button:enabled",
      )
      ?.focus();
    return () => {
      node.close();
      trigger?.focus();
    };
  }, []);
  useEffect(() => {
    dialog.current
      ?.querySelector<HTMLElement>("[aria-invalid=true], [role=alert]")
      ?.focus();
  }, [save.error]);
  const label =
    (remove ? "Delete" : initial.id ? "Edit" : "Add") + " " + r.label;
  return createPortal(
    <dialog
      ref={dialog}
      data-dirty={dirty}
      data-saving={save.isPending}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        cancel();
      }}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.stopPropagation();
          e.preventDefault();
          if (!save.isPending && !discard && (!remove || impact?.allowed))
            save.mutate(remove ? impact! : prepare ? prepare(d) : d, {
              onSuccess: (v) => close(v),
            });
        }}
      >
        <h2>{label}</h2>
        <div className="body">
          {remove ? (
            <p>
              {d.name || d.description} {impact?.allowed && "will be deleted."}
            </p>
          ) : (
            (typeof fields === "function" ? fields(d) : fields).map(
              ([key, label, type, options]) => {
                const error = save.error?.fields[key];
                const attrs = {
                  "aria-label": label,
                  id: key,
                  name: key,
                  "aria-invalid": !!error,
                  value: (fieldValue ? fieldValue(d, key) : d[key]) ?? "",
                  disabled: save.isPending || type === "fixed",
                  onChange: (
                    e: React.ChangeEvent<
                      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
                    >,
                  ) => {
                    let value: any = e.target.value;
                    if (key.endsWith("_id"))
                      value = value ? Number(value) : null;
                    const next = { ...d, [key]: value };
                    if (key === "organization_id" && r.kind === "deals")
                      next.main_contact_id = null;
                    if (key === "follow_up_date") next.done = false;
                    set(next);
                  },
                };
                return (
                  <label key={key}>
                    {label}
                    {Array.isArray(options) ? (
                      <select {...attrs}>
                        {key.endsWith("_id") && (
                          <option value="">Select</option>
                        )}
                        {options.map((o) =>
                          typeof o === "string" ? (
                            <option key={o} value={o}>
                              {title(o)}
                            </option>
                          ) : (
                            <option key={o.id} value={o.id}>
                              {o.name}
                            </option>
                          ),
                        )}
                      </select>
                    ) : type === "textarea" ? (
                      <textarea {...attrs} />
                    ) : type === "checkbox" ? (
                      <input
                        {...attrs}
                        type="checkbox"
                        checked={!!d[key]}
                        onChange={(e) => set({ ...d, [key]: e.target.checked })}
                      />
                    ) : (
                      <input
                        {...attrs}
                        type={type === "fixed" ? "text" : type}
                      />
                    )}
                    {error && <small className="alert">{error}</small>}
                  </label>
                );
              },
            )
          )}
          {!remove && !save.isPending && children?.(d, set)}
          {impact && (
            <>
              <p>
                {impact.activities + impact.stage_events} timeline entries,
                including {impact.unfinished_tasks} open follow-ups.
              </p>
              {impact.blockers.map((b) => (
                <p key={b.route}>
                  Reassign or delete{" "}
                  <Link to={b.route}>
                    {b.count} {b.resource}
                  </Link>{" "}
                  first.
                </p>
              ))}
            </>
          )}
          {preview.isError && (
            <button type="button" onClick={() => preview.refetch()}>
              Retry preview
            </button>
          )}
          {save.error && (
            <p tabIndex={-1} role="alert">
              {save.error.message}
            </p>
          )}
        </div>
        {discard ? (
          <footer>
            Discard changes?
            <button type="button" onClick={() => ask(false)}>
              Keep editing
            </button>
            <button type="button" onClick={() => close()}>
              Discard
            </button>
          </footer>
        ) : (
          <footer>
            <button type="button" disabled={save.isPending} onClick={cancel}>
              Cancel
            </button>
            {(!remove || impact?.allowed) && (
              <button
                className={remove ? "danger" : "primary"}
                disabled={save.isPending || save.error?.unknown}
                type="submit"
              >
                {save.isPending ? "Saving" : remove ? "Delete" : "Save"}
              </button>
            )}
          </footer>
        )}
      </form>
    </dialog>,
    document.body,
  );
}
