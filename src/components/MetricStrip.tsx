import Link from "next/link";

export interface MetricStripItem {
  label: string;
  value: string | number;
  href?: string;
  tone?: "default" | "warn" | "danger" | "ok";
}

const TONE: Record<NonNullable<MetricStripItem["tone"]>, string> = {
  default: "text-zf-ink",
  warn: "text-zf-warn-ink",
  danger: "text-zf-danger-ink",
  ok: "text-zf-ok-ink",
};

export default function MetricStrip({
  items,
  trailing,
}: {
  items: MetricStripItem[];
  trailing?: string;
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-zf-lg border border-zf-border bg-zf-surface px-3 py-2.5 shadow-zf">
      {items.map((item) => {
        const body = (
          <span className="flex items-baseline gap-1.5">
            <span className="text-[10px] font-medium uppercase tracking-[0.04em] text-zf-muted">{item.label}</span>
            <span className={`zf-num text-[16px] font-semibold leading-none ${TONE[item.tone ?? "default"]}`}>
              {item.value}
            </span>
          </span>
        );
        return item.href ? (
          <Link
            key={item.label}
            href={item.href}
            className="rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-action"
          >
            {body}
          </Link>
        ) : (
          <span key={item.label}>{body}</span>
        );
      })}
      {trailing ? <span className="ml-auto text-[11px] text-zf-muted">{trailing}</span> : null}
    </div>
  );
}
