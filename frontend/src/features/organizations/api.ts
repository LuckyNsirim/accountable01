import { request, type Resource } from "../../api/client";
import type { Organization } from "./types";
export const organizations: Resource = {
  kind: "organizations",
  label: "organization",
  columns: {
    name: "Name",
    industry: "Industry",
    website: "Website",
    contact_count: "Contacts",
    deal_count: "Deals",
  },
  save: ({ id, name, industry, website, notes }) =>
    request<Organization>(
      "organizations" + (id ? "/" + id : ""),
      id ? "PATCH" : "POST",
      { name, industry, website, notes },
    ),
};
