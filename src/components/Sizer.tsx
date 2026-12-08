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
import type { LoanProduct } from "@/lib/types";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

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
 * Desk sizer: structure terms + live term-sheet. Caps from product when linked.
 */
export default function Sizer({
  initialAmount,
  initialDownPayment,
  initialRate,
  initialTerm,
  initialGraceYears = 0,
  initialPropertyValue,
  initialMonthlyIncome,
  onInputsChange,
  product = null,
}: {
  initialAmount: number;
  initialDownPayment: number;
  initialRate: number;
  initialTerm: number;
  initialGraceYears?: number;
  initialPropertyValue: number;
  initialMonthlyIncome: number;
  onInputsChange?: (inputs: SizerInputs) => void;
  product?: LoanProduct | null;
}) {
  const { formatMoney, settings } = useStore();
  const [amount, setAmount] = useState(initialAmount);
  const [down, setDown] = useState(initialDownPayment);
  const [rate, setRate] = useState(initialRate);
  const [years, setYears] = useState(initialTerm);
  const [extra, setExtra] = useState(0);
  const [graceYears, setGraceYears] = useState(initialGraceYears);
  const [propertyValue, setPropertyValue] = useState(initialPropertyValue);
  const [monthlyIncome, setMonthlyIncome] = useState(initialMonthlyIncome);
  const [showYearly, setShowYearly] = useState(false);
  const [showAmort, setShowAmort] = useState(false);

  const maxLtv = product?.maxLtvPct ?? settings.maxLtvPct;
  const maxTerm = product?.maxTermYears ?? settings.maxTermYears;
  const maxGrace = product?.graceYears ?? 30;
  const maxAmount = product?.maxAmount;
  const minRate = product?.minRatePct ?? 0;
  const maxRate = product?.maxRatePct ?? 100;
  const equityTarget = product?.equityPct ?? 25;

  const setYearsClamped = (v: number) => setYears(Math.min(Math.max(1, v), maxTerm));
  const setGraceClamped = (v: number) =>
    setGraceYears(Math.min(Math.max(0, v), Math.min(maxGrace, Math.max(0, years - 1))));
  const setRateClamped = (v: number) => {
    if (!product) {
      setRate(v);
      return;
    }
    setRate(Math.min(Math.max(v, minRate), maxRate));
  };
  const setAmountClamped = (v: number) => {
    if (maxAmount != null) setAmount(Math.min(v, maxAmount));
    else setAmount(v);
  };

  const principal = financedPrincipal(amount, down);
  const schedule = useMemo(
    () => amortizationSchedule(principal, rate, years, extra, graceYears),
    [principal, rate, years, extra, graceYears],
  );
  const totals = useMemo(() => scheduleTotals(schedule), [schedule]);
  const yearly = useMemo(() => yearlySummary(schedule), [schedule]);
  const payment = amortisingPayment(principal, rate, years, graceYears) + extra;
  const gracePayment = graceInterestOnlyPayment(principal, rate);
  const ltvPct = ltv(principal, propertyValue);
  const affordPct = affordability(payment, monthlyIncome);
  const equityPct = amount > 0 ? Math.round((down / amount) * 1000) / 10 : 0;
  const warnings = validateSizerInput({
    amount,
    downPayment: down,
    rate,
    years,
    extra,
    graceYears,
    propertyValue,
    monthlyIncome,
  });
  const graceMonths = Math.min(
    Math.max(0, Math.round(graceYears * 12)),
    Math.max(0, Math.round(years * 12) - 1),
  );
  const ltvPass = ltvPct <= maxLtv;
  const affordPass = affordPct <= settings.maxAffordabilityPct;
  const equityPass = amount <= 0 || equityPct >= equityTarget;
  const ltvFill = Math.min(100, (ltvPct / Math.max(maxLtv, 1)) * 100);

  useEffect(() => {
    onInputsChange?.({
      principal,
      rate,
      years,
      extra,
      graceYears,
      monthlyPaymentAfterGrace: payment,
      gracePayment,
      totalInterest: totals.totalInterest,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [principal, rate, years, extra, graceYears, payment, gracePayment, totals.totalInterest]);

  function applyScenario(kind: "current" | "shorter" | "lowerRate") {
    if (kind === "shorter") setYearsClamped(Math.max(1, years - 5));
    if (kind === "lowerRate") setRateClamped(Math.max(minRate, rate - 2));
  }

  function matchEquity() {
    setDown(Math.round((amount * equityTarget) / 100));
  }

  function field(
    label: string,
    value: number,
    onChange: (v: number) => void,
    step = 1000,
    hint?: string,
  ) {
    return (
      <div className="min-w-0">
        <Label className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-faint">{label}</Label>
        <Input
          type="number"
          min={0}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value) || 0)}
          className="mt-1.5 h-10 font-semibold tabular-nums"
        />
        {hint ? <p className="mt-1 text-[11px] leading-snug text-zf-faint">{hint}</p> : null}
      </div>
    );
  }

  return (
    <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf" aria-label="Loan sizer">
      <div className="border-b border-zf-border bg-zf-raised/80 px-4 py-3 sm:px-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="text-[15px] font-semibold tracking-tight text-zf-ink">Structure &amp; quote</h3>
            <p className="mt-0.5 text-[12px] text-zf-muted">
              {product
                ? `${product.name} · ${product.minRatePct}–${product.maxRatePct}% · LTV max ${product.maxLtvPct}% · equity ${equityTarget}%`
                : "Pick a product option above to bind rate, LTV and equity rules."}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <Button type="button" size="sm" variant="secondary" onClick={() => applyScenario("shorter")}>
              −5y term
            </Button>
            <Button type="button" size="sm" variant="secondary" onClick={() => applyScenario("lowerRate")}>
              −2% rate
            </Button>
            <Button type="button" size="sm" variant="secondary" onClick={matchEquity}>
              Match {equityTarget}% equity
            </Button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(280px,0.9fr)]">
        <div className="space-y-4 border-b border-zf-border p-4 sm:p-5 lg:border-b-0 lg:border-r">
          {warnings.length > 0 && (
            <div className="rounded-zf bg-zf-warn-soft px-3 py-2.5 text-[13px] text-zf-warn-ink" role="alert">
              <p className="font-semibold">Fix these inputs</p>
              <ul className="mt-1 list-disc pl-4">
                {warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-zf-faint">Facility</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {field("Requested amount (ETB)", amount, setAmountClamped, 1000, maxAmount != null ? `Cap ${maxAmount.toLocaleString()}` : undefined)}
              {field("Down payment (ETB)", down, setDown, 1000, `Now ${equityPct}% · target ${equityTarget}%`)}
              {field("Annual rate (%)", rate, setRateClamped, 0.5, product ? `Band ${minRate}–${maxRate}` : undefined)}
              {field("Term (years)", years, setYearsClamped, 1, `Max ${maxTerm}`)}
              {field("Grace (years)", graceYears, setGraceClamped, 1, product ? `Product max ${maxGrace}` : "Interest-only months first")}
              {field("Extra monthly (ETB)", extra, setExtra, 100, "Optional prepayment")}
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.05em] text-zf-faint">Collateral &amp; capacity</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {field("Property / project value (ETB)", propertyValue, setPropertyValue, 1000, "Denominator for LTV")}
              {field("Monthly income (ETB)", monthlyIncome, setMonthlyIncome, 1000, "Affordability base")}
            </div>
          </div>
        </div>

        <aside className="bg-[linear-gradient(165deg,var(--zf-action-soft)_0%,var(--zf-surface)_42%)] p-4 sm:p-5 lg:sticky lg:top-24">
          <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zf-action-soft-ink">Live quote</p>
          <p className="mt-3 text-[11px] font-medium text-zf-muted">Amount financed</p>
          <p className="zf-num text-[28px] font-bold leading-none tracking-tight text-zf-ink">{formatMoney(principal)}</p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            {graceYears > 0 ? (
              <>
                <div className="rounded-zf border border-zf-border/80 bg-zf-surface/90 p-3">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-faint">During grace</p>
                  <p className="zf-num mt-1 text-[18px] font-bold text-zf-ink">{formatMoney(gracePayment)}</p>
                  <p className="mt-0.5 text-[11px] text-zf-muted">/mo interest-only</p>
                </div>
                <div className="rounded-zf border border-zf-action/25 bg-zf-surface p-3 shadow-zf">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-action-soft-ink">After grace</p>
                  <p className="zf-num mt-1 text-[18px] font-bold text-zf-ink">{formatMoney(payment)}</p>
                  <p className="mt-0.5 text-[11px] text-zf-muted">/mo amortising</p>
                </div>
              </>
            ) : (
              <div className="col-span-2 rounded-zf border border-zf-action/25 bg-zf-surface p-3 shadow-zf">
                <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-action-soft-ink">Monthly payment</p>
                <p className="zf-num mt-1 text-[22px] font-bold text-zf-ink">{formatMoney(payment)}</p>
              </div>
            )}
          </div>

          {graceYears > 0 && (
            <p className="mt-3 text-[12px] leading-snug text-zf-action-soft-ink">
              First {graceMonths} months at {formatMoney(gracePayment)}, then {formatMoney(payment)} for the remaining{" "}
              {Math.max(0, years - graceYears)} years.
            </p>
          )}

          <div className="mt-5 space-y-3">
            <div>
              <div className="flex items-center justify-between gap-2 text-[12px]">
                <span className="text-zf-muted">LTV</span>
                <span className={`font-semibold ${ltvPass ? "text-zf-ok-ink" : "text-zf-danger-ink"}`}>
                  {ltvPct.toFixed(1)}% / {maxLtv}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-zf-border">
                <div
                  className={`h-full rounded-full transition-all duration-200 ${ltvPass ? "bg-zf-action" : "bg-zf-danger"}`}
                  style={{ width: `${Math.min(100, ltvFill)}%` }}
                />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="text-zf-muted">Affordability</span>
              <span className={`font-semibold ${affordPass ? "text-zf-ok-ink" : "text-zf-danger-ink"}`}>
                {affordPct.toFixed(1)}% of income
              </span>
            </div>
            <div className="flex items-center justify-between gap-2 text-[12px]">
              <span className="text-zf-muted">Equity</span>
              <span className={`font-semibold ${equityPass ? "text-zf-ok-ink" : "text-zf-warn-ink"}`}>
                {equityPct}% {equityPass ? "· ok" : `· below ${equityTarget}%`}
              </span>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-zf-border/80 pt-4 text-[12px]">
            <div>
              <dt className="text-zf-faint">Total interest</dt>
              <dd className="zf-num font-semibold text-zf-ink">{formatMoney(totals.totalInterest)}</dd>
            </div>
            <div>
              <dt className="text-zf-faint">Total paid</dt>
              <dd className="zf-num font-semibold text-zf-ink">{formatMoney(totals.totalPaid)}</dd>
            </div>
            <div>
              <dt className="text-zf-faint">Payoff</dt>
              <dd className="zf-num font-semibold text-zf-ink">
                {totals.months} mo · {(totals.months / 12).toFixed(1)}y
              </dd>
            </div>
            <div>
              <dt className="text-zf-faint">Rate / term</dt>
              <dd className="zf-num font-semibold text-zf-ink">
                {rate}% · {years}y
              </dd>
            </div>
          </dl>
        </aside>
      </div>

      <div className="space-y-2 border-t border-zf-border px-4 py-3 sm:px-5">
        <button
          type="button"
          className="flex w-full items-center justify-between rounded-zf px-1 py-2 text-left text-[13px] font-semibold text-zf-ink hover:bg-zf-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
          aria-expanded={showYearly}
          onClick={() => setShowYearly((v) => !v)}
        >
          Yearly summary
          <span className="text-zf-faint" aria-hidden>
            {showYearly ? "−" : "+"}
          </span>
        </button>
        {showYearly && (
          <div className="zf-table-wrap pb-2">
            <table className="zf-table min-w-[480px]">
              <thead>
                <tr>
                  <th>Year</th>
                  <th className="text-right">Principal</th>
                  <th className="text-right">Interest</th>
                  <th className="text-right">Balance</th>
                </tr>
              </thead>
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
        )}

        <button
          type="button"
          className="flex w-full items-center justify-between rounded-zf px-1 py-2 text-left text-[13px] font-semibold text-zf-ink hover:bg-zf-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
          aria-expanded={showAmort}
          onClick={() => setShowAmort((v) => !v)}
        >
          Amortisation — first 12 months
          <span className="text-zf-faint" aria-hidden>
            {showAmort ? "−" : "+"}
          </span>
        </button>
        {showAmort && (
          <div className="zf-table-wrap max-h-64 overflow-y-auto pb-2">
            <table className="zf-table min-w-[520px]">
              <thead>
                <tr>
                  <th>Month</th>
                  <th className="text-right">Payment</th>
                  <th className="text-right">Principal</th>
                  <th className="text-right">Interest</th>
                  <th className="text-right">Balance</th>
                </tr>
              </thead>
              <tbody>
                {schedule.slice(0, 12).map((r) => (
                  <tr key={r.month}>
                    <td className="zf-num">
                      {r.month}
                      {r.month <= graceMonths ? " (grace)" : ""}
                    </td>
                    <td className="zf-num text-right">{formatMoney(r.payment)}</td>
                    <td className="zf-num text-right">{formatMoney(r.principal)}</td>
                    <td className="zf-num text-right">{formatMoney(r.interest)}</td>
                    <td className="zf-num text-right">{formatMoney(r.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
