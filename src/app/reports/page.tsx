"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import MetricStrip from "@/components/MetricStrip";
import { Button } from "@/components/ui/button";
import { downloadText, exportCsv, type CsvExportKind } from "@/lib/api";
import { applicationsCsv, loansCsv, paymentsCsv } from "@/lib/csv-export";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function ReportsPage() {
  const { reports, loans, applications, disbursedEtb, bookedDisbursedEtb, loaded, formatMoney } = useStore();
  const [exportMsg, setExportMsg] = useState<string | null>(null);
  const [exporting, setExporting] = useState<CsvExportKind | null>(null);

  if (!loaded) return <LoadingSkeleton rows={4} label="Loading reports" />;

  const portfolio = loans.reduce((s, l) => s + l.principal, 0);
  const atRisk = loans.filter((l) => l.watchlist !== "Green").length;
  const missed = loans.flatMap((l) => l.payments).filter((p) => p.status === "Missed").length;

  const doExport = async (kind: CsvExportKind) => {
    setExportMsg(null);
    setExporting(kind);
    try {
      const text = await exportCsv(kind);
      downloadText(`${kind}.csv`, text);
      setExportMsg(`${kind}.csv downloaded from the server.`);
    } catch {
      const local =
        kind === "loans" ? loansCsv(loans) : kind === "applications" ? applicationsCsv(applications) : paymentsCsv(loans);
      downloadText(`${kind}.csv`, local);
      setExportMsg(
        `${kind}.csv built in browser (server unreachable).` +
          (kind === "loans" ? " Note: disbursed_etb is 0 locally." : ""),
      );
    } finally {
      setExporting(null);
    }
  };

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Reports</h1>
          <p className="zf-lede">Portfolio periods and CSV export.</p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Portfolio", value: formatMoney(portfolio) },
          { label: "At risk", value: atRisk, tone: atRisk ? "warn" : "ok" },
          { label: "Missed", value: missed, tone: missed ? "danger" : "default" },
          { label: "Reports", value: reports.length },
        ]}
      />

      <dl className="grid gap-px overflow-hidden rounded-zf-lg border border-zf-border bg-zf-border shadow-zf sm:grid-cols-2" aria-label="Disbursed totals">
        <div className="bg-zf-surface px-3 py-3">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Cash disbursed</dt>
          <dd className="zf-num mt-1 text-xl font-semibold text-zf-ink">{formatMoney(disbursedEtb)}</dd>
          <dd className="mt-0.5 text-[11px] text-zf-muted">Sum of disbursed tranches</dd>
        </div>
        <div className="bg-zf-surface px-3 py-3">
          <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Booked principal</dt>
          <dd className="zf-num mt-1 text-xl font-semibold text-zf-ink">{formatMoney(bookedDisbursedEtb)}</dd>
          <dd className="mt-0.5 text-[11px] text-zf-muted">Sum of report periods — not cash</dd>
        </div>
      </dl>

      <section className="rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf">
        <h2 className="text-[13px] font-semibold text-zf-ink">Export CSV</h2>
        <p className="mt-1 text-[12px] text-zf-muted">Server export when reachable; local fallback otherwise.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["loans", "applications", "payments"] as const).map((kind) => (
            <Button key={kind} size="sm" disabled={exporting !== null} onClick={() => void doExport(kind)}>
              {exporting === kind ? "Exporting…" : `Export ${kind}.csv`}
            </Button>
          ))}
        </div>
        {exportMsg && (
          <p className="mt-2 text-[12px] text-zf-muted" role="status">
            {exportMsg}
          </p>
        )}
      </section>

      <ul className="space-y-2">
        {reports.map((r) => (
          <li key={r.id}>
            <Link
              href={`/reports/${r.id}`}
              className="block rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf transition duration-150 hover:border-zf-action/35"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[15px] font-semibold text-zf-ink">{r.title}</span>
                <span className="text-[12px] text-zf-muted">{r.period}</span>
              </div>
              <p className="mt-1 text-[12px] text-zf-muted">
                {r.totalApplications} apps · {r.approved} approved · {formatMoney(r.totalDisbursed)} booked ·{" "}
                {r.missedPayments} missed · {r.atRiskLoans} at risk
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
