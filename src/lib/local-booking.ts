// Zulu Fund — local (demo-mode) loan booking.
//
// Builds the loan the store books locally when the backend is
// unreachable (Cycle 14: only then — a server rejection is surfaced
// as an error instead, never papered over with a local loan). Pure
// function of the current applications / loans plus today's date, so
// it is unit-testable without rendering the store.
//
// The figures follow the same rules as the backend's create_loan and
// the seeded loans: the principal is the FINANCED amount — requested
// minus the borrower's equity (see financedPrincipal in loan-math.ts)
// — the monthly payment is the post-grace amortising payment (the
// loan amortises over the term left after the grace period), and the
// schedule covers the FULL term. Grace months are interest-only (the
// same as the backend's create_loan and the seeded rows in data.ts).

import { financedPrincipal, graceInterestOnlyPayment, monthlyPayment } from "./loan-math";
import type { Application, Loan, PaymentStatus } from "./types";

/** Book a loan locally from an approved application. Returns
 *  `{ error }` when the application does not exist or is not
 *  approved — the store surfaces that instead of booking. */
export function buildLocalLoan(
  applications: Application[],
  loans: Loan[],
  applicationId: string,
  today: string,
): { loan: Loan } | { error: string } {
  const app = applications.find((a) => a.id === applicationId);
  if (!app || app.decision?.outcome !== "Approved") {
    return { error: "Only an approved application can be booked as a loan." };
  }
  const principal = financedPrincipal(app.requestedAmount, app.downPayment);
  const graceYears = app.graceYears ?? 0;
  const amortYears = Math.max(1, app.termYears - graceYears);
  const amount = Math.round(monthlyPayment(principal, app.annualRatePct, amortYears));
  // Grace months are interest-only (same as the backend's create_loan
  // and the seeded rows in data.ts) — never the post-grace amount.
  const interestOnlyAmount = Math.round(graceInterestOnlyPayment(principal, app.annualRatePct));
  // Grace months are capped so at least one amortising month remains.
  const n = Math.max(1, app.termYears * 12);
  const graceMonths = n > 1 ? Math.min(Math.max(0, graceYears * 12), n - 1) : 0;
  const start = new Date(`${today}T00:00:00Z`);
  const maxLoan = loans.reduce((m, l) => {
    const num = Number(l.id.replace(/^LN-/, ""));
    return Number.isFinite(num) ? Math.max(m, num) : m;
  }, 2000);
  const loanId = `LN-${maxLoan + 1}`;
  const payments = Array.from({ length: n }, (_, i) => {
    const d = new Date(start);
    d.setUTCMonth(d.getUTCMonth() + i);
    const interestOnly = i < graceMonths;
    return {
      id: `${loanId}-P${i + 1}`,
      dueDate: d.toISOString().slice(0, 10),
      amount: interestOnly ? interestOnlyAmount : amount,
      status: (i === 0 ? "Due" : "Upcoming") as PaymentStatus,
      interestOnly,
    };
  });
  const loan: Loan = {
    id: loanId,
    applicationId,
    borrowerName: app.applicantName,
    principal,
    annualRatePct: app.annualRatePct,
    termYears: app.termYears,
    startDate: today,
    monthlyPayment: amount,
    payments,
    watchlist: "Green",
    watchReasons: [],
    notes: [],
    sector: app.sector,
    graceYears,
    // Tranche wording (see data.ts): nothing disbursed yet at booking.
    disbursementStage: `Tranche 0 of ${app.milestones?.length ?? 3} disbursed — ETB 0 of ETB ${principal.toLocaleString("en-US")}`,
  };
  return { loan };
}
