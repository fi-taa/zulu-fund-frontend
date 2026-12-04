"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import type { Loan } from "@/lib/types";
import { graceInterestOnlyPayment } from "@/lib/loan-math";
import StatusBadge from "./StatusBadge";

/** A booked loan: payment schedule, watchlist reasons, notes, add-note.
 *
 *  `hideNotes` (loan detail page only): that page already shows the
 *  same notes in its merged "Notes & follow-ups" section (notes +
 *  follow-ups, deduplicated, with next actions), so the card's own
 *  inline note list would repeat them on the same page. The loan book
 *  keeps the inline list — there it is the only place the notes appear. */
export default function LoanTable({ loan, hideNotes = false }: { loan: Loan; hideNotes?: boolean }) {
  const { markPayment, addFollowUpNote, formatMoney } = useStore();
  const [note, setNote] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);

  const addNote = async () => {
    setNoteError(null);
    const r = await addFollowUpNote("loan", loan.id, note, nextAction);
    // A server rejection is not saved — keep the text so it is not
    // lost, and show the error (Cycle 14).
    if (!r.ok) { setNoteError(r.error ?? "Could not save the note."); return; }
    setNote("");
    setNextAction("");
  };
  const nextDue = loan.payments.find((p) => p.status === "Due" || p.status === "Upcoming");
  // Grace months are interest-only. A row is in grace when the backend
  // flagged it (interest_only) or by position in the schedule — the
  // backend seed does not set the flag, so position is the fallback.
  const graceYears = loan.graceYears ?? 0;
  // Capped at term − 1 month like the backend and the schedule itself:
  // even a grace period as long as the term leaves one amortising month.
  const graceMonths = Math.min(Math.max(0, graceYears * 12), Math.max(0, Math.round(loan.termYears * 12) - 1));
  const isGraceRow = (p: Loan["payments"][number], i: number) =>
    p.interestOnly === true || i < graceMonths;
  const gracePayment = graceInterestOnlyPayment(loan.principal, loan.annualRatePct);

  const accent = loan.watchlist === "Red" ? "border-l-4 border-l-zf-danger" : loan.watchlist === "Amber" ? "border-l-4 border-l-zf-warn" : "";
  return (
    <article className={`zf-card ${accent}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">
          <Link href={`/loans/${loan.id}`} className="hover:underline">{loan.borrowerName} · {loan.id}</Link>
        </h3>
        <StatusBadge status={loan.watchlist} />
      </div>
      <p className="text-sm text-zf-muted">
        Principal {formatMoney(loan.principal)} · {loan.annualRatePct}% · {loan.termYears}y ·
        Monthly {formatMoney(loan.monthlyPayment)}{graceYears > 0 ? " (after grace)" : ""}
        {nextDue && <> · Next due {nextDue.dueDate} — {formatMoney(nextDue.amount)}{isGraceRow(nextDue, loan.payments.indexOf(nextDue)) ? " (interest-only)" : ""}</>}
      </p>
      {graceYears > 0 && (
        <p className="mt-1 text-sm text-zf-muted">
          Grace period: the first {graceMonths} month{graceMonths === 1 ? "" : "s"} are interest-only at {formatMoney(gracePayment)}/month — no principal is repaid. From month {graceMonths + 1} the payment is {formatMoney(loan.monthlyPayment)}/month.
        </p>
      )}
      {loan.watchReasons.length > 0 && (
        <ul className="mt-2 list-disc pl-5 text-sm text-zf-danger-ink">
          {loan.watchReasons.map((r) => <li key={r}>{r}</li>)}
        </ul>
      )}
      <div className="mt-3 overflow-x-auto">
        <table className="zf-table min-w-[520px]">
          <thead><tr>
            <th>Due</th><th className="text-right">Amount</th><th>Status</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {loan.payments.map((p, i) => (
              <tr key={p.id} className={p.status === "Missed" ? "bg-zf-danger-soft/60" : undefined}>
                <td>{p.dueDate}</td>
                <td className="zf-num text-right font-medium text-zf-ink">{formatMoney(p.amount)}{isGraceRow(p, i) ? " (interest-only)" : ""}</td>
                <td><StatusBadge status={p.status} /></td>
                <td>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={p.status === "Paid"}
                      onClick={() => void markPayment(loan.id, p.id, "Paid")}
                      className="h-7 border-zf-ok/30 bg-zf-ok-soft text-zf-ok-ink hover:bg-zf-ok-soft"
                    >Mark Paid</Button>
                    <Button
                      size="sm"
                      variant="danger"
                      disabled={p.status === "Missed"}
                      onClick={() => void markPayment(loan.id, p.id, "Missed")}
                      className="h-7"
                    >Mark Missed</Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Seeded demo loans carry only their first 6 payment rows; a loan
        booked through the backend carries the full term. Say so, or the
        table reads as the whole schedule and "Payments paid 1 of 6"
        looks like a 6-month loan. */}
      {loan.payments.length < Math.round(loan.termYears * 12) && (
        <p className="mt-2 text-xs text-zf-muted">
          Showing the first {loan.payments.length} months of a {Math.round(loan.termYears * 12)}-month schedule.
        </p>
      )}
      {loan.notes.length > 0 && !hideNotes && (
        <ul className="mt-3 space-y-1 text-sm text-zf-muted">
          {loan.notes.map((n) => (
            <li key={n.id}><strong>{n.createdAt}:</strong> {n.text} {n.nextAction && <em>— Next: {n.nextAction}</em>}</li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1">
          <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Follow-up note" aria-label={`Follow-up note for loan ${loan.id}`} />
        </div>
        <div className="min-w-48 flex-1">
          <Input value={nextAction} onChange={(e) => setNextAction(e.target.value)} placeholder="Next action" aria-label={`Next action for loan ${loan.id}`} />
        </div>
        <Button
          disabled={note.trim().length < 3}
          onClick={() => void addNote()}
        >
          Add note
        </Button>
      </div>
      {noteError && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{noteError}</p>}
      <p className="mt-2 text-xs text-zf-muted">
        <Link className="font-semibold underline" href={`/loans/${loan.id}`}>Open loan →</Link>
        {" · "}Application <Link className="underline" href={`/applications/${loan.applicationId}`}>{loan.applicationId}</Link>
      </p>
    </article>
  );
}
