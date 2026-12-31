import { useQuery, useMutation, QueryClient } from "@tanstack/react-query";
export const client = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
      networkMode: "always",
    },
    mutations: { networkMode: "always", retry: false },
  },
});
export type Impact = {
  allowed: boolean;
  blockers: { count: number; route: string; resource: string }[];
  activities: number;
  stage_events: number;
  unfinished_tasks: number;
};
export class Failure extends Error {
  constructor(
    message: string,
    public fields: Record<string, string> = {},
    public impact?: Impact,
    public unknown = false,
    public status = 0,
    public code?: string,
  ) {
    super(message);
  }
}
export async function request<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  try {
    const r = await fetch("/api/" + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    // Individual deals fit in a safe integer, but sums can exceed that range.
    const data =
      r.status === 204
        ? null
        : JSON.parse(
            await r.text(),
            (key, value, context?: { source?: string }) =>
              key.endsWith("_cents") &&
              typeof value === "number" &&
              !Number.isSafeInteger(value)
                ? BigInt(context!.source!)
                : value,
          );
    if (!r.ok)
      throw new Failure(
        data.error?.message || "Request failed.",
        data.error?.fields,
        data.error?.impact,
        false,
        r.status,
        data.error?.code,
      );
    return data;
  } catch (e) {
    if (e instanceof Failure) throw e;
    throw new Failure(
      method === "GET" ? "Could not load records." : "Couldn’t confirm save",
      {},
      undefined,
      method !== "GET",
    );
  }
}
export function useRead<T>(path: string, enabled = true) {
  return useQuery<T, Failure>({
    queryKey: [path],
    queryFn: () => request<T>(path),
    enabled,
  });
}
export function useSave<T, V>(
  write: (input: V) => Promise<T>,
  deleted?: string,
) {
  return useMutation<T, Failure, V>({
    mutationFn: write,
    onSettled: async (_, error) => {
      // A conflict means our cached view may no longer match the database.
      if (error && !error.unknown && error.status !== 409) return;
      const removed = (path: unknown) =>
        !!deleted &&
        (path === deleted || String(path).startsWith(deleted + "/"));
      await client.invalidateQueries({
        predicate: (q) => !!error || !removed(q.queryKey[0]),
      });
      if (deleted && !error) {
        // Clear stale data without remounting observers while the dialog closes.
        client.setQueriesData(
          { predicate: (q) => removed(q.queryKey[0]) },
          null,
        );
      }
    },
  });
}
export type Draft = {
  [field: string]: unknown;
  id?: number;
  name?: string;
  description?: string;
  organization_id?: number | null;
  main_contact_id?: number | null;
  status?: string;
  stage?: string;
  occurred_at?: string;
  value_cents?: number | string;
  allowed_targets?: string[];
  actual_close_date?: string | null;
  follow_up_date?: string | null;
};
export type Row = Draft & { id: number; name: string };
export function changedFields(initial: Draft, draft: Draft): Draft {
  if (!initial.id) return draft;
  return Object.fromEntries(
    Object.entries(draft).filter(
      ([key, value]) => key === "id" || value !== initial[key],
    ),
  );
}
export type Resource = {
  kind: string;
  label: string;
  columns: Record<string, string>;
  save: (draft: Draft) => Promise<Row>;
};
