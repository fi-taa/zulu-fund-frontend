"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import MetricStrip from "@/components/MetricStrip";
import { Button } from "@/components/ui/button";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { loanFileHref } from "@/lib/file-href";

export default function BorrowerDashboard() {
  const { loans, applications, loaded, formatMoney } = useStore();
  if (!loaded) return <LoadingSkeleton rows={4} label="Loading" />;

  const nextDue = loans.flatMap((l) => l.payments.filter((p) => p.status === "Due").map((p) => ({ loan: l, payment: p })));
  const atRisk = loans.filter((l) => l.watchlist !== "Green").length;

  return (
    <div className="space-y-4" data-tour="borrower-desk">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">My loans</h1>
          <p className="zf-lede">Projects, facilities, and next payments — MVP borrower view.</p>
        </div>
        <Button asChild size="sm">
          <Link href="/applications/new">New application</Link>
        </Button>
      </header>

      <MetricStrip
        items={[
          { label: "Loans", value: loans.length, href: "/loan-book" },
          {
            label: "Due now",
            value: nextDue.length,
            tone: nextDue.length ? "warn" : "ok",
            href: "/payments",
          },
          {
            label: "Applications",
            value: applications.filter((a) => a.status !== "Decided").length,
            href: "/applications",
          },
          { label: "Watch", value: atRisk, tone: atRisk ? "warn" : "ok", href: "/loan-book" },
        ]}
      />

      <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
        <div className="border-b border-zf-border px-3 py-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Facilities</h2>
        </div>
        <ul>
          {loans.map((l) => (
            <li
              key={l.id}
              className={`flex items-center justify-between gap-3 border-b border-zf-border px-3 py-2.5 last:border-0 ${
                l.watchlist === "Red"
                  ? "border-l-4 border-l-zf-danger"
                  : l.watchlist === "Amber"
                    ? "border-l-4 border-l-zf-warn"
                    : ""
              }`}
            >
              <Link href={loanFileHref(l)} className="text-[13px] font-medium text-zf-ink hover:underline">
                {l.borrowerName} — {l.id}
              </Link>
              <span className="flex items-center gap-2">
                <span className="zf-num text-[12px] text-zf-muted">{formatMoney(l.monthlyPayment)}/mo</span>
                <StatusBadge status={l.watchlist} />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
