export default function LoadingSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3" role="status" aria-label="Loading">
      <div className="h-8 w-1/3 animate-pulse rounded-zf bg-zf-border/70" />
      <div className="h-4 w-2/3 animate-pulse rounded bg-zf-border/50" />
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-16 animate-pulse rounded-zf-lg bg-zf-border/40" />
      ))}
    </div>
  );
}
