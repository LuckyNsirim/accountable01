import { createPortal } from "react-dom";
import { useRef, useEffect, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  changedFields,
  useRead,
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
  close: (saved?: Row | null) => void;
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
  fieldValue?: FieldValue;
  fields: Field[] | ((d: Draft) => Field[]);
  children?: (d: Draft, set: (v: Draft) => void) => ReactNode;
  prepare?: (d: Draft) => Draft;
} & Editor) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [original] = useState(initial);
  const [d, set] = useState(initial);
  const [discard, ask] = useState(false);
  const { preview, save, impact } = usePanelSave(r, original, remove);
  const dirty = !remove && JSON.stringify(original) !== JSON.stringify(d);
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
  const label = panelTitle(r.label, original, remove);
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
            <FormFields
              r={r}
              fields={typeof fields === "function" ? fields(d) : fields}
              fieldValue={fieldValue}
              d={d}
              set={set}
              errors={save.error?.fields}
              pending={save.isPending}
            />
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
        <PanelActions
          discard={discard}
          keep={() => ask(false)}
          cancel={cancel}
          close={close}
          remove={remove}
          impact={impact}
          save={save}
        />
      </form>
    </dialog>,
    document.body,
  );
}

function panelTitle(label: string, original: Draft, remove?: boolean) {
  return (remove ? "Delete" : original.id ? "Edit" : "Add") + " " + label;
}

function usePanelSave(r: Resource, original: Draft, remove?: boolean) {
  const path = r.kind + "/" + original.id;
  const preview = useRead<Impact>(path + "/deletion-impact", !!remove);
  const save = useSave(
    (v: Draft) => {
      if (!remove) return r.save(changedFields(original, v));
      const counts = [v.activities, v.stage_events, v.unfinished_tasks].join(
        ",",
      );
      const suffix =
        r.kind === "organizations" ? "" : "?confirmed_counts=" + counts;
      return request<null>(path + suffix, "DELETE");
    },
    remove ? path : undefined,
  );
  const impact =
    remove && (preview.isFetching || preview.isError)
      ? undefined
      : save.error?.impact || (remove ? preview.data : undefined);

  return { preview, save, impact };
}

type FieldValue = (d: Draft, key: string) => unknown;
function FormFields({
  r,
  fields,
  fieldValue,
  d,
  set,
  errors,
  pending,
}: {
  r: Resource;
  fields: Field[];
  fieldValue?: FieldValue;
  d: Draft;
  set: (d: Draft) => void;
  errors?: Record<string, string>;
  pending: boolean;
}) {
  return fields.map(([key, label, type, options]) => {
    const error = errors?.[key];
    const attrs = {
      "aria-label": label,
      id: key,
      name: key,
      "aria-invalid": !!error,
      value: String((fieldValue ? fieldValue(d, key) : d[key]) ?? ""),
      disabled: pending || type === "fixed",
      onChange: (
        e: React.ChangeEvent<
          HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
        >,
      ) => {
        let value: string | number | null = e.target.value;
        if (key.endsWith("_id")) value = value ? Number(value) : null;
        const next = { ...d, [key]: value };
        if (key === "organization_id" && r.kind === "deals")
          next.main_contact_id = null;
        set(next);
      },
    };
    return (
      <label key={key}>
        {label}
        {Array.isArray(options) ? (
          <select {...attrs}>
            {key.endsWith("_id") && <option value="">Select</option>}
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
          <input {...attrs} type={type === "fixed" ? "text" : type} />
        )}
        {error && <small className="alert">{error}</small>}
      </label>
    );
  });
}

function PanelActions({
  discard,
  keep,
  close,
  cancel,
  remove,
  impact,
  save,
}: {
  discard: boolean;
  keep: () => void;
  close: () => void;
  cancel: () => void;
  remove?: boolean;
  impact?: Impact;
  save: ReturnType<typeof usePanelSave>["save"];
}) {
  const pending = save.isPending;
  return discard ? (
    <footer>
      Discard changes?
      <button type="button" onClick={keep}>
        Keep editing
      </button>
      <button type="button" onClick={() => close()}>
        Discard
      </button>
    </footer>
  ) : (
    <footer>
      <button type="button" disabled={pending} onClick={cancel}>
        Cancel
      </button>
      {(!remove || impact?.allowed) && (
        <button
          className={remove ? "danger" : "primary"}
          disabled={pending || save.error?.unknown}
          type="submit"
        >
          {pending ? "Saving" : remove ? "Delete" : "Save"}
        </button>
      )}
    </footer>
  );
}
