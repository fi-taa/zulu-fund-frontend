import Link from "next/link";
import { DEMO_ACTIVITY } from "@/lib/data";
import MetricStrip from "@/components/MetricStrip";

export default function ActivityPage() {
  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Activity log</h1>
          <p className="zf-lede">Decisions, payment changes, and notes — dated and named.</p>
        </div>
      </header>

      <MetricStrip items={[{ label: "Events", value: DEMO_ACTIVITY.length }]} trailing="MVP audit trail" />

      <ol className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
        {DEMO_ACTIVITY.map((a) => (
          <li key={a.id} className="border-b border-zf-border border-l-4 border-l-zf-action px-3 py-3 last:border-b-0">
            <p className="text-[11px] text-zf-muted">
              {a.createdAt} · {a.actor}
            </p>
            <p className="mt-1 text-[13px] text-zf-ink">
              <strong>{a.action}</strong> — {a.target}
            </p>
          </li>
        ))}
      </ol>

      <p className="text-[12px] text-zf-muted">
        See also:{" "}
        <Link href="/applications/ZT-1006" className="font-semibold text-zf-action hover:underline">
          a decided application
        </Link>{" "}
        and{" "}
        <Link href="/applications/ZT-1002?tab=watch" className="font-semibold text-zf-action hover:underline">
          a booked file on watch
        </Link>
        .
      </p>
    </div>
  );
}
