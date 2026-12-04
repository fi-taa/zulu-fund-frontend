// Pure loan maths — public standard amortising-loan formulas only.
// monthlyPayment: P * r(1+r)^n / ((1+r)^n - 1), r = annualRate/12/100, n = years*12.
// Handles a 0% rate (payment = principal / n).

export interface AmortisationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

/**
 * THE principal rule (Cycle 4): a booked loan's principal is the FINANCED
 * amount — the requested amount minus the borrower's equity / down payment
 * — never the gross requested amount. The borrower puts in the equity
 * themselves; the fund only lends the rest, so the loan, its monthly
 * payment, its LTV and every total derived from it are all computed on
 * this figure. The sizer, the application detail page, the local booking
 * in the store and the demo seed all use this one helper, so they cannot
 * drift apart again.
 *
 * KNOWN DIVERGENCE — RESOLVED (Backend Cycle 4): the FastAPI backend
 * used to book the GROSS requested amount, but create_loan and the seed
 * loans now use this same financed rule, so backend-fetched loans agree
 * with the local sizer. The frontend still passes the backend's
 * principal through unchanged; it must not silently rewrite server data.
 */
export function financedPrincipal(requestedAmount: number, downPayment: number): number {
  return Math.max(0, requestedAmount - downPayment);
}

export function monthlyPayment(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  if (principal <= 0 || years <= 0) return 0;
  const n = Math.round(years * 12);
  if (annualRatePct === 0) return principal / n;
  const r = annualRatePct / 12 / 100;
  const factor = Math.pow(1 + r, n);
  return (principal * r * factor) / (factor - 1);
}

export function totalCost(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  return monthlyPayment(principal, annualRatePct, years) * Math.round(years * 12);
}

export function totalInterest(
  principal: number,
  annualRatePct: number,
  years: number,
): number {
  return totalCost(principal, annualRatePct, years) - principal;
}

/** Loan-to-value as a percentage, e.g. 75 means 75%. */
export function ltv(loanAmount: number, propertyValue: number): number {
  if (propertyValue <= 0) return 0;
  return (loanAmount / propertyValue) * 100;
}

/**
 * Affordability: monthly payment as a percentage of monthly income.
 * Returns 0 when income is 0 or negative.
 */
export function affordability(
  payment: number,
  monthlyIncome: number,
): number {
  if (monthlyIncome <= 0) return 0;
  return (payment / monthlyIncome) * 100;
}

/** Interest-only payment during a grace period (DBE project loans). */
export function graceInterestOnlyPayment(principal: number, annualRatePct: number): number {
  return (principal * annualRatePct) / 12 / 100;
}

export function amortizationSchedule(
  principal: number,
  annualRatePct: number,
  years: number,
  extraMonthlyPayment = 0,
  graceYears = 0,
): AmortisationRow[] {
  const n = Math.round(years * 12);
  // Grace period: interest-only months first (DBE construction phase),
  // then the loan amortises over the remaining term. The grace period
  // is capped at n - 1 months so at least one month amortises — the
  // same cap the backend applies (store._amortisation_rows): a grace
  // period as long as the whole term would leave the balance untouched
  // forever, so the final month always repays principal.
  const graceMonths = Math.min(Math.max(0, Math.round(graceYears * 12)), Math.max(0, n - 1));
  const amortMonths = Math.max(1, n - graceMonths);
  const base = monthlyPayment(principal, annualRatePct, amortMonths / 12);
  const payment = base + extraMonthlyPayment;
  const r = annualRatePct / 12 / 100;
  const rows: AmortisationRow[] = [];
  let balance = principal;
  for (let month = 1; month <= n && balance > 0.005; month++) {
    const interest = balance * r;
    if (month <= graceMonths) {
      // Interest-only; any extra payment goes straight to principal.
      const principalPaid = Math.min(balance, extraMonthlyPayment);
      balance = Math.max(0, balance - principalPaid);
      rows.push({
        month,
        payment: round2(interest + principalPaid),
        principal: round2(principalPaid),
        interest: round2(interest),
        balance: round2(balance),
      });
      continue;
    }
    let principalPaid = payment - interest;
    let thisPayment = payment;
    if (principalPaid >= balance) {
      principalPaid = balance;
      thisPayment = interest + principalPaid;
    }
    balance = Math.max(0, balance - principalPaid);
    rows.push({
      month,
      payment: round2(thisPayment),
      principal: round2(principalPaid),
      interest: round2(interest),
      balance: round2(balance),
    });
  }
  return rows;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

/**
 * The payment actually charged once a grace period ends: the loan
 * amortises over the remaining term, so it is higher than the no-grace
 * payment over the full term. With no grace this is just monthlyPayment.
 */
export function amortisingPayment(
  principal: number,
  annualRatePct: number,
  years: number,
  graceYears = 0,
): number {
  const amortYears = Math.max(0, years - Math.max(0, graceYears));
  if (amortYears <= 0) return monthlyPayment(principal, annualRatePct, years);
  return monthlyPayment(principal, annualRatePct, amortYears);
}

/**
 * Due date of a schedule month: the loan start date plus (month - 1)
 * calendar months, keeping the day of month where the target month
 * has it (31st -> 30th in April, 28th/29th in February). Mirrors the
 * backend's _add_months in store.py, so a locally computed fallback
 * schedule lands on the same dates as GET /api/loans/{id}/schedule.
 */
export function dueDateForMonth(startDate: string, month: number): string {
  // Format from local date components, not toISOString(): midnight
  // local time is the previous day in UTC for timezones east of it
  // (e.g. EAT), which would shift every due date back by one.
  const start = new Date(`${startDate}T00:00:00`);
  const targetMonth = new Date(start.getFullYear(), start.getMonth() + (month - 1), 1);
  const day = Math.min(start.getDate(), new Date(targetMonth.getFullYear(), targetMonth.getMonth() + 1, 0).getDate());
  const d = new Date(targetMonth.getFullYear(), targetMonth.getMonth(), day);
  const pad = (v: number) => String(v).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Totals of a schedule: what the borrower actually pays, and the interest
 *  in it. Use this — not totalInterest()/totalCost() — whenever a grace
 *  period or extra payments apply, because those ignore both. */
export function scheduleTotals(schedule: AmortisationRow[]): {
  totalPaid: number;
  totalInterest: number;
  months: number;
} {
  return {
    totalPaid: round2(schedule.reduce((s, r) => s + r.payment, 0)),
    totalInterest: round2(schedule.reduce((s, r) => s + r.interest, 0)),
    months: schedule.length,
  };
}

/** Yearly roll-up of an amortisation schedule. */
export function yearlySummary(schedule: AmortisationRow[]) {
  const years: {
    year: number;
    principal: number;
    interest: number;
    balance: number;
  }[] = [];
  for (let i = 0; i < schedule.length; i += 12) {
    const chunk = schedule.slice(i, i + 12);
    years.push({
      year: Math.floor(i / 12) + 1,
      principal: round2(chunk.reduce((s, r) => s + r.principal, 0)),
      interest: round2(chunk.reduce((s, r) => s + r.interest, 0)),
      balance: chunk[chunk.length - 1].balance,
    });
  }
  return years;
}
