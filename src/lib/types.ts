export const STATUSES = ["New", "Contacted", "Follow-up", "Converted", "Lost"] as const;
export type LeadStatus = (typeof STATUSES)[number];

export const SOURCES = [
  "Website", "Referral", "Social Media", "Email Campaign", "Cold Call", "Event", "Other",
] as const;

export interface LeadInput {
  full_name: string;
  email: string;
  contact_number: string;
  company_name: string | null;
  lead_source: string;
  status: LeadStatus;
  follow_up_date: string | null;
  remarks: string | null;
}

export interface Lead extends LeadInput {
  id: string;
  created_at: string;
}

export interface Stats {
  total: number;
  new: number;
  followUp: number;
  converted: number;
  lost: number;
}
