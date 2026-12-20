export default function Loading() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true">
      <div className="h-8 w-40 rounded bg-slate-200" />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-24 rounded-xl bg-slate-200" />)}
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-64 rounded-xl bg-slate-200 lg:col-span-3" />
        <div className="h-64 rounded-xl bg-slate-200 lg:col-span-2" />
      </div>
    </div>
  );
}