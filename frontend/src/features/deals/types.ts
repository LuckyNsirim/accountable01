import type { Row } from "../../api/client";
export interface Deal extends Row {
  organization_id: number;
  organization_name: string;
  main_contact_id: number;
  main_contact_name: string;
  stage: string;
  position: number;
  value_cents: number;
  probability: number;
  expected_cents: number;
  expected_close_date: string;
  actual_close_date: string | null;
  display_date: string;
  late: boolean;
  allowed_targets: string[];
}
