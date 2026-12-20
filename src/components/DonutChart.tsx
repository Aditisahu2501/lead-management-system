import { LeadStatus } from "@/lib/types";

const COLORS: Record<LeadStatus, string> = {
  New: "#0EA5E9", Contacted: "#6366F1", "Follow-up": "#F59E0B", Converted: "#10B981", Lost: "#F43F5E",
};

export default function DonutChart({ data }: { data: { label: LeadStatus; value: number }[] }) {
  const total = data.reduce((a, d) => a + d.value, 0);
  const r = 54;
  const c = 2 * Math.PI * r;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div className="relative h-40 w-40 shrink-0">
        <svg viewBox="0 0 140 140" className="h-full w-full -rotate-90" role="img" aria-label="Leads by status">
          <circle cx="70" cy="70" r={r} fill="none" stroke="#E2E8F0" strokeWidth="16" />
          {data.map((d) => {
            if (!d.value) return null;
            const len = (d.value / total) * c;
            const el = (
              <circle key={d.label} cx="70" cy="70" r={r} fill="none" stroke={COLORS[d.label]} strokeWidth="16"
                strokeDasharray={`${len} ${c - len}`} strokeDashoffset={-offset} />
            );
            offset += len;
            return el;
          })}
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div><p className="text-3xl font-bold tabular-nums">{total}</p><p className="text-xs text-slate-500">leads</p></div>
        </div>
      </div>
      <ul className="w-full space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.label} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2"><span className="h-3 w-3 rounded-full" style={{ background: COLORS[d.label] }} />{d.label}</span>
            <span className="tabular-nums text-slate-600">{d.value} ({total ? Math.round((d.value / total) * 100) : 0}%)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}