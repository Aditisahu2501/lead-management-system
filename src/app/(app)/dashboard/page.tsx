import Link from "next/link";
import DonutChart from "@/components/DonutChart";
import { fmtDate } from "@/lib/format";
import { getStats, getUpcomingFollowUps } from "@/lib/leads";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic"; // SSR on every request: always live database counts

export default async function DashboardPage() {
  const supabase = createClient();
  const [stats, followUps] = await Promise.all([getStats(supabase), getUpcomingFollowUps(supabase)]);

  const today = new Date().toISOString().slice(0, 10);
  const when = (d: string) => {
    const n = Math.round((Date.parse(d) - Date.parse(today)) / 86400000);
    if (n < 0) return { text: `${-n} day${n === -1 ? "" : "s"} overdue`, late: true };
    if (n === 0) return { text: "Today", late: false };
    if (n === 1) return { text: "Tomorrow", late: false };
    return { text: `In ${n} days`, late: false };
  };

  const cards = [
    { label: "Total leads", value: stats.total, href: "/leads", dot: "bg-slate-400" },
    { label: "New", value: stats.new, href: "/leads?status=New", dot: "bg-sky-500" },
    { label: "Follow-up", value: stats.followUp, href: "/leads?status=Follow-up", dot: "bg-amber-500" },
    { label: "Converted", value: stats.converted, href: "/leads?status=Converted", dot: "bg-emerald-500" },
    { label: "Lost", value: stats.lost, href: "/leads?status=Lost", dot: "bg-rose-500" },
  ];
  const rate = stats.total ? Math.round((stats.converted / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-sm text-slate-600">Where your pipeline stands right now.</p>
      </div>

      {stats.total === 0 ? (
        <div className="card border-dashed p-12 text-center">
          <p className="font-medium">No leads yet</p>
          <p className="mt-1 text-sm text-slate-600">Add your first lead and your numbers will appear here.</p>
          <Link href="/leads/new" className="btn mt-4">Add lead</Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map((c) => (
              <Link key={c.label} href={c.href} className="card p-4 hover:bg-slate-50">
                <p className="flex items-center gap-2 text-sm text-slate-600"><span className={`h-2.5 w-2.5 rounded-full ${c.dot}`} />{c.label}</p>
                <p className="mt-2 text-3xl font-bold tabular-nums">{c.value}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <section className="card p-5 lg:col-span-3">
              <div className="mb-4 flex items-baseline justify-between">
                <h2 className="font-semibold">Pipeline by status</h2>
                <p className="text-sm text-slate-600">Conversion rate {rate}%</p>
              </div>
              <DonutChart data={[
                { label: "New", value: stats.new },
                { label: "Contacted", value: Math.max(0, stats.total - stats.new - stats.followUp - stats.converted - stats.lost) },
                { label: "Follow-up", value: stats.followUp },
                { label: "Converted", value: stats.converted },
                { label: "Lost", value: stats.lost },
              ]} />
            </section>

            <section className="card p-5 lg:col-span-2">
              <h2 className="mb-4 font-semibold">Upcoming follow-ups</h2>
              {followUps.length === 0 ? (
                <p className="text-sm text-slate-600">Nothing scheduled. Leads set to Follow-up with a date show up here.</p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {followUps.map((f) => {
                    const w = when(f.follow_up_date!);
                    return (
                      <li key={f.id}>
                        <Link href={`/leads/${f.id}/edit`} className="flex items-center justify-between gap-3 py-3 hover:bg-slate-50">
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">{f.full_name}</p>
                            <p className="truncate text-xs text-slate-500">{f.company_name ?? "No company"}</p>
                          </div>
                          <div className="shrink-0 text-right">
                            <p className={`text-sm font-medium ${w.late ? "text-rose-700" : ""}`}>{w.text}</p>
                            <p className="text-xs text-slate-500">{fmtDate(f.follow_up_date!)}</p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}