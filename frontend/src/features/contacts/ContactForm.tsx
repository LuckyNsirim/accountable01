import { useRead, type Row } from "../../api/client";
import { Panel, type Editor } from "../../components/FormPanel";
export function ContactForm(props: Editor) {
  const orgs = useRead<{ items: Row[] }>("organizations");
  return (
    <Panel
      {...props}
      initial={{ status: "lead", ...props.initial }}
      fields={[
        ["name", "Name (required)"],
        ["status", "Status", "select", ["lead", "qualified", "customer"]],
        ["organization_id", "Organization", "select", orgs.data?.items || []],
        ["job_title", "Job title"],
        ["email", "Email"],
        ["phone", "Phone"],
      ]}
    >
      {(d) =>
        !d.organization_id && (
          <small>
            Without a company, this contact will belong to “independant”.
          </small>
        )
      }
    </Panel>
  );
}
