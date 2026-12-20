import type { SupabaseClient } from "@supabase/supabase-js";
import { Lead, LeadStatus, Stats, STATUSES } from "./types";

export const PAGE_SIZE = 10;

export interface LeadQuery {
  q?: string;
  status?: string;
  sort?: string; // "asc" | "desc" by created date
  page?: number;
}

export async function queryLeads(supabase: SupabaseClient, params: LeadQuery) {
  const page = Math.max(1, Number(params.page) || 1);
  let query = supabase.from("leads").select("*", { count: "exact" });

  const q = (params.q ?? "").replace(/[%,()*]/g, " ").trim();
  if (q) {
    query = query.or(`full_name.ilike.%${q}%,email.ilike.%${q}%,contact_number.ilike.%${q}%`);
  }
  if (params.status && (STATUSES as readonly string[]).includes(params.status)) {
    query = query.eq("status", params.status);
  }
  query = query.order("created_at", { ascending: params.sort === "asc" });

  const from = (page - 1) * PAGE_SIZE;
  const { data, count, error } = await query.range(from, from + PAGE_SIZE - 1);

  return {
    leads: (data ?? []) as Lead[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
    totalPages: Math.max(1, Math.ceil((count ?? 0) / PAGE_SIZE)),
    error: error?.message,
  };
}

export async function getStats(supabase: SupabaseClient): Promise<Stats> {
  const count = async (status?: LeadStatus) => {
    let q = supabase.from("leads").select("id", { count: "exact", head: true });
    if (status) q = q.eq("status", status);
    const { count: c } = await q;
    return c ?? 0;
  };
  const [total, n, f, c, l] = await Promise.all([
    count(), count("New"), count("Follow-up"), count("Converted"), count("Lost"),
  ]);
  return { total, new: n, followUp: f, converted: c, lost: l };
}

export async function getUpcomingFollowUps(supabase: SupabaseClient, limit = 6) {
  const { data } = await supabase
    .from("leads")
    .select("id, full_name, company_name, follow_up_date")
    .eq("status", "Follow-up")
    .not("follow_up_date", "is", null)
    .order("follow_up_date", { ascending: true })
    .limit(limit);
  return (data ?? []) as Pick<Lead, "id" | "full_name" | "company_name" | "follow_up_date">[];
}