export default function LoadingSkeleton({
  rows = 4,
  label = "Loading",
}: {
  rows?: number;
  label?: string;
}) {
  return (
    <div className="space-y-3" role="status" aria-busy="true" aria-label={label}>
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0 flex-1 space-y-2">
          <div className="h-7 w-40 max-w-[40%] animate-pulse rounded-zf bg-zf-border/70" />
          <div className="h-3.5 w-64 max-w-[70%] animate-pulse rounded bg-zf-border/45" />
        </div>
        <div className="hidden h-8 w-28 animate-pulse rounded-zf bg-zf-border/50 sm:block" />
      </div>

      <div className="grid gap-2 sm:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-14 animate-pulse rounded-zf-lg border border-zf-border bg-zf-surface/80" />
        ))}
      </div>

      <div className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
        <div className="border-b border-zf-border px-3 py-2">
          <div className="h-3 w-24 animate-pulse rounded bg-zf-border/55" />
        </div>
        <ul>
          {Array.from({ length: rows }).map((_, i) => (
            <li
              key={i}
              className="flex items-center gap-3 border-b border-zf-border px-3 py-3 last:border-0"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="h-2 w-2 shrink-0 animate-pulse rounded-full bg-zf-action/50" />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="h-3.5 w-[55%] animate-pulse rounded bg-zf-border/60" />
                <div className="h-3 w-[40%] animate-pulse rounded bg-zf-border/40" />
              </div>
              <div className="h-5 w-16 animate-pulse rounded-full bg-zf-border/45" />
            </li>
          ))}
        </ul>
      </div>
      <p className="text-center text-[12px] text-zf-faint">{label}…</p>
    </div>
  );
}
