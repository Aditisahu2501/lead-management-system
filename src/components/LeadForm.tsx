"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { fmtDate } from "@/lib/format";
import { Lead, SOURCES, STATUSES } from "@/lib/types";
import { Spinner } from "./icons";
import { useToast } from "./Toast";


export default function LeadForm({ lead }: { lead?: Lead }) {
  const router = useRouter();
  const toast = useToast();
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [today, setToday] = useState("");
  useEffect(() => { setToday(new Date().toLocaleDateString("en-GB")); }, []);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    const body = Object.fromEntries(new FormData(e.currentTarget).entries());
    const res = await fetch(lead ? `/api/leads/${lead.id}` : "/api/leads", {
      method: lead ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) {
      toast(lead ? "Lead updated" : "Lead added");
      router.push("/leads");
      router.refresh();
    } else {
      const msg = (await res.json().catch(() => null))?.error ?? "Could not save the lead.";
      setError(msg);
      toast(msg, "error");
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card grid gap-4 p-6 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="full_name">Full name</label>
        <input id="full_name" name="full_name" required className="field" defaultValue={lead?.full_name} />
      </div>
      <div>
        <label className="label" htmlFor="email">Email address</label>
        <input id="email" name="email" type="email" required className="field" defaultValue={lead?.email} />
      </div>
      <div>
        <label className="label" htmlFor="contact_number">Contact number</label>
        <input id="contact_number" name="contact_number" required className="field" defaultValue={lead?.contact_number} />
      </div>
      <div>
        <label className="label" htmlFor="company_name">Company name</label>
        <input id="company_name" name="company_name" className="field" defaultValue={lead?.company_name ?? ""} />
      </div>
      <div>
        <label className="label" htmlFor="lead_source">Lead source</label>
        <select id="lead_source" name="lead_source" required className="field" defaultValue={lead?.lead_source ?? ""}>
          <option value="" disabled>Choose a source</option>
          {SOURCES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="status">Status</label>
        <select id="status" name="status" className="field" defaultValue={lead?.status ?? "New"}>
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="follow_up_date">Follow-up date</label>
        <input id="follow_up_date" name="follow_up_date" type="date" className="field" defaultValue={lead?.follow_up_date ?? ""} />
      </div>
            <div>
        <label className="label" htmlFor="created_date">Created date</label>
        <input
          id="created_date"
          readOnly
          tabIndex={-1}
          className="field cursor-not-allowed bg-slate-50 text-slate-600"
          value={lead ? fmtDate(lead.created_at) : today}
        />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="remarks">Remarks</label>
        <textarea id="remarks" name="remarks" rows={4} className="field" defaultValue={lead?.remarks ?? ""} />
      </div>
      {error && <p role="alert" className="text-sm text-red-700 sm:col-span-2">{error}</p>}
      <div className="flex gap-3 sm:col-span-2">
        <button className="btn" disabled={saving}>{saving && <Spinner />}{saving ? "Saving" : lead ? "Save changes" : "Add lead"}</button>
        <button type="button" className="btn-ghost" onClick={() => router.push("/leads")}>Cancel</button>
      </div>
    </form>
  );
}
