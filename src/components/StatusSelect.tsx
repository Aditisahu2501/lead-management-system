"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lead, LeadStatus, STATUSES } from "@/lib/types";
import { statusStyles } from "./StatusBadge";
import { useToast } from "./Toast";

// Change a lead's status in place (PATCH /api/leads/:id)
export default function StatusSelect({ lead }: { lead: Lead }) {
  const router = useRouter();
  const toast = useToast();
  const [busy, setBusy] = useState(false);

  async function change(status: LeadStatus) {
    setBusy(true);
    const res = await fetch(`/api/leads/${lead.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    setBusy(false);
    if (res.ok) {
      toast(`${lead.full_name} moved to ${status}`);
      router.refresh();
    } else {
      toast((await res.json().catch(() => null))?.error ?? "Could not update the status.", "error");
    }
  }

  return (
    <select
      aria-label={`Status for ${lead.full_name}`}
      value={lead.status}
      disabled={busy}
      onChange={(e) => change(e.target.value as LeadStatus)}
      className={`cursor-pointer rounded-full border-0 py-1 pl-3 pr-7 text-xs font-semibold disabled:opacity-60 ${statusStyles[lead.status]}`}
    >
      {STATUSES.map((s) => <option key={s}>{s}</option>)}
    </select>
  );
}