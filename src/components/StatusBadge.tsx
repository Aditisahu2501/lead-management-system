import { LeadStatus } from "@/lib/types";

export const statusStyles: Record<LeadStatus, string> = {
  New: "bg-sky-100 text-sky-800",
  Contacted: "bg-indigo-100 text-indigo-800",
  "Follow-up": "bg-amber-100 text-amber-900",
  Converted: "bg-emerald-100 text-emerald-800",
  Lost: "bg-rose-100 text-rose-800",
};

export default function StatusBadge({ status }: { status: LeadStatus }) {
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusStyles[status]}`}>{status}</span>;
}