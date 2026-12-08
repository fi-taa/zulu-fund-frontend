"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import LoanTable from "@/components/LoanTable";
import StatusBadge from "@/components/StatusBadge";
import MilestonesSection from "@/components/MilestonesSection";
import { getFollowUps, getLoanSchedule, getRiskScore, mergeNotesAndFollowUps, type FollowUp } from "@/lib/api";
import type { Loan, LoanSchedule, RiskScore } from "@/lib/types";
import { localRiskScore } from "@/lib/rules";
import {
  amortizationSchedule,
  dueDateForMonth,
  graceInterestOnlyPayment,
  scheduleTotals,
} from "@/lib/loan-math";

function localLoanSchedule(loan: Loan): LoanSchedule {
  const n = Math.round(loan.termYears * 12);
  const graceMonths = Math.min(
    Math.max(0, Math.round((loan.graceYears ?? 0) * 12)),
    Math.max(0, n - 1),
  );
  const rows = amortizationSchedule(
    loan.principal,
    loan.annualRatePct,
    loan.termYears,
    0,
    loan.graceYears ?? 0,
  );
  return {
    loanId: loan.id,
    borrowerName: loan.borrowerName,
    principal: loan.principal,
    annualRatePct: loan.annualRatePct,
    termYears: loan.termYears,
    startDate: loan.startDate,
    graceYears: loan.graceYears ?? 0,
    graceMonths,
    monthlyPayment: loan.monthlyPayment,
    graceInterestOnly: graceMonths > 0 ? graceInterestOnlyPayment(loan.principal, loan.annualRatePct) : 0,
    schedule: rows.map((r) => ({
      month: r.month,
      dueDate: dueDateForMonth(loan.startDate, r.month),
      payment: r.payment,
      principal: r.principal,
      interest: r.interest,
      balance: r.balance,
      interestOnly: r.month <= graceMonths,
    })),
    totals: scheduleTotals(rows),
    disbursementStage: loan.disbursementStage,
  };
}

/** Booked-facility panels hosted on the continuous application file desk. */
export default function LoanServicingPanels({
  loan,
  panel,
}: {
  loan: Loan;
  panel: "repay" | "watch" | "milestones";
}) {
  const { formatMoney } = useStore();
  const [risk, setRisk] = useState<RiskScore | null>(null);
  const [serverSchedule, setServerSchedule] = useState<LoanSchedule | null>(null);
  const [scheduleSource, setScheduleSource] = useState<"loading" | "server" | "local">("loading");
  const [followUps, setFollowUps] = useState<FollowUp[] | null>(null);
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void getRiskScore(loan.id)
      .then((r) => {
        if (!cancelled) setRisk(r);
      })
      .catch(() => {
        if (!cancelled) setRisk(null);
      });
    void getLoanSchedule(loan.id)
      .then((s) => {
        if (!cancelled) {
          setServerSchedule(s);
          setScheduleSource("server");
        }
      })
      .catch(() => {
        if (!cancelled) setScheduleSource("local");
      });
    void getFollowUps(loan.id)
      .then((f) => {
        if (!cancelled) setFollowUps(f);
      })
      .catch(() => {
        if (!cancelled) setFollowUps(null);
      });
    return () => {
      cancelled = true;
    };
  }, [loan.id]);

  const shownRisk: RiskScore = risk ?? {
    ...localRiskScore(loan),
    scoringVersion: "2026-12-cycle1 (browser)",
  };
  const shownSchedule = serverSchedule ?? localLoanSchedule(loan);
  const paid = loan.payments.filter((p) => p.status === "Paid").length;
  const missed = loan.payments.filter((p) => p.status === "Missed").length;
  const due = loan.payments.filter((p) => p.status === "Due").length;
  const notesAndFollowUps = mergeNotesAndFollowUps(loan.notes, followUps ?? []);
  const owned = notesAndFollowUps.find((n) => n.nextAction);
  const nextPayment = loan.payments.find((p) => p.status === "Due" || p.status === "Upcoming");

  const today = new Date().toISOString().slice(0, 10);
  const scheduleCursor = shownSchedule.schedule.findIndex((r) => r.dueDate >= today);
  const scheduleStart =
    scheduleCursor >= 0 ? scheduleCursor : Math.max(0, shownSchedule.schedule.length - 6);
  const scheduleSlice = showFullSchedule
    ? shownSchedule.schedule
    : shownSchedule.schedule.slice(scheduleStart, scheduleStart + 6);

  if (panel === "milestones") return <MilestonesSection loan={loan} />;

  if (panel === "watch") {
    return (
      <section
        className={`rounded-zf border border-zf-border bg-zf-surface p-3 ${
          loan.watchlist === "Red"
            ? "border-l-4 border-l-zf-danger"
            : loan.watchlist === "Amber"
              ? "border-l-4 border-l-zf-warn"
              : ""
        }`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-bold text-zf-ink">
            {shownRisk.riskScore}/100 · {shownRisk.level}
          </h2>
          <StatusBadge status={loan.watchlist} />
        </div>
        <p className="mt-1 text-[12px] text-zf-muted">
          Facility {loan.id}
          {loan.disbursementStage ? ` · ${loan.disbursementStage}` : ""}
        </p>
        {loan.watchlist !== "Green" && (
          <p className="mt-1 text-[12px] text-zf-ink">
            <strong>Next:</strong> {owned?.nextAction ?? "Add a follow-up on Trail."}
          </p>
        )}
        {loan.watchReasons.length > 0 && (
          <ul className="mt-2 list-disc pl-4 text-[12px] text-zf-danger-ink">
            {loan.watchReasons.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
        )}
        <table className="zf-table mt-3 min-w-0 text-[12px]">
          <thead>
            <tr>
              <th>Rule</th>
              <th>Value</th>
              <th className="text-right">Pts</th>
            </tr>
          </thead>
          <tbody>
            {shownRisk.components.map((c) => (
              <tr key={c.rule}>
                <td>{c.rule}</td>
                <td className="text-zf-muted">{c.value}</td>
                <td className="zf-num text-right font-semibold">+{c.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-2 text-[12px]">
          <Link href="/early-warning" className="font-semibold text-zf-action hover:underline">
            Early warning desk →
          </Link>
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-3">
      <section className="rounded-zf border border-zf-border bg-zf-surface p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-zf-ink">Payments · {loan.id}</h2>
          <p className="text-[11px] text-zf-muted">
            Missed {missed} · Due {due} · Paid {paid}
          </p>
        </div>
        <div className="mt-2">
          <LoanTable loan={loan} ledgerOnly hideNotes />
        </div>
      </section>

      <section className="rounded-zf border border-zf-border bg-zf-surface p-3">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[13px] font-semibold text-zf-ink">Schedule</h2>
          <button
            type="button"
            className="text-[11px] font-semibold text-zf-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
            onClick={() => setShowFullSchedule((v) => !v)}
          >
            {showFullSchedule ? "Show next 6" : `Show all ${shownSchedule.totals.months}`}
          </button>
        </div>
        <p className="text-[11px] text-zf-muted">
          {scheduleSource === "server"
            ? "Official schedule from the Zulu Fund server."
            : scheduleSource === "local"
              ? "Browser-calculated (server unreachable)."
              : "Checking the server…"}
          {shownSchedule.graceMonths > 0
            ? ` · First ${shownSchedule.graceMonths} mo IO at ${formatMoney(shownSchedule.graceInterestOnly)}/mo`
            : ""}
        </p>
        <div className="zf-table-wrap mt-2 max-h-80 overflow-auto">
          <table className="zf-table min-w-[560px] text-[12px]">
            <thead>
              <tr>
                <th>Mo</th>
                <th>Due</th>
                <th className="text-right">Pay</th>
                <th className="text-right">Principal</th>
                <th className="text-right">Interest</th>
                <th className="text-right">Balance</th>
              </tr>
            </thead>
            <tbody>
              {scheduleSlice.map((r) => {
                const isCurrent = nextPayment?.dueDate === r.dueDate;
                return (
                  <tr
                    key={r.month}
                    className={
                      r.interestOnly
                        ? "bg-zf-raised/80"
                        : isCurrent
                          ? "bg-zf-action-soft/50"
                          : undefined
                    }
                  >
                    <td>{r.month}</td>
                    <td>{r.dueDate}</td>
                    <td className="zf-num text-right">
                      {formatMoney(r.payment)}
                      {r.interestOnly ? " IO" : ""}
                    </td>
                    <td className="zf-num text-right">{formatMoney(r.principal)}</td>
                    <td className="zf-num text-right">{formatMoney(r.interest)}</td>
                    <td className="zf-num text-right font-medium">{formatMoney(r.balance)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="mt-2 text-[12px] text-zf-ink">
          Total {formatMoney(shownSchedule.totals.totalPaid)} · Interest{" "}
          {formatMoney(shownSchedule.totals.totalInterest)} · {shownSchedule.totals.months} mo
        </p>
      </section>
    </div>
  );
}
