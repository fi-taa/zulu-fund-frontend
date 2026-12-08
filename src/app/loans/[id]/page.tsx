"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import LoanTable from "@/components/LoanTable";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import AuditTrail from "@/components/AuditTrail";
import MilestonesSection from "@/components/MilestonesSection";
import { getFollowUps, getLoanAudit, getLoanSchedule, getRiskScore, mergeNotesAndFollowUps, type FollowUp, type NoteOrFollowUp } from "@/lib/api";
import type { AuditEntry, Loan, LoanSchedule, RiskScore } from "@/lib/types";
import { localRiskScore } from "@/lib/rules";
import { amortizationSchedule, dueDateForMonth, graceInterestOnlyPayment, scheduleTotals } from "@/lib/loan-math";
import { useEffect, useState } from "react";
import FileTabs from "@/components/FileTabs";
import LoadingSkeleton from "@/components/LoadingSkeleton";

/** Local fallback for GET /api/loans/{id}/schedule: the same
 *  grace-aware schedule the backend simulates, built from the loan's
 *  own principal / rate / term / grace with the same due-date rule, so
 *  it agrees with the server schedule to the cent when the backend is
 *  down. Grace is capped at term − 1 month, like the backend. */
function localLoanSchedule(loan: Loan): LoanSchedule {
  const n = Math.round(loan.termYears * 12);
  const graceMonths = Math.min(Math.max(0, Math.round((loan.graceYears ?? 0) * 12)), Math.max(0, n - 1));
  const rows = amortizationSchedule(loan.principal, loan.annualRatePct, loan.termYears, 0, loan.graceYears ?? 0);
  return {
    loanId: loan.id, borrowerName: loan.borrowerName, principal: loan.principal,
    annualRatePct: loan.annualRatePct, termYears: loan.termYears, startDate: loan.startDate,
    graceYears: loan.graceYears ?? 0, graceMonths,
    monthlyPayment: loan.monthlyPayment,
    graceInterestOnly: graceMonths > 0 ? graceInterestOnlyPayment(loan.principal, loan.annualRatePct) : 0,
    schedule: rows.map((r) => ({
      month: r.month, dueDate: dueDateForMonth(loan.startDate, r.month),
      payment: r.payment, principal: r.principal, interest: r.interest,
      balance: r.balance, interestOnly: r.month <= graceMonths,
    })),
    totals: scheduleTotals(rows),
    disbursementStage: loan.disbursementStage,
  };
}

export default function LoanDetailPage() {
  const params = useParams();
  const { loans, applications, products, loaded, formatMoney } = useStore();
  const [risk, setRisk] = useState<RiskScore | null>(null);
  const [riskSource, setRiskSource] = useState<"server" | "local">("local");
  const [auditEntries, setAuditEntries] = useState<AuditEntry[] | null>(null);
  const [serverSchedule, setServerSchedule] = useState<LoanSchedule | null>(null);
  const [scheduleSource, setScheduleSource] = useState<"loading" | "server" | "local">("loading");
  const [followUps, setFollowUps] = useState<FollowUp[] | null>(null);
  const [tab, setTab] = useState("overview");
  useEffect(() => {
    let cancelled = false;
    void getRiskScore(String(params.id))
      .then((r) => { if (!cancelled) { setRisk(r); setRiskSource("server"); } })
      .catch(() => { if (!cancelled) setRisk(null); });
    void getLoanAudit(String(params.id))
      .then((entries) => { if (!cancelled) setAuditEntries(entries); })
      .catch(() => { if (!cancelled) setAuditEntries(null); });
    void getLoanSchedule(String(params.id))
      .then((s) => { if (!cancelled) { setServerSchedule(s); setScheduleSource("server"); } })
      .catch(() => { if (!cancelled) setScheduleSource("local"); });
    // Follow-ups carry the named next action; since Cycle 10 the server
    // also populates next_action on the embedded loan notes, so the
    // merge below prefers the note's own action and falls back to the
    // follow-up's. A failed fetch just leaves the notes list as-is.
    void getFollowUps(String(params.id))
      .then((f) => { if (!cancelled) setFollowUps(f); })
      .catch(() => { if (!cancelled) setFollowUps(null); });
    return () => { cancelled = true; };
  }, [params.id]);
  if (!loaded) return <LoadingSkeleton rows={6} />;
  const loan = loans.find((l) => l.id === params.id);
  if (!loan) return <div className="space-y-4"><EmptyState title="Loan not found" body={`No loan with ID ${params.id}.`} /><Link href="/loan-book" className="font-semibold hover:underline">← Back to the loan book</Link></div>;
  // In MVP mode the backend is down: compute the same score locally from
  // the payments, using the same rules, instead of showing "not reachable".
  const shownRisk: RiskScore | null = risk ?? {
    ...localRiskScore(loan),
    scoringVersion: "2026-12-cycle1 (calculated in your browser)",
  };
  const app = applications.find((a) => a.id === loan.applicationId);
  // Full grace-aware schedule: the backend's when it answers, the
  // locally computed one (same formula, same due dates) otherwise.
  const shownSchedule: LoanSchedule = serverSchedule ?? localLoanSchedule(loan);
  const paid = loan.payments.filter((p) => p.status === "Paid").length;
  const missed = loan.payments.filter((p) => p.status === "Missed").length;
  // Notes & follow-ups, newest first: the note's own next action wins,
  // the follow-up's is the fallback; a follow-up that mirrors a note
  // (same text, same date) is shown once. Until the follow-ups load,
  // the notes alone are shown.
  const notesAndFollowUps: NoteOrFollowUp[] = mergeNotesAndFollowUps(loan.notes, followUps ?? []);
  const owned = notesAndFollowUps.find((n) => n.nextAction);
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "watch", label: "Watch", badge: loan.watchlist },
    { id: "milestones", label: "Milestones" },
    { id: "schedule", label: "Schedule" },
    { id: "payments", label: "Payments" },
    { id: "notes", label: "Notes", badge: String(notesAndFollowUps.length) },
    { id: "audit", label: "Audit" },
  ];
  const timeline = [
    { date: loan.startDate, text: `Loan booked — ${formatMoney(loan.principal)} at ${loan.annualRatePct}% over ${loan.termYears} years` },
    ...(loan.disbursementStage ? [{ date: loan.startDate, text: `Disbursement: ${loan.disbursementStage}` }] : []),
    ...loan.payments.filter((p) => p.status !== "Upcoming").map((p) => ({ date: p.dueDate, text: `Payment ${p.dueDate}: ${p.status} — ${formatMoney(p.amount)}${p.interestOnly ? " (interest-only, grace period)" : ""}` })),
    // No note events here: the notes already live in the merged
    // "Notes & follow-ups" section above, and the trail would repeat
    // their full text verbatim (same reason the LoanTable card hides
    // its inline notes on this page). Booking, disbursement and
    // payment events stay — they appear nowhere else as history.
  ].sort((a, b) => a.date.localeCompare(b.date));
  const localTrail = timeline.map((t) => ({ date: t.date, kind: "Event", text: t.text }));

  return (
    <div className="space-y-4">
      <Link href="/loan-book" className="text-sm font-semibold hover:underline">← Back to the loan book</Link>
      <header className={`sticky top-0 z-20 space-y-3 rounded-zf-lg border border-zf-border bg-zf-surface/95 p-4 shadow-sm backdrop-blur ${loan.watchlist === "Red" ? "border-l-4 border-l-zf-danger" : loan.watchlist === "Amber" ? "border-l-4 border-l-zf-warn" : ""}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="zf-h1">{loan.borrowerName} · {loan.id}</h1>
            <p className="zf-lede">{loan.sector ?? ""} · Started {loan.startDate}{loan.disbursementStage ? ` · ${loan.disbursementStage}` : ""}</p>
          </div>
          <StatusBadge status={loan.watchlist} />
        </div>
        <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Principal", formatMoney(loan.principal)],
            [(loan.graceYears ?? 0) > 0 ? "Payment (after grace)" : "Monthly payment", formatMoney(loan.monthlyPayment)],
            ["Risk", `${shownRisk.riskScore}/100 — ${shownRisk.level}`],
            ["Missed", String(missed)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-zf-raised px-3 py-2">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-zf-muted">{k}</dt>
              <dd className="zf-num mt-0.5 font-semibold text-zf-ink">{v}</dd>
            </div>
          ))}
        </dl>
        {loan.watchlist !== "Green" && (
          <p className={`rounded-md p-3 text-sm ${owned?.nextAction ? "bg-zf-action-soft text-zf-action-soft-ink" : "bg-zf-warn-soft text-zf-warn-ink"}`}>
            <strong>Next action:</strong>{" "}
            {owned?.nextAction
              ? `${owned.nextAction}${owned.author ? ` · Owner ${owned.author}` : ""}${owned.createdAt ? ` · ${owned.createdAt}` : ""}`
              : "Missing — record a follow-up with a named next action on this file."}
          </p>
        )}
        {app && <p className="text-sm text-zf-muted">From application <Link href={`/applications/${app.id}`} className="font-semibold underline">{app.id} — {app.projectName ?? app.propertyType}</Link></p>}
      </header>

      <FileTabs tabs={tabs} active={tab} onChange={setTab} />

      <div role="tabpanel" aria-labelledby={`tab-${tab}`} className="space-y-5">
        {tab === "overview" && (
          <section className="zf-card space-y-4">
            <div>
              <h2 className="font-semibold text-zf-ink">As booked</h2>
              <p className="text-[12px] text-zf-muted">
                Terms are fixed on this facility. To size another product, open the application file.
              </p>
            </div>
            <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {[
                ["Principal", formatMoney(loan.principal)],
                ["Rate", `${loan.annualRatePct}%`],
                ["Term", `${loan.termYears} years`],
                ["Grace", `${loan.graceYears ?? 0} year(s)`],
                [(loan.graceYears ?? 0) > 0 ? "Payment (after grace)" : "Monthly payment", formatMoney(loan.monthlyPayment)],
                ["Watchlist", loan.watchlist],
                ["Disbursement", loan.disbursementStage ?? "—"],
                ["Start date", loan.startDate],
                [
                  "Loan product",
                  app?.productId
                    ? (products.find((p) => p.id === app.productId)?.name ?? app.productId)
                    : "—",
                ],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs font-semibold uppercase tracking-wide text-zf-muted">{k}</dt>
                  <dd className="zf-num font-semibold text-zf-ink">{v}</dd>
                </div>
              ))}
            </dl>
            {app && (
              <p className="text-[13px] text-zf-ink">
                <Link href={`/applications/${app.id}`} className="font-semibold text-zf-action hover:underline">
                  Open application file {app.id}
                </Link>
                {" — "}sizing, documents and decision trail.
              </p>
            )}
          </section>
        )}

        {tab === "watch" && (
          <section className={`zf-card ${loan.watchlist === "Red" ? "border-l-4 border-l-zf-danger" : loan.watchlist === "Amber" ? "border-l-4 border-l-zf-warn" : ""}`}>
            <h2 className="font-semibold">Why this risk score? ({shownRisk.riskScore}/100 — {shownRisk.level})</h2>
            <p className="text-xs text-zf-muted">Scoring {shownRisk.scoringVersion}. Every point is explained — the score is the sum of the components below.</p>
            <ul className="mt-2 space-y-1 text-sm text-zf-ink">
              {shownRisk.components.map((c) => (
                <li key={c.rule} className="flex justify-between gap-3">
                  <span>{c.rule} <span className="text-zf-muted">(value: {c.value})</span></span>
                  <span className="zf-num font-semibold">+{c.points} pts</span>
                </li>
              ))}
            </ul>
            {shownRisk.reasons.length > 0 && (
              <ul className="mt-2 list-disc pl-5 text-sm text-zf-muted">{shownRisk.reasons.map((r) => <li key={r}>{r}</li>)}</ul>
            )}
            <ul className="mt-3 list-disc pl-5 text-sm text-zf-danger-ink">{loan.watchReasons.map((r) => <li key={r}>{r}</li>)}</ul>
            <p className="mt-2 text-sm text-zf-muted"><Link href="/early-warning" className="font-semibold hover:underline">See all risk scores and the scoring rules →</Link></p>
          </section>
        )}

        {tab === "milestones" && <MilestonesSection loan={loan} />}

        {tab === "schedule" && (
          <section className="zf-card">
            <h2 className="font-semibold">Repayment schedule — full {shownSchedule.totals.months} months</h2>
            <p className="text-xs text-zf-muted">
              {scheduleSource === "server"
                ? "From the Zulu Fund server — the official repayment schedule for this loan. Grace months are interest-only — the balance only falls once amortisation starts."
                : scheduleSource === "local"
                  ? "The Zulu Fund server is not reachable right now, so this schedule was calculated in your browser using the same formula as the sizer — the figures match the server schedule when it is back."
                  : "Calculated in your browser for now — checking the Zulu Fund server for the official schedule…"}
            </p>
            {shownSchedule.graceMonths > 0 && (
              <p className="mt-1 text-sm text-zf-muted">
                First {shownSchedule.graceMonths} month{shownSchedule.graceMonths === 1 ? "" : "s"} interest-only at {formatMoney(shownSchedule.graceInterestOnly)}/month, then {formatMoney(shownSchedule.monthlyPayment)}/month amortising.
              </p>
            )}
            <div className="zf-table-wrap mt-3 max-h-96 overflow-auto rounded-none border-0 shadow-none">
              <table className="zf-table min-w-[600px]">
                <thead><tr>
                  <th>Month</th><th>Due</th><th className="text-right">Payment</th>
                  <th className="text-right">Principal</th><th className="text-right">Interest</th><th className="text-right">Balance</th>
                </tr></thead>
                <tbody>
                  {shownSchedule.schedule.map((r) => (
                    <tr key={r.month}>
                      <td>{r.month}{r.interestOnly ? " (grace)" : ""}</td>
                      <td>{r.dueDate}</td>
                      <td className="zf-num text-right">{formatMoney(r.payment)}{r.interestOnly ? " (interest-only)" : ""}</td>
                      <td className="zf-num text-right">{formatMoney(r.principal)}</td>
                      <td className="zf-num text-right">{formatMoney(r.interest)}</td>
                      <td className="zf-num text-right font-medium text-zf-ink">{formatMoney(r.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-sm text-zf-ink">
              Total paid {formatMoney(shownSchedule.totals.totalPaid)} · Total interest {formatMoney(shownSchedule.totals.totalInterest)} · {shownSchedule.totals.months} months
            </p>
          </section>
        )}

        {tab === "payments" && <LoanTable loan={loan} hideNotes />}

        {tab === "notes" && (
          <section className="zf-card">
            <h2 className="font-semibold">Notes &amp; follow-ups</h2>
            {notesAndFollowUps.length === 0 ? (
              <p className="mt-2 text-sm text-zf-muted">No notes or follow-ups yet.</p>
            ) : (
              <ul className="mt-2 space-y-2 text-sm text-zf-ink">
                {notesAndFollowUps.map((n) => (
                  <li key={`${n.kind}-${n.id}`} className="rounded-lg bg-zf-raised p-3">
                    <span className="flex flex-wrap items-center gap-2 text-xs text-zf-muted">
                      <span className={`rounded-full px-2 py-0.5 font-bold ${n.kind === "Follow-up" ? "bg-zf-warn-soft text-zf-warn-ink" : "bg-zf-border text-zf-ink"}`}>{n.kind}</span>
                      {n.createdAt} · {n.author}
                    </span>
                    <p className="mt-1">{n.text}</p>
                    {n.nextAction && <p className="text-zf-muted">Next: {n.nextAction}</p>}
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        {tab === "audit" && (
          <AuditTrail entries={auditEntries} fallback={localTrail} title="Audit trail" subtitle="Who did what to this loan, and when." />
        )}
      </div>
    </div>
  );
}
