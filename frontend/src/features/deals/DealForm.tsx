import { useState } from "react";
import { dollars } from "../../components/format";
import { Panel, type Editor } from "../../components/FormPanel";
import { ContactForm } from "../contacts/ContactForm";
import { contacts } from "../contacts/api";
import { useRead, type Row } from "../../api/client";
export function DealForm(props: Editor) {
  const [adding, add] = useState(false);
  const orgs = useRead<{ items: Row[] }>("organizations");
  const people = useRead<{ items: Row[] }>("contacts");
  const row = props.initial;
  const rules = useRead<{ probabilities: Record<string, number> }>("health");
  const initial = {
    stage: "new",
    probability: 5,
    ...row,
    value_cents: row.id ? dollars(Number(row.value_cents)) : "",
  };
  const choices = (id?: number | null) =>
    people.data?.items.filter((v) => v.organization_id === id) || [];
  return (
    <Panel
      {...props}
      initial={initial}
      fieldValue={(d, key) =>
        key === "probability" && d.stage !== initial.stage
          ? rules.data?.probabilities[d.stage ?? initial.stage]
          : d[key]
      }
      fields={(d) => [
        ["name", "Name (required)"],
        [
          "organization_id",
          "Organization (required)",
          "select",
          orgs.data?.items || [],
        ],
        [
          "main_contact_id",
          "Main contact (required)",
          "select",
          choices(d.organization_id),
        ],
        ["value_cents", "Value (USD, required)"],
        [
          "expected_close_date",
          "Expected date (required)",
          row.actual_close_date ? "fixed" : "date",
        ],
        [
          "stage",
          "Stage",
          row.id ? "select" : "fixed",
          [initial.stage, ...(row.allowed_targets || [])],
        ],
        [
          "probability",
          "Probability (%)",
          !row.id || row.actual_close_date || d.stage !== initial.stage
            ? "fixed"
            : "number",
        ],
        ...(row.actual_close_date && d.stage === row.stage
          ? [
              ["actual_close_date", "Actual date (required)", "date"] as [
                string,
                string,
                string,
              ],
            ]
          : []),
      ]}
      prepare={(d) => ({
        ...d,
        expected_stage:
          row.id && d.stage !== initial.stage ? initial.stage : undefined,
        probability:
          row.actual_close_date || d.stage !== initial.stage
            ? undefined
            : d.probability,
        actual_close_date:
          d.stage === initial.stage ? d.actual_close_date : undefined,
      })}
    >
      {(d, set) =>
        d.organization_id && (
          <>
            <button type="button" onClick={() => add(true)}>
              Add contact
            </button>
            {adding && (
              <ContactForm
                initial={{ organization_id: d.organization_id }}
                resource={contacts}
                close={(person) => {
                  add(false);
                  if (person)
                    set({
                      ...d,
                      organization_id: person.organization_id,
                      main_contact_id: person.id,
                    });
                }}
              />
            )}
          </>
        )
      }
    </Panel>
  );
}
