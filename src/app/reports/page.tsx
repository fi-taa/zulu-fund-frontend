"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import StatCard from "@/components/StatCard";
import { downloadText, exportCsv, type CsvExportKind } from "@/lib/api";
import { applicationsCsv, loansCsv, paymentsCsv } from "@/lib/csv-export";

export default function ReportsPage() {
  const { reports, loans, applications, disbursedEtb, bookedDisbursedEtb, loaded, formatMoney } = useStore();
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [exporting, setExporting] = useState<CsvExportKind | null>(null);
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const portfolio = loans.reduce((s, l) => s + l.principal, 0);

  // Try the backend CSV first; in MVP mode build the same CSV locally
  // from the store data so Export never dead-ends. The local loans CSV
  // cannot know disbursed tranche totals (only the backend tracks
  // milestones), so that column is 0 locally — the file says so.
  const doExport = async (kind: CsvExportKind) => {
    setExportMsg(null);
    setExporting(kind);
    try {
      const text = await exportCsv(kind);
      downloadText(`${kind}.csv`, text);
      setExportMsg(`${kind}.csv downloaded from the Zulu Fund server.`);
    } catch {
      const local =
        kind === "loans" ? loansCsv(loans) : kind === "applications" ? applicationsCsv(applications) : paymentsCsv(loans);
      downloadText(`${kind}.csv`, local);
      setExportMsg(
        `${kind}.csv downloaded — built in your browser because the Zulu Fund server is not reachable.` +
          (kind === "loans" ? " Note: disbursed_etb is 0 in this file; the Zulu Fund server fills it from milestones." : ""),
      );
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Reports</h1>
          <p className="zf-lede">Monthly and quarterly portfolio reports. Export is a CSV from the Zulu Fund server.</p>
        </div>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Portfolio" value={formatMoney(portfolio)} note={`${loans.length} loans`} />
        <StatCard title="At risk" value={loans.filter((l) => l.watchlist !== "Green").length} note="Amber or Red" />
        <StatCard title="Missed payments" value={loans.flatMap((l) => l.payments).filter((p) => p.status === "Missed").length} note="Across the book" />
        <StatCard title="Reports" value={reports.length} note="Monthly + quarterly" />
      </div>
      {/* Two different disbursed figures — never one label for both.
        "Disbursed so far" is live cash actually disbursed (sum of
        Disbursed tranches); "Booked principal" is the sum of the
        reports below, the financed principals booked in each period. */}
      <dl className="zf-card grid gap-3 sm:grid-cols-2" aria-label="Disbursed totals">
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Disbursed so far — cash actually disbursed</dt>
          <dd className="zf-num mt-1 text-2xl font-bold">{formatMoney(disbursedEtb)}</dd>
          <dd className="text-sm text-slate-500">Cash out the door, summed from disbursed tranches across the book.</dd>
        </div>
        <div>
          <dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">Booked principal — sum of the reports below</dt>
          <dd className="zf-num mt-1 text-2xl font-bold">{formatMoney(bookedDisbursedEtb)}</dd>
          <dd className="text-sm text-slate-500">Financed principals booked in each period — not cash disbursed.</dd>
        </div>
      </dl>
      <section className="zf-card">
        <h2 className="font-semibold">Export the portfolio as CSV</h2>
        <p className="text-sm text-slate-500">Live data from the Zulu Fund server when it is running; the same file built in your browser in MVP mode.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["loans", "applications", "payments"] as const).map((kind) => (
            <button
              key={kind}
              disabled={exporting !== null}
              onClick={() => void doExport(kind)}
              className="zf-btn-primary"
            >
              {exporting === kind ? "Exporting…" : `Export ${kind}.csv`}
            </button>
          ))}
        </div>
        {exportMsg && <p className="mt-2 text-sm text-slate-700" role="status">{exportMsg}</p>}
      </section>
      <div className="space-y-3">
        {reports.map((r) => (
          <article key={r.id} className="zf-card zf-card-hover">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Link href={`/reports/${r.id}`} className="min-w-0 text-lg font-semibold hover:underline">{r.title}</Link>
              <span className="shrink-0 text-sm text-slate-500">{r.period}</span>
            </div>
            <p className="mt-1 text-sm text-slate-600">{r.totalApplications} applications · {r.approved} approved · {formatMoney(r.totalDisbursed)} booked principal · {r.missedPayments} missed payments · {r.atRiskLoans} loans at risk</p>
          </article>
        ))}
      </div>
    </div>
  );
}
