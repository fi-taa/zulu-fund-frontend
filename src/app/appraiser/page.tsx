"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import MetricStrip from "@/components/MetricStrip";
import { isStaleComparable } from "@/lib/rules";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function AppraiserDashboard() {
  const { appraisals, applications, loaded, formatMoney } = useStore();
  if (!loaded) return <LoadingSkeleton rows={4} label="Loading" />;

  const pending = appraisals.filter((a) => a.status !== "Done");
  const stale = appraisals.flatMap((a) =>
    a.comparables.filter((c) => isStaleComparable(c.saleDate)).map((c) => ({ appraisal: a, comparable: c })),
  );
  const waitingApp = applications.filter((a) => !a.appraisalId).length;

  return (
    <div className="space-y-4" data-tour="appraiser-desk">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Appraiser desk</h1>
          <p className="zf-lede">Finish valuations. Refresh stale evidence. Unblock decisions.</p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Pending", value: pending.length, href: "/appraisals", tone: pending.length ? "warn" : "ok" },
          { label: "Done", value: appraisals.filter((a) => a.status === "Done").length, href: "/appraisals", tone: "ok" },
          { label: "Stale comps", value: stale.length, href: "/appraisals/comparables", tone: stale.length ? "warn" : "default" },
          { label: "No appraisal", value: waitingApp, href: "/applications" },
        ]}
      />

      <section
        data-tour="appraiser-queue"
        className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf"
      >
        <div className="border-b border-zf-border px-3 py-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Your queue</h2>
        </div>
        <ul>
          {appraisals.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 border-b border-zf-border px-3 py-2.5 last:border-0">
              <Link href={`/appraisals/${a.id}`} className="text-[13px] font-medium text-zf-ink hover:underline">
                {a.location} — {a.propertyType}
              </Link>
              <span className="flex items-center gap-2">
                <span className="zf-num text-[12px] text-zf-muted">{formatMoney(a.estimatedValue)}</span>
                <StatusBadge status={a.status} />
              </span>
            </li>
          ))}
        </ul>
      </section>

      {stale.length > 0 && (
        <section className="rounded-zf-lg border border-zf-warn/30 bg-zf-warn-soft p-4">
          <h2 className="text-[13px] font-semibold text-zf-warn-ink">Stale evidence to refresh</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px] text-zf-warn-ink">
            {stale.map(({ appraisal, comparable }) => (
              <li key={comparable.id}>
                {comparable.address} ({comparable.saleDate}) — used in {appraisal.id}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
