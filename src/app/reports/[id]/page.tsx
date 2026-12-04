"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import EmptyState from "@/components/EmptyState";
import { API_BASE_URL } from "@/lib/api";

export default function ReportDetailPage() {
  const params = useParams();
  const { reports, loans, disbursedEtb, loaded, formatMoney } = useStore();
  const [csv, setCsv] = useState<string | null>(null);
  const [csvError, setCsvError] = useState(false);
  if (!loaded) return <p className="text-zf-muted">Loading…</p>;
  const report = reports.find((r) => r.id === params.id);
  if (!report) return <div className="space-y-4"><EmptyState title="Report not found" body={`No report with ID ${params.id}.`} /><Link href="/reports" className="font-semibold hover:underline">← Back to reports</Link></div>;
  const approvalRate = report.totalApplications ? Math.round((report.approved / report.totalApplications) * 100) : 0;
  const exportCsv = async () => {
    setCsvError(false);
    try {
      const res = await fetch(`${API_BASE_URL}/api/reports/${report.id}/export`);
      if (!res.ok) throw new Error();
      setCsv(await res.text());
    } catch { setCsvError(true); }
  };
  return (
    <div className="space-y-5">
      <Link href="/reports" className="text-sm font-semibold hover:underline">← Back to reports</Link>
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">{report.title}</h1>
          <p className="zf-lede">Period {report.period} · MVP report — figures are the fictional MVP portfolio.</p>
        </div>
      </header>
      <dl className="zf-card grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[["Applications", String(report.totalApplications)], ["Approved", String(report.approved)], ["Approval rate", `${approvalRate}%`], ["Booked principal", formatMoney(report.totalDisbursed)], ["Missed payments", String(report.missedPayments)], ["Loans at risk", String(report.atRiskLoans)]].map(([k, v]) => (
          <div key={k}><dt className="text-xs font-semibold uppercase tracking-wider text-zf-muted">{k}</dt><dd className="zf-num mt-1 text-2xl font-bold">{v}</dd></div>
        ))}
      </dl>
      <section className="zf-card">
        <h2 className="font-semibold">What this report says</h2>
        <p className="mt-2 text-sm text-zf-muted">
          {report.atRiskLoans > 0
            ? `${report.atRiskLoans} loan(s) are on the watchlist and ${report.missedPayments} payment(s) were missed in this period. The early-warning page shows who, why, and what happens next.`
            : "No loans were at risk in this period."}{" "}
          {formatMoney(report.totalDisbursed)} of booked principal against {report.approved} approval(s).
          Cash actually disbursed across the book so far: {formatMoney(disbursedEtb)} — cash out the door, not the booked principal above.
          Live portfolio today: {loans.length} loans, {loans.filter((l) => l.watchlist !== "Green").length} at risk.
        </p>
        <button onClick={() => void exportCsv()} className="zf-btn-primary mt-3">Export CSV</button>
        {csvError && <p className="mt-2 text-sm text-zf-danger-ink">Export needs the Zulu Fund server running.</p>}
        {csv && <pre className="mt-3 overflow-x-auto rounded bg-zf-raised p-3 text-xs">{csv}</pre>}
      </section>
    </div>
  );
}
