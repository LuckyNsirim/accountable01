import { Panel, type Editor } from "../../components/FormPanel";
export function OrganizationForm(props: Editor) {
  return (
    <Panel
      {...props}
      fields={[
        ["name", "Name (required)"],
        ["website", "Website"],
        ["industry", "Industry"],
        ["notes", "Notes", "textarea"],
      ]}
    />
  );
}
