import type { Row } from "../../api/client";
export interface Entry extends Row {
  kind: "activity" | "stage_event";
  type: "note" | "call" | "email";
  parent_type: "deal" | "contact";
  parent_id: number;
  parent_name: string;
  description: string;
  occurred_at: string;
  follow_up_date: string | null;
  done: boolean;
}
