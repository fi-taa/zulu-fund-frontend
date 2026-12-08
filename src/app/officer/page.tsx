"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import MetricStrip from "@/components/MetricStrip";
import { Button } from "@/components/ui/button";
import { loanFileHref } from "@/lib/file-href";

export default function OfficerDashboard() {
  const { applications, appraisals, loans, loaded, formatMoney } = useStore();
  if (!loaded) return <LoadingSkeleton />;

  const queue = applications.filter((a) => a.status !== "Decided").sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const ready = applications.filter((a) => a.status === "Ready to decide");
  const atRisk = loans.filter((l) => l.watchlist !== "Green");
  const followUpsDue = atRisk.map((l) => {
    const note = [...l.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    return { loan: l, nextAction: note?.nextAction || "", owner: note?.author || "", asOf: note?.createdAt || "" };
  });

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Officer desk</h1>
          <p className="zf-lede">Decide what is ready. Own what is at risk.</p>
        </div>
        <Button asChild size="sm">
          <Link href="/applications">Open queue</Link>
        </Button>
      </header>

      <MetricStrip
        items={[
          { label: "Queue", value: queue.length, href: "/applications" },
          { label: "Ready", value: ready.length, href: "/applications", tone: ready.length ? "ok" : "default" },
          { label: "Appraise", value: appraisals.filter((a) => a.status !== "Done").length, href: "/appraisals" },
          { label: "Watch", value: atRisk.length, href: "/early-warning", tone: atRisk.length ? "warn" : "ok" },
        ]}
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
          <div className="flex items-center justify-between border-b border-zf-border px-3 py-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Follow-ups</h2>
            <Link href="/early-warning" className="text-[11px] font-medium text-zf-action hover:underline">
              Early warning
            </Link>
          </div>
          {followUpsDue.length === 0 ? (
            <div className="p-3">
              <EmptyState title="No follow-ups" body="Every loan is Green." />
            </div>
          ) : (
            <ul>
              {followUpsDue.map(({ loan: l, nextAction, owner, asOf }) => (
                <li key={l.id} className="flex items-start justify-between gap-3 border-b border-zf-border px-3 py-2.5 last:border-0">
                  <div className="min-w-0">
                    <Link href={loanFileHref(l)} className="text-[13px] font-medium text-zf-ink hover:underline">
                      {l.borrowerName} · {l.id}
                    </Link>
                    <p className={`mt-0.5 text-[12px] ${nextAction ? "text-zf-muted" : "font-semibold text-zf-warn-ink"}`}>
                      {nextAction || "No next action recorded"}
                    </p>
                    {(owner || asOf) && (
                      <p className="text-[11px] text-zf-faint">
                        {owner}
                        {owner && asOf ? " · " : ""}
                        {asOf}
                      </p>
                    )}
                  </div>
                  <StatusBadge status={l.watchlist} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
          <div className="border-b border-zf-border px-3 py-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Today&apos;s queue</h2>
          </div>
          {queue.length === 0 ? (
            <div className="p-3">
              <EmptyState title="Queue clear" body="Every application has a decision." />
            </div>
          ) : (
            <ul>
              {queue.map((a) => (
                <li key={a.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-zf-border px-3 py-2.5 last:border-0">
                  <Link href={`/applications/${a.id}`} className="min-w-0 text-[13px] font-medium text-zf-ink hover:underline">
                    {a.applicantName} <span className="text-zf-muted">· {a.id}</span>
                  </Link>
                  <span className="flex shrink-0 items-center gap-2">
                    <span className="zf-num text-[12px] text-zf-muted">{formatMoney(a.requestedAmount)}</span>
                    <StatusBadge status={a.status} />
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
