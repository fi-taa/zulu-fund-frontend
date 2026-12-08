"use client";

import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import { sizeAllProducts, type ProductSizeOption } from "@/lib/product-size";
import type { LoanProduct } from "@/lib/types";
import Sizer, { type SizerInputs } from "@/components/Sizer";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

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

  useEffect(() => {
    setDealAmount(amount);
    setDealDown(down);
    setDealProperty(propertyValue);
    setDealIncome(monthlyIncome);
    if (!sandbox) setLocalProductId(productId ?? null);
  }, [amount, down, propertyValue, monthlyIncome, productId, sandbox]);

  const selectedId = sandbox ? localProductId : (productId ?? localProductId);
  const activeProducts = useMemo(() => products.filter((p) => p.active), [products]);

  const deal = {
    amount: dealAmount,
    down: dealDown,
    propertyValue: dealProperty,
    monthlyIncome: dealIncome,
    preferredTermYears: termYears,
    preferredRatePct: rate,
    preferredGraceYears: graceYears,
  };

  const options = useMemo(
    () => sizeAllProducts(deal, activeProducts, { maxAffordabilityPct: settings.maxAffordabilityPct }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [dealAmount, dealDown, dealProperty, dealIncome, termYears, rate, graceYears, activeProducts, settings.maxAffordabilityPct],
  );

  const selectedProduct: LoanProduct | null =
    activeProducts.find((p) => p.id === selectedId) ?? null;
  const selectedOption = options.find((o) => o.productId === selectedId) ?? null;
  const equityPct = dealAmount > 0 ? Math.round((dealDown / dealAmount) * 1000) / 10 : 0;

  const sizerSeed = selectedOption
    ? {
        amount: selectedOption.amount,
        down: selectedOption.down,
        rate: selectedOption.rate,
        term: selectedOption.termYears,
        grace: selectedOption.graceYears,
      }
    : { amount: dealAmount, down: dealDown, rate, term: termYears, grace: graceYears };

  async function selectOption(opt: ProductSizeOption) {
    setSelecting(opt.productId);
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
      setDealAmount(opt.amount);
      setDealDown(opt.down);
    } finally {
      setSelecting(null);
    }
  }

  function field(label: string, value: number, onChange: (v: number) => void, step = 1000, hint?: string) {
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
        {hint ? <p className="mt-1 text-[11px] text-zf-faint">{hint}</p> : null}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-zf-border pb-4">
        <div className="min-w-0">
          <h2 className="text-[20px] font-bold tracking-tight text-zf-ink">Size the facility</h2>
          <p className="mt-1 max-w-xl text-[13px] leading-relaxed text-zf-muted">
            Set the deal, compare product options, then lock one and refine.
            {sandbox ? " This sandbox does not write to a file." : " Selecting an option updates this application."}
          </p>
        </div>
        {selectedProduct ? (
          <p className="rounded-zf bg-zf-action-soft px-3 py-1.5 text-[12px] font-semibold text-zf-action-soft-ink">
            Working product · {selectedProduct.name}
          </p>
        ) : (
          <p className="rounded-zf bg-zf-raised px-3 py-1.5 text-[12px] font-medium text-zf-muted">
            No product selected yet
          </p>
        )}
      </header>

      <section
        aria-label="Deal inputs"
        className="rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-zf-ink">Deal</h3>
          <p className="text-[12px] text-zf-muted">
            Equity {equityPct}% of ask · Financed{" "}
            <span className="zf-num font-semibold text-zf-ink">
              {formatMoney(Math.max(0, dealAmount - dealDown))}
            </span>
          </p>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {field("Requested amount (ETB)", dealAmount, setDealAmount)}
          {field("Down payment / equity (ETB)", dealDown, setDealDown, 1000, "Borrower’s own contribution")}
          {field("Property / project value (ETB)", dealProperty, setDealProperty, 1000, "Used for LTV")}
          {field("Monthly income (ETB)", dealIncome, setDealIncome, 1000, "Affordability check")}
        </div>
      </section>

      <section aria-label="Loan options">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="text-[14px] font-semibold text-zf-ink">Product options</h3>
          <p className="text-[12px] text-zf-muted">{options.length} active product{options.length === 1 ? "" : "s"}</p>
        </div>

        {options.length === 0 ? (
          <p className="mt-3 rounded-zf border border-dashed border-zf-border-strong bg-zf-raised px-4 py-8 text-center text-[13px] text-zf-muted">
            No active loan products. Activate one under Loan products.
          </p>
        ) : (
          <ul className="mt-3 space-y-2" role="listbox" aria-label="Sized product options">
            {options.map((opt) => {
              const selected = opt.productId === selectedId;
              const failed = opt.checks.filter((c) => !c.pass);
              return (
                <li key={opt.productId}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    disabled={selecting === opt.productId}
                    onClick={() => void selectOption(opt)}
                    className={`group flex w-full flex-col gap-3 rounded-zf-lg border px-4 py-3.5 text-left transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring focus-visible:ring-offset-2 sm:flex-row sm:items-center sm:justify-between ${
                      selected
                        ? "border-zf-action bg-zf-action-soft/50 shadow-zf"
                        : "border-zf-border bg-zf-surface hover:border-zf-border-strong hover:bg-zf-raised"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 ${
                            selected ? "border-zf-action bg-zf-action" : "border-zf-border-strong bg-zf-surface"
                          }`}
                          aria-hidden
                        >
                          {selected ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : null}
                        </span>
                        <span className="text-[15px] font-semibold tracking-tight text-zf-ink">{opt.productName}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                            opt.allPass ? "bg-zf-ok-soft text-zf-ok-ink" : "bg-zf-warn-soft text-zf-warn-ink"
                          }`}
                        >
                          {opt.allPass ? "Fits rules" : "Needs review"}
                        </span>
                      </div>
                      <p className="mt-1 pl-6 text-[12px] text-zf-muted">
                        {opt.rate}% · {opt.termYears} years
                        {opt.graceYears > 0 ? ` · ${opt.graceYears}y grace` : " · no grace"}
                        {failed.length > 0 ? ` · Check: ${failed.map((f) => f.label).join(", ")}` : ""}
                      </p>
                    </div>
                    <div className="grid grid-cols-3 gap-4 pl-6 sm:pl-0 sm:text-right">
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-faint">Financed</p>
                        <p className="zf-num text-[14px] font-bold text-zf-ink">{formatMoney(opt.principal)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-faint">
                          {opt.graceYears > 0 ? "After grace" : "Monthly"}
                        </p>
                        <p className="zf-num text-[14px] font-bold text-zf-ink">{formatMoney(opt.paymentAfterGrace)}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-faint">LTV</p>
                        <p className="zf-num text-[14px] font-bold text-zf-ink">{opt.ltvPct.toFixed(1)}%</p>
                      </div>
                    </div>
                    <span className="sr-only">
                      {selected ? "Selected" : selecting === opt.productId ? "Selecting" : "Select this option"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <Sizer
        key={`${selectedId ?? "none"}-${sizerSeed.rate}-${sizerSeed.term}-${sizerSeed.grace}-${sizerSeed.down}-${dealProperty}-${dealIncome}`}
        initialAmount={sizerSeed.amount}
        initialDownPayment={sizerSeed.down}
        initialRate={sizerSeed.rate}
        initialTerm={sizerSeed.term}
        initialGraceYears={sizerSeed.grace}
        initialPropertyValue={dealProperty}
        initialMonthlyIncome={dealIncome}
        product={selectedProduct}
        onInputsChange={onInputsChange}
      />

      {!sandbox && onSelectOption && selectedOption && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-zf border border-zf-border bg-zf-raised px-4 py-3">
          <p className="text-[12px] text-zf-muted">
            Deal property or income changed above? Re-select the product to save those fields with the option.
          </p>
          <Button
            size="sm"
            variant="secondary"
            disabled={!!selecting}
            onClick={() => void selectOption(selectedOption)}
          >
            Save deal fields on file
          </Button>
        </div>
      )}
    </div>
  );
}
