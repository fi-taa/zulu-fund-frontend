"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";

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
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Officer dashboard</h1>
          <p className="zf-lede">Your queue and follow-ups — decide what is ready, own what is at risk.</p>
        </div>
        <Link href="/applications" className="zf-btn-primary shrink-0">Open the officer queue</Link>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="In your queue" value={queue.length} note="Applications waiting" href="/applications" />
        <StatCard title="Ready to decide" value={ready.length} note="Documents + appraisal done" href="/applications" />
        <StatCard title="Appraisals pending" value={appraisals.filter((a) => a.status !== "Done").length} note="Across the portfolio" href="/appraisals" />
        <StatCard title="Loans to watch" value={atRisk.length} note="Amber or Red" href="/early-warning" />
      </div>
      <section className="zf-card">
        <h2 className="font-semibold">My follow-ups (at-risk book)</h2>
        <p className="text-sm text-zf-muted">Named next actions on Amber/Red loans. Missing actions are the first thing to fix.</p>
        {followUpsDue.length === 0 ? (
          <div className="mt-3"><EmptyState title="No follow-ups needed" body="Every loan is Green." /></div>
        ) : (
          <ul className="mt-3 divide-y">
            {followUpsDue.map(({ loan: l, nextAction, owner, asOf }) => (
              <li key={l.id} className="flex flex-wrap items-start justify-between gap-3 py-3">
                <div className="min-w-0">
                  <Link href={`/loans/${l.id}`} className="font-medium hover:underline">{l.borrowerName} · {l.id}</Link>
                  <p className={`mt-1 text-sm ${nextAction ? "text-zf-muted" : "font-semibold text-zf-warn-ink"}`}>
                    {nextAction || "No next action recorded"}
                  </p>
                  {(owner || asOf) && <p className="text-xs text-zf-muted">{owner}{owner && asOf ? " · " : ""}{asOf}</p>}
                </div>
                <StatusBadge status={l.watchlist} />
              </li>
            ))}
          </ul>
        )}
        <Link href="/early-warning" className="mt-3 inline-block text-sm font-semibold hover:underline">Ownership board →</Link>
      </section>
      <section className="zf-card">
        <h2 className="font-semibold">Today&apos;s queue</h2>
        {queue.length === 0 ? (
          <div className="mt-3"><EmptyState title="Queue clear" body="Every application has a decision." /></div>
        ) : (
        <ul className="mt-3 divide-y">
          {queue.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-2">
              <Link href={`/applications/${a.id}`} className="min-w-0 font-medium hover:underline">{a.applicantName} <span className="text-zf-muted">· {a.id} · {a.projectName ?? a.propertyType}</span></Link>
              <span className="flex shrink-0 items-center gap-2"><span className="zf-num whitespace-nowrap text-sm text-zf-muted">{formatMoney(a.requestedAmount)}</span><StatusBadge status={a.status} /></span>
            </li>
          ))}
        </ul>
        )}
      </section>
    </div>
  );
}
