"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { isStaleComparable } from "@/lib/rules";

export default function AppraiserDashboard() {
  const { appraisals, applications, loaded, formatMoney } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const pending = appraisals.filter((a) => a.status !== "Done");
  const stale = appraisals.flatMap((a) => a.comparables.filter((c) => isStaleComparable(c.saleDate)).map((c) => ({ appraisal: a, comparable: c })));
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Appraiser dashboard</h1>
          <p className="zf-lede">Valuations in progress, stale evidence to refresh, and decisions waiting on you.</p>
        </div>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Appraisals pending" value={pending.length} note="Not started or in progress" href="/appraisals" />
        <StatCard title="Done" value={appraisals.filter((a) => a.status === "Done").length} note="Ready for decisions" href="/appraisals" />
        <StatCard title="Stale comparables" value={stale.length} note="Older than 6 months" href="/appraisals/comparables" />
        <StatCard title="Applications waiting" value={applications.filter((a) => !a.appraisalId).length} note="No appraisal yet" href="/applications" />
      </div>
      <section className="zf-card">
        <h2 className="font-semibold">Your queue</h2>
        <ul className="mt-3 divide-y">
          {appraisals.map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-2">
              <Link href={`/appraisals/${a.id}`} className="font-medium hover:underline">{a.location} — {a.propertyType}</Link>
              <span className="flex items-center gap-2"><span className="zf-num text-sm text-slate-500">{formatMoney(a.estimatedValue)}</span><StatusBadge status={a.status} /></span>
            </li>
          ))}
        </ul>
      </section>
      {stale.length > 0 && (
        <section className="rounded-2xl border border-amber-200 bg-amber-50 p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
          <h2 className="font-semibold text-amber-900">Stale evidence to refresh</h2>
          <ul className="mt-2 list-disc pl-5 text-sm text-amber-800">
            {stale.map(({ appraisal, comparable }) => (
              <li key={comparable.id}>{comparable.address} ({comparable.saleDate}) — used in {appraisal.id}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
