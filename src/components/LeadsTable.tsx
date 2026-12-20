"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fmtDate } from "@/lib/format";
import { Lead } from "@/lib/types";
import { CloseIcon } from "./icons";
import StatusSelect from "./StatusSelect";
import { useToast } from "./Toast";

// Rows arrive server-rendered (SSR) as props; this component adds the interactive parts (CSR).
export default function LeadsTable({ leads, today }: { leads: Lead[]; today: string }) {
  const router = useRouter();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = leads.find((l) => l.id === selectedId) ?? null;

  useEffect(() => {
    if (!selectedId) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setSelectedId(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedId]);

  async function remove(l: Lead) {
    if (!window.confirm(`Delete ${l.full_name}? This cannot be undone.`)) return;
    const res = await fetch(`/api/leads/${l.id}`, { method: "DELETE" });
    if (res.ok) {
      toast(`${l.full_name} deleted`);
      setSelectedId(null);
      router.refresh();
    } else toast("Could not delete the lead. Try again.", "error");
  }

  const overdue = (l: Lead) => !!l.follow_up_date && l.follow_up_date < today && l.status === "Follow-up";

  return (
    <>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>{["Name", "Contact", "Company", "Source", "Status", "Follow-up", "Created", ""].map((h) => <th key={h} className="px-4 py-3 font-semibold">{h}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {leads.length === 0 && (
              <tr><td colSpan={8} className="px-4 py-12 text-center text-slate-600">No leads match these filters. Clear the search or add a new lead.</td></tr>
            )}
            {leads.map((l) => (
              <tr key={l.id} className="align-middle hover:bg-slate-50">
                <td className="px-4 py-3">
                  <button onClick={() => setSelectedId(l.id)} className="text-left font-medium text-brand-dark hover:underline">{l.full_name}</button>
                </td>
                <td className="px-4 py-3"><p>{l.email}</p><p className="text-slate-500">{l.contact_number}</p></td>
                <td className="px-4 py-3">{l.company_name ?? "-"}</td>
                <td className="px-4 py-3">{l.lead_source}</td>
                <td className="px-4 py-3"><StatusSelect lead={l} /></td>
                <td className={`whitespace-nowrap px-4 py-3 ${overdue(l) ? "font-semibold text-rose-700" : ""}`}>
                  {l.follow_up_date ? fmtDate(l.follow_up_date) : "-"}{overdue(l) && " (overdue)"}
                </td>
                <td className="whitespace-nowrap px-4 py-3">{fmtDate(l.created_at)}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-3">
                    <Link href={`/leads/${l.id}/edit`} className="font-medium text-brand hover:underline">Edit</Link>
                    <button onClick={() => remove(l)} className="font-medium text-rose-700 hover:underline">Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`Details for ${selected.full_name}`}>
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setSelectedId(null)} />
          <aside className="absolute right-0 top-0 flex h-full w-full max-w-md animate-slide-in flex-col bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-slate-200 p-5">
              <div>
                <h2 className="text-xl font-bold">{selected.full_name}</h2>
                <p className="text-sm text-slate-600">{selected.company_name ?? "No company"}</p>
              </div>
              <button onClick={() => setSelectedId(null)} aria-label="Close details" className="rounded-md p-1 hover:bg-slate-100"><CloseIcon /></button>
            </div>
            <dl className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              <div><dt className="text-slate-500">Status</dt><dd className="mt-1"><StatusSelect lead={selected} /></dd></div>
              <div><dt className="text-slate-500">Email</dt><dd><a className="text-brand hover:underline" href={`mailto:${selected.email}`}>{selected.email}</a></dd></div>
              <div><dt className="text-slate-500">Contact number</dt><dd><a className="text-brand hover:underline" href={`tel:${selected.contact_number}`}>{selected.contact_number}</a></dd></div>
              <div><dt className="text-slate-500">Lead source</dt><dd>{selected.lead_source}</dd></div>
              <div>
                <dt className="text-slate-500">Follow-up date</dt>
                <dd className={overdue(selected) ? "font-semibold text-rose-700" : ""}>
                  {selected.follow_up_date ? fmtDate(selected.follow_up_date) : "Not scheduled"}{overdue(selected) && " (overdue)"}
                </dd>
              </div>
              <div><dt className="text-slate-500">Remarks</dt><dd className="whitespace-pre-wrap">{selected.remarks ?? "No remarks"}</dd></div>
              <div><dt className="text-slate-500">Created</dt><dd>{fmtDate(selected.created_at)}</dd></div>
            </dl>
            <div className="flex gap-3 border-t border-slate-200 p-5">
              <Link href={`/leads/${selected.id}/edit`} className="btn">Edit lead</Link>
              <button onClick={() => remove(selected)} className="btn-ghost text-rose-700">Delete</button>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}