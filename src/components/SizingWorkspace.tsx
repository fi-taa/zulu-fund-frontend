"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useStore } from "@/lib/store";
import {
  affordability,
  amortizationSchedule,
  amortisingPayment,
  financedPrincipal,
  graceInterestOnlyPayment,
  ltv,
  scheduleTotals,
} from "@/lib/loan-math";
import {
  rankProductOptions,
  sizeAllProducts,
  type ProductSizeOption,
} from "@/lib/product-size";
import { validateSizerInput } from "@/lib/validation";
import { AmountInput } from "@/components/ui/amount-input";
import { Label } from "@/components/ui/label";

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

export interface SizingSelectPayload {
  productId: string;
  requestedAmount: number;
  downPayment: number;
  annualRatePct: number;
  termYears: number;
  graceYears: number;
  propertyValue?: number;
  monthlyIncome?: number;
}

const fieldInput = "h-8 px-2 py-1 text-[13px] shadow-none";

function shortProductName(name: string): string {
  const cut = name.split(/[/(]/)[0]?.trim() ?? name;
  return cut.length > 22 ? `${cut.slice(0, 20)}…` : cut;
}

function Meter({
  label,
  valueLabel,
  fillPct,
  ok,
}: {
  label: string;
  valueLabel: string;
  fillPct: number;
  ok: boolean;
}) {
  const width = Math.min(100, Math.max(0, fillPct));
  return (
    <div className="space-y-1">
      <div className="flex items-baseline justify-between gap-2 text-[12px]">
        <span className="text-zf-muted">{label}</span>
        <span className={`zf-num font-semibold ${ok ? "text-zf-ok-ink" : "text-zf-danger-ink"}`}>
          {valueLabel}
        </span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-zf-raised" aria-hidden>
        <div
          className={`h-full rounded-full transition-[width] duration-200 ${ok ? "bg-zf-ok" : "bg-zf-danger"}`}
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

/** Dense Malama-craft sizer: options strip → deal/structure → quote. */
export default function SizingWorkspace({
  amount,
  down,
  propertyValue,
  monthlyIncome,
  rate,
  termYears,
  graceYears,
  productId,
  onSelectOption,
  onInputsChange,
  sandbox = false,
}: {
  amount: number;
  down: number;
  propertyValue: number;
  monthlyIncome: number;
  rate: number;
  termYears: number;
  graceYears: number;
  productId?: string | null;
  onSelectOption?: (payload: SizingSelectPayload) => void | Promise<void>;
  onInputsChange?: (inputs: SizerInputs) => void;
  sandbox?: boolean;
}) {
  const { products, formatMoney, settings } = useStore();
  const [selecting, setSelecting] = useState<string | null>(null);
  const [localProductId, setLocalProductId] = useState<string | null>(productId ?? null);
  const [dealAmount, setDealAmount] = useState(amount);
  const [dealDown, setDealDown] = useState(down);
  const [dealProperty, setDealProperty] = useState(propertyValue);
  const [dealIncome, setDealIncome] = useState(monthlyIncome);
  const [structRate, setStructRate] = useState(rate);
  const [structYears, setStructYears] = useState(termYears);
  const [structGrace, setStructGrace] = useState(graceYears);
  const [extra, setExtra] = useState(0);
  const [showSchedule, setShowSchedule] = useState(false);

  useEffect(() => {
    setDealAmount(amount);
    setDealDown(down);
    setDealProperty(propertyValue);
    setDealIncome(monthlyIncome);
    setStructRate(rate);
    setStructYears(termYears);
    setStructGrace(graceYears);
    if (!sandbox) setLocalProductId(productId ?? null);
  }, [amount, down, propertyValue, monthlyIncome, rate, termYears, graceYears, productId, sandbox]);

  const selectedId = sandbox ? localProductId : (productId ?? localProductId);
  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);
  const selectedProduct = activeProducts.find((p) => p.id === selectedId) ?? null;

  // Options use product defaults only — structure tweaks stay on the selected quote.
  const options = useMemo(
    () =>
      rankProductOptions(
        sizeAllProducts(
          {
            amount: dealAmount,
            down: dealDown,
            propertyValue: dealProperty,
            monthlyIncome: dealIncome,
          },
          activeProducts,
          { maxAffordabilityPct: settings.maxAffordabilityPct },
        ),
      ),
    [dealAmount, dealDown, dealProperty, dealIncome, activeProducts, settings.maxAffordabilityPct],
  );
  const recommendedId = options.find((o) => o.allPass)?.productId ?? options[0]?.productId ?? null;

  const maxLtv = selectedProduct?.maxLtvPct ?? settings.maxLtvPct;
  const maxTerm = selectedProduct?.maxTermYears ?? settings.maxTermYears;
  const maxGrace = selectedProduct?.graceYears ?? 30;
  const minRate = selectedProduct?.minRatePct ?? 0;
  const maxRate = selectedProduct?.maxRatePct ?? 100;
  const equityTarget = selectedProduct?.equityPct ?? 25;
  const maxAmount = selectedProduct?.maxAmount;

  const principal = financedPrincipal(dealAmount, dealDown);
  const payment = amortisingPayment(principal, structRate, structYears, structGrace) + extra;
  const gracePayment = graceInterestOnlyPayment(principal, structRate);
  const ltvPct = ltv(principal, dealProperty);
  const affordPct = affordability(payment, dealIncome);
  const equityPct = dealAmount > 0 ? Math.round((dealDown / dealAmount) * 1000) / 10 : 0;
  const graceMonths = Math.min(
    Math.max(0, Math.round(structGrace * 12)),
    Math.max(0, Math.round(structYears * 12) - 1),
  );
  const schedule = useMemo(
    () => amortizationSchedule(principal, structRate, structYears, extra, structGrace),
    [principal, structRate, structYears, extra, structGrace],
  );
  const totals = useMemo(() => scheduleTotals(schedule), [schedule]);
  const warnings = validateSizerInput({
    amount: dealAmount,
    downPayment: dealDown,
    rate: structRate,
    years: structYears,
    extra,
    graceYears: structGrace,
    propertyValue: dealProperty,
    monthlyIncome: dealIncome,
  });
  const ltvPass = ltvPct <= maxLtv;
  const affordPass = affordPct <= settings.maxAffordabilityPct;

  useEffect(() => {
    onInputsChange?.({
      principal,
      rate: structRate,
      years: structYears,
      extra,
      graceYears: structGrace,
      monthlyPaymentAfterGrace: payment,
      gracePayment,
      totalInterest: totals.totalInterest,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [principal, structRate, structYears, extra, structGrace, payment, gracePayment, totals.totalInterest]);

  async function selectOption(opt: ProductSizeOption) {
    setSelecting(opt.productId);
    setDealAmount(opt.amount);
    setDealDown(opt.down);
    setStructRate(opt.rate);
    setStructYears(opt.termYears);
    setStructGrace(opt.graceYears);
    const payload: SizingSelectPayload = {
      productId: opt.productId,
      requestedAmount: opt.amount,
      downPayment: opt.down,
      annualRatePct: opt.rate,
      termYears: opt.termYears,
      graceYears: opt.graceYears,
      propertyValue: dealProperty,
      monthlyIncome: dealIncome,
    };
    try {
      if (sandbox || !onSelectOption) setLocalProductId(opt.productId);
      await onSelectOption?.(payload);
      if (!onSelectOption) setLocalProductId(opt.productId);
    } finally {
      setSelecting(null);
    }
  }

  function clampRate(v: number) {
    if (!selectedProduct) {
      setStructRate(v);
      return;
    }
    setStructRate(Math.min(Math.max(v, minRate), maxRate));
  }

  function field(label: string, control: ReactNode, hint?: string) {
    return (
      <div className="min-w-0">
        <Label className="text-[11px] font-medium leading-none text-zf-muted">{label}</Label>
        <div className="mt-1">{control}</div>
        {hint ? <p className="mt-0.5 text-[10px] leading-tight text-zf-faint">{hint}</p> : null}
      </div>
    );
  }

  return (
    <div className="grid gap-2 lg:grid-cols-[minmax(0,1fr)_minmax(220px,260px)]">
      <div className="min-w-0 space-y-2">
        <section
          aria-label="Product options"
          className="rounded-zf border border-zf-border bg-zf-surface px-2 py-2"
        >
          <div className="mb-1 flex items-baseline justify-between gap-2 px-1">
            <h2 className="text-[13px] font-semibold text-zf-ink">Options</h2>
            {sandbox ? <p className="text-[11px] text-zf-muted">Sandbox</p> : null}
          </div>
          {options.length === 0 ? (
            <p className="px-1 text-[12px] text-zf-muted">No active loan products.</p>
          ) : (
            <div
              role="listbox"
              aria-label="Loan product options"
              className="flex flex-wrap gap-1"
            >
              {options.map((opt) => {
                const selected = opt.productId === selectedId;
                const recommended = opt.productId === recommendedId;
                const shortName = shortProductName(opt.productName);
                return (
                  <div key={opt.productId} className="group relative">
                    <button
                      type="button"
                      role="option"
                      aria-selected={selected}
                      aria-describedby={`opt-tip-${opt.productId}`}
                      disabled={selecting === opt.productId}
                      onClick={() => void selectOption(opt)}
                      className={`inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring ${
                        selected
                          ? "border-zf-action bg-zf-action-soft text-zf-ink"
                          : "border-zf-border bg-zf-surface text-zf-ink hover:bg-zf-raised"
                      }`}
                    >
                      {recommended ? (
                        <span className="rounded bg-zf-ok-soft px-1 py-px text-[9px] font-bold uppercase tracking-wide text-zf-ok-ink">
                          Best
                        </span>
                      ) : null}
                      <span className="truncate text-[12px] font-semibold">{shortName}</span>
                      <span
                        className={`text-[10px] font-semibold ${
                          opt.allPass ? "text-zf-ok-ink" : "text-zf-warn-ink"
                        }`}
                      >
                        {opt.allPass ? "Fits" : "Review"}
                      </span>
                    </button>
                    <div
                      id={`opt-tip-${opt.productId}`}
                      role="tooltip"
                      className="pointer-events-none absolute left-0 top-[calc(100%+6px)] z-30 w-[260px] rounded-zf border border-zf-border bg-zf-surface p-2.5 opacity-0 shadow-[0_8px_24px_rgba(0,0,0,0.12)] transition-opacity duration-150 group-hover:opacity-100 group-focus-within:opacity-100"
                    >
                      <p className="text-[12px] font-semibold text-zf-ink">{opt.productName}</p>
                      <p className="zf-num mt-1 text-[13px] font-bold text-zf-ink">
                        {formatMoney(opt.paymentAfterGrace)}
                        <span className="text-[11px] font-medium text-zf-muted">/mo after grace</span>
                      </p>
                      <p className="mt-0.5 text-[11px] text-zf-muted">
                        {opt.rate}% · {opt.termYears}y
                        {opt.graceYears > 0 ? ` · ${opt.graceYears}y grace` : " · no grace"}
                        {" · "}financed {formatMoney(opt.principal)}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zf-muted">
                        LTV {opt.ltvPct.toFixed(1)}% · afford {opt.affordPct.toFixed(1)}%
                        {opt.graceYears > 0
                          ? ` · grace ${formatMoney(opt.gracePayment)}/mo`
                          : ""}
                      </p>
                      <ul className="mt-1.5 space-y-0.5 border-t border-zf-border pt-1.5">
                        {opt.checks.map((c) => (
                          <li
                            key={c.id}
                            className="flex items-start justify-between gap-2 text-[10px] leading-tight"
                          >
                            <span className={c.pass ? "text-zf-ok-ink" : "text-zf-warn-ink"}>
                              {c.pass ? "✓" : "!"} {c.label}
                            </span>
                            <span className="zf-num shrink-0 text-zf-muted">{c.detail}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-zf border border-zf-border bg-zf-surface p-2.5">
          <div className="grid gap-x-2 gap-y-2 sm:grid-cols-2 lg:grid-cols-4">
            {field(
              "Requested (ETB)",
              <AmountInput
                value={dealAmount}
                onValueChange={(v) => setDealAmount(maxAmount != null ? Math.min(v, maxAmount) : v)}
                className={fieldInput}
              />,
            )}
            {field(
              "Down / equity (ETB)",
              <AmountInput value={dealDown} onValueChange={setDealDown} className={fieldInput} />,
              `${equityPct}% ask${selectedProduct ? ` · need ${equityTarget}%` : ""}`,
            )}
            {field(
              "Property value (ETB)",
              <AmountInput value={dealProperty} onValueChange={setDealProperty} className={fieldInput} />,
            )}
            {field(
              "Monthly income (ETB)",
              <AmountInput value={dealIncome} onValueChange={setDealIncome} className={fieldInput} />,
            )}
            {field(
              "Rate (%)",
              <AmountInput
                value={structRate}
                decimals={1}
                onValueChange={clampRate}
                className={fieldInput}
              />,
              selectedProduct ? `${minRate}–${maxRate}%` : undefined,
            )}
            {field(
              "Term (years)",
              <AmountInput
                value={structYears}
                onValueChange={(v) => setStructYears(Math.min(Math.max(1, Math.round(v)), maxTerm))}
                className={fieldInput}
              />,
              `max ${maxTerm}y`,
            )}
            {field(
              "Grace (years)",
              <AmountInput
                value={structGrace}
                onValueChange={(v) =>
                  setStructGrace(
                    Math.min(Math.max(0, Math.round(v)), Math.min(maxGrace, Math.max(0, structYears - 1))),
                  )
                }
                className={fieldInput}
              />,
            )}
            {field(
              "Extra / mo (ETB)",
              <AmountInput value={extra} onValueChange={setExtra} className={fieldInput} />,
            )}
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-zf-border pt-2 text-[11px]">
            {selectedProduct ? (
              <button
                type="button"
                className="font-semibold text-zf-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
                onClick={() => setDealDown(Math.round((dealAmount * equityTarget) / 100))}
              >
                Set {equityTarget}% equity
              </button>
            ) : (
              <span className="text-zf-faint">Pick an option for product caps</span>
            )}
            <button
              type="button"
              className="font-semibold text-zf-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
              onClick={() => setStructYears(Math.min(Math.max(1, structYears - 5), maxTerm))}
            >
              −5y term
            </button>
            <button
              type="button"
              className="font-semibold text-zf-ink hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
              onClick={() => clampRate(Math.max(minRate, structRate - 2))}
            >
              −2% rate
            </button>
            {warnings.length > 0 ? (
              <span className="text-zf-warn-ink">{warnings[0]}</span>
            ) : null}
          </div>
        </section>
      </div>

      <aside className="h-fit rounded-zf border border-zf-border bg-zf-surface p-2.5 lg:sticky lg:top-20">
        <div className="flex items-baseline justify-between gap-2">
          <p className="text-[11px] font-medium text-zf-muted">Quote</p>
          <p className="text-[10px] text-zf-faint">
            {structRate}% · {structYears}y
            {structGrace > 0 ? ` · ${structGrace}y g` : ""}
          </p>
        </div>
        <p className="zf-num mt-1 text-[22px] font-bold leading-none tracking-tight text-zf-ink">
          {formatMoney(principal)}
        </p>
        <p className="mt-0.5 text-[11px] text-zf-faint">financed</p>

        <div className="mt-2 space-y-1.5 border-t border-zf-border pt-2">
          {structGrace > 0 ? (
            <>
              <div className="flex justify-between gap-2 text-[12px]">
                <span className="text-zf-muted">Grace ({graceMonths} mo)</span>
                <span className="zf-num font-semibold">{formatMoney(gracePayment)}/mo</span>
              </div>
              <div className="flex justify-between gap-2 text-[12px]">
                <span className="text-zf-muted">After grace</span>
                <span className="zf-num font-bold text-zf-ink">{formatMoney(payment)}/mo</span>
              </div>
            </>
          ) : (
            <div className="flex justify-between gap-2 text-[12px]">
              <span className="text-zf-muted">Monthly</span>
              <span className="zf-num font-bold text-zf-ink">{formatMoney(payment)}</span>
            </div>
          )}
          <Meter
            label="LTV"
            valueLabel={`${ltvPct.toFixed(1)}% / ${maxLtv}%`}
            fillPct={(ltvPct / Math.max(maxLtv, 1)) * 100}
            ok={ltvPass}
          />
          <Meter
            label="Affordability"
            valueLabel={`${affordPct.toFixed(1)}% / ${settings.maxAffordabilityPct}%`}
            fillPct={(affordPct / Math.max(settings.maxAffordabilityPct, 1)) * 100}
            ok={affordPass}
          />
          <div className="flex justify-between gap-2 text-[12px]">
            <span className="text-zf-muted">Interest</span>
            <span className="zf-num font-semibold">{formatMoney(totals.totalInterest)}</span>
          </div>
          <div className="flex justify-between gap-2 text-[12px]">
            <span className="text-zf-muted">Payoff</span>
            <span className="zf-num font-semibold">{totals.months} mo</span>
          </div>
        </div>

        <button
          type="button"
          className="mt-2 w-full rounded-zf border border-zf-border px-2 py-1.5 text-[11px] font-semibold text-zf-ink hover:bg-zf-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
          aria-expanded={showSchedule}
          onClick={() => setShowSchedule((v) => !v)}
        >
          {showSchedule ? "Hide" : "Show"} first 12 months
        </button>
        {showSchedule && (
          <div className="zf-table-wrap mt-1.5 max-h-40 overflow-auto">
            <table className="zf-table min-w-[200px] text-[10px]">
              <thead>
                <tr>
                  <th>Mo</th>
                  <th className="text-right">Pay</th>
                  <th className="text-right">Bal</th>
                </tr>
              </thead>
              <tbody>
                {schedule.slice(0, 12).map((r) => (
                  <tr key={r.month}>
                    <td>
                      {r.month}
                      {r.month <= graceMonths ? "*" : ""}
                    </td>
                    <td className="zf-num text-right">{formatMoney(r.payment)}</td>
                    <td className="zf-num text-right">{formatMoney(r.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </aside>
    </div>
  );
}
