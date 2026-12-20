import Link from "next/link";
import { Suspense } from "react";
import LeadFilters from "@/components/LeadFilters";
import LeadsTable from "@/components/LeadsTable";
import { queryLeads } from "@/lib/leads";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic"; // SSR: search, filter, sort and page come from the URL

type SP = { q?: string; status?: string; sort?: string; page?: string };

export default async function LeadsPage({ searchParams }: { searchParams: SP }) {
  const { leads, total, page, totalPages, error } = await queryLeads(createClient(), {
    q: searchParams.q,
    status: searchParams.status,
    sort: searchParams.sort,
    page: Number(searchParams.page) || 1,
  });

  const pageHref = (p: number) => {
    const sp = new URLSearchParams();
    if (searchParams.q) sp.set("q", searchParams.q);
    if (searchParams.status) sp.set("status", searchParams.status);
    if (searchParams.sort) sp.set("sort", searchParams.sort);
    sp.set("page", String(p));
    return `/leads?${sp.toString()}`;
  };
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-2xl font-bold">Leads</h1>
          <p className="text-sm text-slate-600">{total} {total === 1 ? "lead" : "leads"} found</p>
        </div>
        <Link href="/leads/new" className="btn">Add lead</Link>
      </div>

      <Suspense fallback={null}>
        <LeadFilters />
      </Suspense>

      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}

      <LeadsTable leads={leads} today={today} />

      <nav className="flex items-center justify-between text-sm" aria-label="Pagination">
        <span className="text-slate-600">Page {page} of {totalPages}</span>
        <div className="flex gap-2">
          {page > 1 ? <Link className="btn-ghost" href={pageHref(page - 1)}>Previous</Link> : <span className="btn-ghost opacity-50">Previous</span>}
          {page < totalPages ? <Link className="btn-ghost" href={pageHref(page + 1)}>Next</Link> : <span className="btn-ghost opacity-50">Next</span>}
        </div>
      </nav>
    </div>
  );
}