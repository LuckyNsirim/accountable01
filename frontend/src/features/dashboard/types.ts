import type { Entry } from "../activities/types";
import type { Summary } from "../../components/SalesSummary";
export type Month = { month: string; won_count: number; won_cents: number };
export type Stage = { stage: string; count: number; value_cents: number };
export type Report = {
  today: string;
  months: Month[];
  stages: Stage[];
  summary: Summary;
  follow_ups: Entry[];
  recent: Entry[];
};
