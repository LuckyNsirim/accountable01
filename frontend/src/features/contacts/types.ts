import type { Row } from "../../api/client";
export interface Contact extends Row {
  status: string;
  organization_id: number;
  organization_name: string;
  phone: string | null;
  email: string | null;
  job_title: string | null;
}
