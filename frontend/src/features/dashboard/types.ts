import type { Entry } from "../activities/types";
import type { Cents } from "../../components/format";
import type { Summary } from "../../components/SalesSummary";
export type Month = { month: string; won_count: number; won_cents: Cents };
export type Stage = { stage: string; count: number; value_cents: Cents };
export type Report = {
  today: string;
  months: Month[];
  stages: Stage[];
  summary: Summary;
  follow_ups: Entry[];
  recent: Entry[];
};
