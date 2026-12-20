import { LeadInput, LeadStatus, SOURCES, STATUSES } from "./types";

type Result = { value: LeadInput; error?: undefined } | { value?: undefined; error: string };

export function parseLeadInput(body: unknown): Result {
  const b = (body ?? {}) as Record<string, unknown>;
  const s = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  const full_name = s(b.full_name);
  const email = s(b.email);
  const contact_number = s(b.contact_number);
  const lead_source = s(b.lead_source);
  const status = (s(b.status) || "New") as LeadStatus;
  const follow_up_date = s(b.follow_up_date);

  if (!full_name) return { error: "Full name is required." };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Enter a valid email address." };
  if (!/^\+?[\d\s\-()]{7,20}$/.test(contact_number)) return { error: "Enter a valid contact number." };
  if (!(SOURCES as readonly string[]).includes(lead_source)) return { error: "Choose a lead source." };
  if (!STATUSES.includes(status)) return { error: "Choose a valid status." };
  if (follow_up_date && !/^\d{4}-\d{2}-\d{2}$/.test(follow_up_date)) return { error: "Follow-up date is invalid." };
  if (status === "Follow-up" && !follow_up_date) return { error: "Set a follow-up date for leads in Follow-up." };

  return {
    value: {
      full_name, email, contact_number, lead_source, status,
      company_name: s(b.company_name) || null,
      follow_up_date: follow_up_date || null,
      remarks: s(b.remarks) || null,
    },
  };
}
