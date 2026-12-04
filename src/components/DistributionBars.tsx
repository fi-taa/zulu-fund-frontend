/**
 * Simple CSS bar chart — counts and money, from data the page already has.
 * No chart library: each row is a labelled bar whose width is its share
 * of the largest row, with the value printed so the chart is readable
 * without colour.
 */
export interface BarRow {
  label: string;
  value: number;
  display: string;
  color?: string;
}

export default function DistributionBars({
  title,
  note,
  rows,
}: {
  title: string;
  note?: string;
  rows: BarRow[];
}) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  const total = rows.reduce((s, r) => s + r.value, 0);
  return (
    <section className="zf-card" aria-label={title}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {note && <p className="text-sm text-zf-muted">{note}</p>}
      {rows.length === 0 || total === 0 ? (
        <p className="mt-3 text-sm text-zf-muted">Nothing to show yet.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {rows.map((r) => (
            <li key={r.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="font-medium text-zf-ink">{r.label}</span>
                <span className="zf-num font-semibold text-zf-ink">{r.display}</span>
              </div>
              <div
                className="mt-1 h-3 overflow-hidden rounded-full bg-zf-raised"
                role="img"
                aria-label={`${r.label}: ${r.display}`}
              >
                <div
                  className={`h-full rounded-full ${r.color ?? "bg-zf-action"}`}
                  style={{ width: `${Math.max(r.value > 0 ? 2 : 0, (r.value / max) * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
