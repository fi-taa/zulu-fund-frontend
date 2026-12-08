import {
  affordability,
  amortisingPayment,
  financedPrincipal,
  graceInterestOnlyPayment,
  ltv,
} from "./loan-math";
import type { LoanProduct } from "./types";

export interface DealInputs {
  amount: number;
  down: number;
  propertyValue: number;
  monthlyIncome: number;
  /** Preferred term when already on the file; clamped to product max. */
  preferredTermYears?: number;
  /** Preferred rate when already in band; otherwise product midpoint. */
  preferredRatePct?: number;
  preferredGraceYears?: number;
}

export interface ProductCheck {
  id: string;
  label: string;
  pass: boolean;
  detail: string;
}

export interface ProductSizeOption {
  productId: string;
  productName: string;
  rate: number;
  termYears: number;
  graceYears: number;
  amount: number;
  down: number;
  principal: number;
  paymentAfterGrace: number;
  gracePayment: number;
  ltvPct: number;
  affordPct: number;
  checks: ProductCheck[];
  allPass: boolean;
}

export interface FundCaps {
  maxAffordabilityPct: number;
}

/** Midpoint of the product rate band, rounded to 0.1. */
export function productMidRate(product: LoanProduct): number {
  return Math.round(((product.minRatePct + product.maxRatePct) / 2) * 10) / 10;
}

function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

/**
 * Size one deal against one loan product: apply product defaults/caps,
 * compute payment/LTV, and return pass/fail checks for the option card.
 */
export function sizeDealAgainstProduct(
  deal: DealInputs,
  product: LoanProduct,
  fund?: FundCaps,
): ProductSizeOption {
  const equityPct = product.equityPct ?? 25;
  const maxGrace = product.graceYears ?? 0;
  const amount = Math.min(deal.amount, product.maxAmount);
  const equityFloor = Math.round((amount * equityPct) / 100);
  let down = deal.down;
  if (down < equityFloor) down = equityFloor;
  if (down > amount) down = amount;

  // Product-native defaults when the file has no preferred structure —
  // so Options diverge (Project ≠ Working Capital) instead of all cloning the file term.
  const termYears = clamp(
    deal.preferredTermYears ?? Math.min(15, product.maxTermYears),
    1,
    product.maxTermYears,
  );
  const rate =
    deal.preferredRatePct != null &&
    deal.preferredRatePct >= product.minRatePct &&
    deal.preferredRatePct <= product.maxRatePct
      ? deal.preferredRatePct
      : productMidRate(product);
  const graceYears = clamp(
    deal.preferredGraceYears ?? maxGrace,
    0,
    Math.min(maxGrace, Math.max(0, termYears - 1)),
  );

  const principal = financedPrincipal(amount, down);
  const paymentAfterGrace = amortisingPayment(principal, rate, termYears, graceYears);
  const gracePayment = graceInterestOnlyPayment(principal, rate);
  const ltvPct = ltv(principal, deal.propertyValue);
  const affordPct = affordability(paymentAfterGrace, deal.monthlyIncome);
  const maxAfford = fund?.maxAffordabilityPct ?? 50;

  const checks: ProductCheck[] = [
    {
      id: "amount",
      label: "Amount",
      pass: deal.amount <= product.maxAmount,
      detail: deal.amount <= product.maxAmount
        ? `Within ${product.maxAmount.toLocaleString()} max`
        : `Ask exceeds ${product.maxAmount.toLocaleString()} max`,
    },
    {
      id: "ltv",
      label: "LTV",
      pass: ltvPct <= product.maxLtvPct,
      detail: `${ltvPct.toFixed(1)}% / max ${product.maxLtvPct}%`,
    },
    {
      id: "equity",
      label: "Equity",
      pass: amount <= 0 ? true : down >= equityFloor,
      detail: `${amount > 0 ? Math.round((down / amount) * 100) : 0}% down · product ${equityPct}%`,
    },
    {
      id: "term",
      label: "Term",
      pass: termYears <= product.maxTermYears,
      detail: `${termYears}y / max ${product.maxTermYears}y`,
    },
    {
      id: "income",
      label: "Income",
      pass: deal.monthlyIncome >= product.minMonthlyIncome,
      detail: `Min ${product.minMonthlyIncome.toLocaleString()}/mo`,
    },
    {
      id: "afford",
      label: "Affordability",
      pass: affordPct <= maxAfford,
      detail: `${affordPct.toFixed(1)}% of income / max ${maxAfford}%`,
    },
  ];

  return {
    productId: product.id,
    productName: product.name,
    rate,
    termYears,
    graceYears,
    amount,
    down,
    principal,
    paymentAfterGrace,
    gracePayment,
    ltvPct,
    affordPct,
    checks,
    allPass: checks.every((c) => c.pass),
  };
}

export function sizeAllProducts(
  deal: DealInputs,
  products: LoanProduct[],
  fund?: FundCaps,
): ProductSizeOption[] {
  return products
    .filter((p) => p.active)
    .map((p) => sizeDealAgainstProduct(deal, p, fund));
}

/** Fits first, then lowest payment — first item is the suggested pick. */
export function rankProductOptions(options: ProductSizeOption[]): ProductSizeOption[] {
  return [...options].sort((a, b) => {
    if (a.allPass !== b.allPass) return a.allPass ? -1 : 1;
    return a.paymentAfterGrace - b.paymentAfterGrace;
  });
}
