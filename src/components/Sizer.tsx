"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import {
  affordability,
  amortizationSchedule,
  amortisingPayment,
  financedPrincipal,
  graceInterestOnlyPayment,
  ltv,
  scheduleTotals,
  yearlySummary,
} from "@/lib/loan-math";
import { validateSizerInput } from "@/lib/validation";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface Scenario { label: string; amount: number; rate: number; years: number; extra: number }

/** The sizer's live inputs and headline figures, reported to the parent
 *  (the sizer page) so "Check the server maths" can send exactly what
 *  the user is looking at — including the grace period — instead of
 *  hardcoded no-grace inputs. */
export interface SizerInputs {
  principal: number;
  rate: number;
  years: number;
  extra: number;
  graceYears: number;
  monthlyPaymentAfterGrace: number;
  gracePayment: number;
  totalInterest: number;
}

/**
 * Instant loan sizer.
 *
 * All headline figures come from ONE amortisation schedule, so they can
 * never disagree with each other. Previously the monthly payment ignored
 * the grace period (it used the full-term payment, understating the real
 * post-grace payment — e.g. ETB 10,802 instead of ETB 11,083 for ZT-1001),
 * while total interest / total cost ignored both the grace period and
 * extra payments — yet the yearly table and amortisation below them did
 * include both. The three parts of the same component disagreed.
 */
export default function Sizer({
  initialAmount, initialDownPayment, initialRate, initialTerm, propertyValue, monthlyIncome,
  initialGraceYears = 0, onInputsChange,
}: {
  initialAmount: number; initialDownPayment: number; initialRate: number;
  initialTerm: number; propertyValue: number; monthlyIncome: number;
  initialGraceYears?: number;
  onInputsChange?: (inputs: SizerInputs) => void;
}) {
  const { formatMoney, settings } = useStore();
  const [amount, setAmount] = useState(initialAmount);
  const [down, setDown] = useState(initialDownPayment);
  const [rate, setRate] = useState(initialRate);
  const [years, setYears] = useState(initialTerm);
  const [extra, setExtra] = useState(0);
  const [graceYears, setGraceYears] = useState(initialGraceYears);

  // The amount actually borrowed — loan amount minus down payment
  // (financedPrincipal) — is the principal every figure below is
  // computed on, so the sizer agrees with the loan book and the booking.
  const principal = financedPrincipal(amount, down);
  const schedule = useMemo(
    () => amortizationSchedule(principal, rate, years, extra, graceYears),
    [principal, rate, years, extra, graceYears],
  );
  const totals = useMemo(() => scheduleTotals(schedule), [schedule]);
  const yearly = useMemo(() => yearlySummary(schedule), [schedule]);
  // The payment that actually applies once the grace period ends (the loan
  // amortises over the remaining term). During grace the payment is
  // interest-only — shown separately below, never mixed into this figure.
  const payment = amortisingPayment(principal, rate, years, graceYears) + extra;
  const gracePayment = graceInterestOnlyPayment(principal, rate);
  const ltvPct = ltv(principal, propertyValue);
  const affordPct = affordability(payment, monthlyIncome);
  const warnings = validateSizerInput({
    amount, downPayment: down, rate, years, extra, graceYears, propertyValue, monthlyIncome,
  });
  // Grace months, capped at term − 1 month like the backend and the
  // schedule itself (see amortizationSchedule): even a grace period as
  // long as the term leaves one amortising month.
  const graceMonths = Math.min(Math.max(0, Math.round(graceYears * 12)), Math.max(0, Math.round(years * 12) - 1));

  // Report the live inputs upward whenever they change, so the server
  // check on the sizer page uses the same figures shown here.
  // onInputsChange is deliberately not a dependency: parents pass an
  // inline callback, and including it would re-fire on every render.
  useEffect(() => {
    onInputsChange?.({
      principal, rate, years, extra, graceYears,
      monthlyPaymentAfterGrace: payment,
      gracePayment,
      totalInterest: totals.totalInterest,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [principal, rate, years, extra, graceYears, payment, gracePayment, totals.totalInterest]);

  const scenarios: Scenario[] = [
    { label: "Current", amount, rate, years, extra },
    { label: "Shorter term", amount, rate, years: Math.max(1, years - 5), extra },
    { label: "Lower rate −2%", amount, rate: Math.max(0, rate - 2), years, extra },
  ];

  const num = (label: string, value: number, onChange: (v: number) => void, step = 1000) => (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Input
        type="number" min={0} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value) || 0)}
      />
    </div>
  );

  return (
    <section className="zf-card" aria-label="Instant loan sizer">
      <h2 className="text-lg font-semibold">Instant loan sizer</h2>
      <p className="text-xs text-zf-muted">Standard amortising-loan formula. DBE project loans may include a grace period (interest-only while the project is built). All figures below come from the same amortisation schedule. MVP figures only — not an offer.</p>
      {warnings.length > 0 && (
        <div className="mt-2 rounded-md bg-zf-warn-soft p-3 text-sm text-zf-warn-ink" role="alert">
          <p className="font-semibold">Check these inputs:</p>
          <ul className="mt-1 list-disc pl-5">
            {warnings.map((w) => <li key={w}>{w}</li>)}
          </ul>
        </div>
      )}
      {graceYears > 0 && (
        <p className="mt-2 rounded-md bg-zf-warn-soft p-2 text-sm text-zf-warn-ink">
          Grace period: {graceYears} year{graceYears === 1 ? "" : "s"} interest-only at {formatMoney(gracePayment)}/month, then {formatMoney(payment)}/month amortising over the remaining {Math.max(0, years - graceYears)} years.
        </p>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        {num("Loan amount (ETB)", amount, setAmount)}
        {num("Down payment (ETB)", down, setDown)}
        {num("Annual rate (%)", rate, setRate, 0.5)}
        {num("Term (years)", years, setYears, 1)}
        {num("Extra payment / month (ETB)", extra, setExtra, 100)}
        {num("Grace period (years)", graceYears, setGraceYears, 1)}
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["Amount borrowed (principal)", formatMoney(principal)],
          [graceYears > 0 ? "Monthly payment (after grace)" : "Monthly payment", formatMoney(payment)],
          ["Total interest", formatMoney(totals.totalInterest)],
          ["Total cost", formatMoney(totals.totalPaid)],
          ["Loan-to-value", `${ltvPct.toFixed(1)}% ${ltvPct > settings.maxLtvPct ? `— over the ${settings.maxLtvPct}% limit` : `— within the ${settings.maxLtvPct}% limit`}`],
          ["Affordability", `${affordPct.toFixed(1)}% of monthly income${affordPct > settings.maxAffordabilityPct ? ` — over the ${settings.maxAffordabilityPct}% limit` : ""}`],
          ["Payoff", `${totals.months} months (${(totals.months / 12).toFixed(1)} years)`],
        ].map(([k, v]) => {
          const hero = k.startsWith("Monthly payment");
          return (
            <div key={k} className={hero ? "rounded-lg bg-zf-action-soft p-3 ring-1 ring-teal-200" : "rounded-lg bg-zf-raised p-3"}>
              <dt className="text-xs font-semibold uppercase tracking-wide text-zf-muted">{k}</dt>
              <dd className={`zf-num text-zf-ink ${hero ? "text-xl font-bold" : "font-semibold"}`}>{v}</dd>
            </div>
          );
        })}
      </dl>
      {graceYears > 0 && (
        <p className="mt-2 text-xs text-zf-muted">
          First {graceMonths} month{graceMonths === 1 ? "" : "s"}: {formatMoney(gracePayment)}/month interest-only. Affordability above is checked on the higher post-grace payment.
        </p>
      )}

      <h3 className="mt-6 text-base font-semibold">Compare 3 scenarios</h3>
      <p className="text-xs text-zf-muted">Each scenario uses the same grace period and extra payment as above, and its interest is taken from its own schedule. {graceYears > 0 ? "The monthly figure is what applies after grace (interest-only during grace)." : "With no grace period this is the standard payment over the full term."}</p>
      <div className="zf-table-wrap mt-2">
        <table className="zf-table min-w-[520px]">
          <thead><tr>
            <th>Scenario</th><th>Rate</th><th>Term</th>
            <th className="text-right">{graceYears > 0 ? "Monthly (after grace)" : "Monthly"}</th><th className="text-right">Total interest</th>
          </tr></thead>
          <tbody>
            {scenarios.map((s) => {
              const p = principal;
              const mp = amortisingPayment(p, s.rate, s.years, graceYears) + s.extra;
              const st = scheduleTotals(amortizationSchedule(p, s.rate, s.years, s.extra, graceYears));
              return (
                <tr key={s.label}>
                  <td className="font-medium">{s.label}</td>
                  <td className="zf-num">{s.rate}%</td>
                  <td className="zf-num">{s.years}y</td>
                  <td className="zf-num text-right">{formatMoney(mp)}</td>
                  <td className="zf-num text-right">{formatMoney(st.totalInterest)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <h3 className="mt-6 text-base font-semibold">Yearly summary</h3>
      <div className="zf-table-wrap mt-2">
        <table className="zf-table min-w-[480px]">
          <thead><tr>
            <th>Year</th><th className="text-right">Principal paid</th>
            <th className="text-right">Interest paid</th><th className="text-right">Balance</th>
          </tr></thead>
          <tbody>
            {yearly.map((y) => (
              <tr key={y.year}>
                <td className="zf-num">{y.year}</td>
                <td className="zf-num text-right">{formatMoney(y.principal)}</td>
                <td className="zf-num text-right">{formatMoney(y.interest)}</td>
                <td className="zf-num text-right">{formatMoney(y.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3 className="mt-6 text-base font-semibold">Amortisation — first 12 months</h3>
      <div className="zf-table-wrap mt-2 max-h-64 overflow-y-auto">
        <table className="zf-table min-w-[520px]">
          <thead><tr>
            <th>Month</th><th className="text-right">Payment</th>
            <th className="text-right">Principal</th><th className="text-right">Interest</th><th className="text-right">Balance</th>
          </tr></thead>
          <tbody>
            {schedule.slice(0, 12).map((r) => (
              <tr key={r.month}>
                <td className="zf-num">{r.month}{r.month <= graceMonths ? " (grace)" : ""}</td>
                <td className="zf-num text-right">{formatMoney(r.payment)}</td>
                <td className="zf-num text-right">{formatMoney(r.principal)}</td>
                <td className="zf-num text-right">{formatMoney(r.interest)}</td>
                <td className="zf-num text-right">{formatMoney(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
