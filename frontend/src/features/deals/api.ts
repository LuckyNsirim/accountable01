import { request, type Resource, Failure } from "../../api/client";
import type { Deal } from "./types";
export const move = (card: Deal, stage: string, position: number) =>
  request<Deal>("deals/" + card.id, "PATCH", {
    expected_stage: card.stage,
    stage: stage === card.stage ? undefined : stage,
    position,
  });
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
    expected_stage,
    stage,
    probability,
    actual_close_date,
  }) => {
    if (actual_close_date === "")
      throw new Failure("Check the actual date", {
        actual_close_date: "Closed deals require an actual date.",
      });
    let cents: number | undefined;
    if (!id || value_cents !== undefined) {
      if (!/^\d+(\.\d{1,2})?$/.test(String(value_cents ?? "")))
        throw new Failure("Check the amount", {
          value_cents: "Use USD with up to two decimals.",
        });
      const [dollars, fraction = ""] = String(value_cents).split(".");
      cents = Number(dollars + fraction.padEnd(2, "0"));
      if (!Number.isSafeInteger(cents))
        throw new Failure("Check the amount", {
          value_cents: "Enter a smaller amount.",
        });
    }
    return request<Deal>(
      "deals" + (id ? "/" + id : ""),
      id ? "PATCH" : "POST",
      {
        name,
        organization_id,
        main_contact_id,
        value_cents: cents,
        expected_stage,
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
