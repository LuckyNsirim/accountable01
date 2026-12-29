import type { Row } from "../../api/client";
export interface Organization extends Row {
  industry: string | null;
  website: string | null;
  notes: string | null;
  contact_count: number;
  deal_count: number;
}
