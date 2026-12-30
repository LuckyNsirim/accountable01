import { request, type Resource } from "../../api/client";
import type { Entry } from "./types";
export const complete = ({ id, done, follow_up_date }: Entry) =>
  request<Entry>("activities/" + id, "PATCH", {
    done: !done,
    expected_follow_up_date: follow_up_date,
  });
export const activities: Resource = {
  kind: "activities",
  label: "activity",
  columns: {},
  save: ({
    id,
    parent_type,
    parent_id,
    type,
    description,
    occurred_at,
    follow_up_date,
    expected_follow_up_date,
    done,
  }) =>
    request<Entry>("activities" + (id ? "/" + id : ""), id ? "PATCH" : "POST", {
      ...(!id ? { [parent_type + "_id"]: parent_id } : {}),
      type,
      description,
      occurred_at:
        occurred_at === undefined
          ? undefined
          : occurred_at
            ? new Date(occurred_at).toISOString()
            : null,
      follow_up_date: follow_up_date === "" ? null : follow_up_date,
      expected_follow_up_date,
      done,
    }),
};
