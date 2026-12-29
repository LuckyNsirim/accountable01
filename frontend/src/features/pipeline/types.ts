import type { Deal } from "../deals/types";
import type { Summary } from "../../components/SalesSummary";
export type Column = {
  stage: string;
  count: number;
  value_cents: number;
  expected_cents: number;
  default_probability: number;
  cards: Deal[];
};
export type Board = { columns: Column[]; summary: Summary; today: string };
export type Intent = { card: Deal; stage: string; position: number };
