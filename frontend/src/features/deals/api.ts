import { request, type Resource, Failure } from "../../api/client";
import type { Deal } from "./types";
export const move = (id: number, stage: string, position?: number) =>
  request<Deal>("deals/" + id, "PATCH", { stage, position });
export const deals: Resource = {
  kind: "deals",
  label: "deal",
  columns: {
    name: "Name",
    organization_name: "Organization",
    main_contact_name: "Main contact",
    stage: "Stage",
    value_cents: "Value",
    probability: "Probability",
    display_date: "Close date",
  },
  save: async ({
    id,
    name,
    organization_id,
    main_contact_id,
    value_cents,
    expected_close_date,
    stage,
    probability,
    actual_close_date,
  }) => {
    if (actual_close_date === "")
      throw new Failure("Check the actual date", {
        actual_close_date: "Closed deals require an actual date.",
      });
    if (!/^\d+(\.\d{1,2})?$/.test(value_cents || ""))
      throw new Failure("Check the amount", {
        value_cents: "Use USD with up to two decimals.",
      });
    const [dollars, fraction = ""] = String(value_cents).split(".");
    const cents = Number(dollars + fraction.padEnd(2, "0"));
    if (!Number.isSafeInteger(cents))
      throw new Failure("Check the amount", {
        value_cents: "Enter a smaller amount.",
      });
    return request<Deal>(
      "deals" + (id ? "/" + id : ""),
      id ? "PATCH" : "POST",
      {
        name,
        organization_id,
        main_contact_id,
        value_cents: cents,
        stage,
        expected_close_date,
        probability:
          probability === undefined
            ? undefined
            : probability === ""
              ? null
              : Number(probability),
        actual_close_date: actual_close_date ?? undefined,
      },
    );
  },
};
