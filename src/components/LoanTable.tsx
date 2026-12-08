"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import type { Loan, PaymentStatus } from "@/lib/types";
import { graceInterestOnlyPayment } from "@/lib/loan-math";
import StatusBadge from "./StatusBadge";
import { loanFileHref } from "@/lib/file-href";

const STATUS_ORDER: Record<PaymentStatus, number> = {
  Missed: 0,
  Due: 1,
  Upcoming: 2,
  Paid: 3,
};

/** A booked loan: payment schedule, watchlist reasons, notes, add-note.
 *
 *  `hideNotes` (loan detail page only): that page already shows notes elsewhere.
 *  `ledgerOnly`: payments table only (Repay tab) — status-sorted, no card chrome.
 */
export default function LoanTable({
  loan,
  hideNotes = false,
  ledgerOnly = false,
}: {
  loan: Loan;
  hideNotes?: boolean;
  ledgerOnly?: boolean;
}) {
  const { markPayment, addFollowUpNote, formatMoney } = useStore();
  const [note, setNote] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);

  const addNote = async () => {
    setNoteError(null);
    const r = await addFollowUpNote("loan", loan.id, note, nextAction);
    if (!r.ok) {
      setNoteError(r.error ?? "Could not save the note.");
      return;
    }
    setNote("");
    setNextAction("");
  };
  const nextDue = loan.payments.find((p) => p.status === "Due" || p.status === "Upcoming");
  const graceYears = loan.graceYears ?? 0;
  const graceMonths = Math.min(
    Math.max(0, graceYears * 12),
    Math.max(0, Math.round(loan.termYears * 12) - 1),
  );
  const isGraceRow = (p: Loan["payments"][number], i: number) =>
    p.interestOnly === true || i < graceMonths;
  const gracePayment = graceInterestOnlyPayment(loan.principal, loan.annualRatePct);

  const rows = useMemo(() => {
    return loan.payments
      .map((p, i) => ({ p, i }))
      .sort((a, b) => {
        const byStatus = STATUS_ORDER[a.p.status] - STATUS_ORDER[b.p.status];
        if (byStatus !== 0) return byStatus;
        return a.p.dueDate.localeCompare(b.p.dueDate);
      });
  }, [loan.payments]);

  const paymentsTable = (
    <div className={ledgerOnly ? "overflow-x-auto" : "mt-3 overflow-x-auto"}>
      <table className="zf-table min-w-[520px]">
        <thead>
          <tr>
            <th>Due</th>
            <th className="text-right">Amount</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ p, i }) => (
            <tr key={p.id} className={p.status === "Missed" ? "bg-zf-danger-soft/60" : undefined}>
              <td>{p.dueDate}</td>
              <td className="zf-num text-right font-medium text-zf-ink">
                {formatMoney(p.amount)}
                {isGraceRow(p, i) ? " (IO)" : ""}
              </td>
              <td>
                <StatusBadge status={p.status} />
              </td>
              <td>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={p.status === "Paid"}
                    onClick={() => void markPayment(loan.id, p.id, "Paid")}
                    className="h-7 border-zf-ok/30 bg-zf-ok-soft text-zf-ok-ink hover:bg-zf-ok-soft"
                  >
                    Mark Paid
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={p.status === "Missed"}
                    onClick={() => void markPayment(loan.id, p.id, "Missed")}
                    className="h-7"
                  >
                    Mark Missed
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {loan.payments.length < Math.round(loan.termYears * 12) && (
        <p className="mt-2 text-xs text-zf-muted">
          Showing the first {loan.payments.length} months of a {Math.round(loan.termYears * 12)}
          -month schedule.
        </p>
      )}
    </div>
  );

  if (ledgerOnly) return paymentsTable;

  const accent =
    loan.watchlist === "Red"
      ? "border-l-4 border-l-zf-danger"
      : loan.watchlist === "Amber"
        ? "border-l-4 border-l-zf-warn"
        : "";
  return (
    <article className={`zf-card ${accent}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">
          <Link href={loanFileHref(loan)} className="hover:underline">
            {loan.borrowerName} · {loan.id}
          </Link>
        </h3>
        <StatusBadge status={loan.watchlist} />
      </div>
      <p className="text-sm text-zf-muted">
        Principal {formatMoney(loan.principal)} · {loan.annualRatePct}% · {loan.termYears}y · Monthly{" "}
        {formatMoney(loan.monthlyPayment)}
        {graceYears > 0 ? " (after grace)" : ""}
        {nextDue && (
          <>
            {" "}
            · Next due {nextDue.dueDate} — {formatMoney(nextDue.amount)}
            {isGraceRow(nextDue, loan.payments.indexOf(nextDue)) ? " (interest-only)" : ""}
          </>
        )}
      </p>
      {graceYears > 0 && (
        <p className="mt-1 text-sm text-zf-muted">
          Grace period: the first {graceMonths} month{graceMonths === 1 ? "" : "s"} are interest-only
          at {formatMoney(gracePayment)}/month — no principal is repaid. From month {graceMonths + 1}{" "}
          the payment is {formatMoney(loan.monthlyPayment)}/month.
        </p>
      )}
      {loan.watchReasons.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-sm text-zf-danger-ink">
          {loan.watchReasons.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      )}
      {paymentsTable}
      {loan.notes.length > 0 && !hideNotes && (
        <ul className="mt-3 space-y-1 text-sm text-zf-muted">
          {loan.notes.map((n) => (
            <li key={n.id}>
              <strong>{n.createdAt}:</strong> {n.text}{" "}
              {n.nextAction && <em>— Next: {n.nextAction}</em>}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1">
          <Input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Follow-up note"
            aria-label={`Follow-up note for loan ${loan.id}`}
          />
        </div>
        <div className="min-w-48 flex-1">
          <Input
            value={nextAction}
            onChange={(e) => setNextAction(e.target.value)}
            placeholder="Next action"
            aria-label={`Next action for loan ${loan.id}`}
          />
        </div>
        <Button disabled={note.trim().length < 3} onClick={() => void addNote()}>
          Add note
        </Button>
      </div>
      {noteError && (
        <p className="mt-2 text-sm text-zf-danger-ink" role="alert">
          {noteError}
        </p>
      )}
      <p className="mt-2 text-xs text-zf-muted">
        <Link className="font-semibold underline" href={loanFileHref(loan)}>
          Open file →
        </Link>
        {" · "}
        {loan.applicationId}
      </p>
    </article>
  );
}
