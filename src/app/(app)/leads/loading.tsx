export default function Loading() {
  return (
    <div className="animate-pulse space-y-5" aria-busy="true">
      <div className="h-8 w-32 rounded bg-slate-200" />
      <div className="h-10 rounded-lg bg-slate-200" />
      <div className="space-y-2">
        {Array.from({ length: 6 }).map((_, i) => <div key={i} className="h-14 rounded-lg bg-slate-200" />)}
      </div>
    </div>
  );
}