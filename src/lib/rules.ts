// Shared lending rules — one definition per rule, used by every page.
// Pure functions only, so they are unit-testable without the store.
//
// Stale comparable: a comparable sale older than 180 days (6 months) is
// stale. Previously three pages each defined this differently (180 days in
// two places, ~182.6 days via 30.44-day months in AppraisalForm), so the
// same comparable could be stale on one page and fresh on another.
// Watchlist: 0 missed payments -> Green, 1 -> Amber, 2+ -> Red. Other
// warning reasons (e.g. an income drop recorded in a note) keep a loan at
// Amber even with no missed payment.
import type { Application, Loan } from "./types";

export const STALE_COMPARABLE_DAYS = 180;

/** Whole days between two ISO dates (date-only, UTC). */
export function daysBetween(fromIso: string, toIso: string): number {
  const from = new Date(`${fromIso.slice(0, 10)}T00:00:00Z`).getTime();
  const to = new Date(`${toIso.slice(0, 10)}T00:00:00Z`).getTime();
  if (Number.isNaN(from) || Number.isNaN(to)) return 0;
  return Math.floor((to - from) / 86400000);
}

/** True when a comparable sale is older than 6 months on `asOf` (default today). */
export function isStaleComparable(saleDate: string, asOfIso?: string): boolean {
  const asOf = asOfIso ?? new Date().toISOString().slice(0, 10);
  return daysBetween(saleDate, asOf) > STALE_COMPARABLE_DAYS;
}

/** Age in days of the newest comparable on an appraisal; null if none. */
export function freshestComparableAgeDays(
  saleDates: string[],
  asOfIso?: string,
): number | null {
  if (saleDates.length === 0) return null;
  const asOf = asOfIso ?? new Date().toISOString().slice(0, 10);
  return Math.min(...saleDates.map((d) => daysBetween(d, asOf)));
}

/** True when any comparable on the list is stale. */
export function hasStaleComparable(saleDates: string[], asOfIso?: string): boolean {
  return saleDates.some((d) => isStaleComparable(d, asOfIso));
}

export type Watchlist = "Green" | "Amber" | "Red";

/** Watchlist from missed-payment count alone: 0 -> Green, 1 -> Amber, 2+ -> Red. */
export function deriveWatchlist(missedCount: number): Watchlist {
  if (missedCount >= 2) return "Red";
  if (missedCount === 1) return "Amber";
  return "Green";
}

const MISSED_REASON = /missed payment/i;

/** Rebuild a loan's watchlist reasons after a payment change. Missed-payment
 *  reasons are re-derived from the count; every other reason is kept, and a
 *  loan with other warnings but no missed payment stays Amber. */
export function rederiveWatchlist(
  missedCount: number,
  existingReasons: string[],
): { watchlist: Watchlist; watchReasons: string[] } {
  const otherReasons = existingReasons.filter((r) => !MISSED_REASON.test(r));
  const watchReasons =
    missedCount > 0
      ? [
          missedCount === 1
            ? "One missed payment"
            : `${missedCount} missed payments`,
          ...otherReasons,
        ]
      : otherReasons;
  const watchlist =
    missedCount > 0
      ? deriveWatchlist(missedCount)
      : otherReasons.length > 0
        ? "Amber"
        : "Green";
  return { watchlist, watchReasons };
}

/**
 * The loan booked *from* this application, if any. Demo data reuses an
 * application id for a borrower's earlier loan (e.g. LN-2002 predates
 * ZT-1001), so a loan only counts as "booked from" the application when
 * it started on or after the application was created. Earlier loans are
 * the borrower's prior history, not this application's booking.
 */
export function loanBookedFromApplication(
  loans: Loan[],
  application: Application,
): Loan | undefined {
  return loans.find(
    (l) => l.applicationId === application.id && l.startDate >= application.createdAt,
  );
}

/** Loans for the same application that started before it was created. */
export function priorLoansForApplication(
  loans: Loan[],
  application: Application,
): Loan[] {
  return loans.filter(
    (l) => l.applicationId === application.id && l.startDate < application.createdAt,
  );
}

export interface LocalRiskScore {
  loanId: string;
  borrowerName: string;
  watchlist: Watchlist;
  riskScore: number;
  level: "High" | "Medium" | "Low";
  reasons: string[];
  components: { rule: string; value: number; points: number }[];
  missedCount: number;
  pastDueCount: number;
}

/**
 * Risk score computed locally from the loan's payments, mirroring the
 * backend scoring rules (GET /api/early-warning/scoring-rules, version
 * 2026-12-cycle1) exactly: +30 per missed payment (cap 60); +15 if any
 * instalment with status Due is past its due date; +5 per 30 days since
 * the oldest missed due date (cap 15). Total capped at 100. Levels:
 * 60+ High, 30+ Medium, else Low. Used on the early-warning page when
 * the backend is not reachable, so the scores are visible in demo mode
 * instead of a dead "Backend not reachable" line.
 */
export function localRiskScore(loan: Loan, asOfIso?: string): LocalRiskScore {
  const today = asOfIso ?? new Date().toISOString().slice(0, 10);
  const missed = loan.payments.filter((p) => p.status === "Missed");
  const pastDue = loan.payments.filter((p) => p.status === "Due" && p.dueDate < today);
  const missedPoints = Math.min(60, missed.length * 30);
  const pastDuePoints = pastDue.length > 0 ? 15 : 0;
  let oldestAgeDays = 0;
  let agePoints = 0;
  if (missed.length > 0) {
    const oldest = missed.map((p) => p.dueDate).sort()[0];
    oldestAgeDays = Math.max(0, daysBetween(oldest, today));
    agePoints = Math.min(15, Math.floor(oldestAgeDays / 30) * 5);
  }
  const components = [
    { rule: "Missed payments: +30 each (max 60)", value: missed.length, points: missedPoints },
    { rule: "Payment past due date but not yet marked missed: +15", value: pastDue.length, points: pastDuePoints },
    { rule: "Age of oldest missed payment: +5 per 30 days overdue (max 15)", value: oldestAgeDays, points: agePoints },
  ];
  const riskScore = Math.min(100, components.reduce((s, c) => s + c.points, 0));
  const reasons = [...loan.watchReasons];
  if (missed.length > 0) reasons.push(`${missed.length} missed payment(s)`);
  if (pastDue.length > 0) reasons.push(`${pastDue.length} payment(s) past due date`);
  return {
    loanId: loan.id,
    borrowerName: loan.borrowerName,
    watchlist: loan.watchlist,
    riskScore,
    level: riskScore >= 60 ? "High" : riskScore >= 30 ? "Medium" : "Low",
    reasons,
    components,
    missedCount: missed.length,
    pastDueCount: pastDue.length,
  };
}
