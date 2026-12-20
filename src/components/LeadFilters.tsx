"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { STATUSES } from "@/lib/types";

// Client component: it only edits the URL. The server page re-renders (SSR) with the new params.
export default function LeadFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const first = useRef(true);

  function update(next: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    Object.entries(next).forEach(([k, v]) => (v ? sp.set(k, v) : sp.delete(k)));
    sp.delete("page"); // any filter change returns to page 1
    router.replace(`${pathname}?${sp.toString()}`);
  }

  // debounce search typing
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const t = setTimeout(() => update({ q: q.trim() }), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="grid gap-3 sm:grid-cols-[1fr_auto_auto]">
      <input
        aria-label="Search leads"
        className="field"
        placeholder="Search by name, email or contact number"
        value={q}
        onChange={(e) => setQ(e.target.value)}
      />
      <select aria-label="Filter by status" className="field" value={params.get("status") ?? ""} onChange={(e) => update({ status: e.target.value })}>
        <option value="">All statuses</option>
        {STATUSES.map((s) => <option key={s}>{s}</option>)}
      </select>
      <select aria-label="Sort by created date" className="field" value={params.get("sort") ?? "desc"} onChange={(e) => update({ sort: e.target.value })}>
        <option value="desc">Newest first</option>
        <option value="asc">Oldest first</option>
      </select>
    </div>
  );
}
