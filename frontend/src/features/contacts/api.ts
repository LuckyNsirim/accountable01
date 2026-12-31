import { request, type Resource } from "../../api/client";
import type { Contact } from "./types";
export const contacts: Resource = {
  kind: "contacts",
  label: "contact",
  columns: {
    name: "Name",
    status: "Status",
    organization_name: "Organization",
    job_title: "Job title",
    email: "Email",
    phone: "Phone",
  },
  save: ({ id, name, status, organization_id, job_title, email, phone }) =>
    request<Contact>("contacts" + (id ? "/" + id : ""), id ? "PATCH" : "POST", {
      name,
      status,
      organization_id,
      job_title,
      email,
      phone,
    }),
};
