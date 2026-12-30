// Demo cache versioning (Cycle 4).
//
// Browsers that loaded the app before Cycle 4 hold a localStorage cache
// under `zulu-fund-demo-v1` whose loan principals (and therefore monthly
// payments and payment-row amounts) were computed on the GROSS requested
// amount. Cycle 4 books the FINANCED amount (requested minus down
// payment) everywhere, so that cache is stale: reusing it would show the
// old gross principals next to the new financed seed data.
//
// Choice: MIGRATE, not wipe. The v1 cache holds the user's own demo work
// — decisions, follow-up notes, document ticks, edited applications —
// and that is all preserved verbatim. Only the derived loan figures are
// recomputed: for each cached loan whose application is in the cache, the
// principal is re-derived as financedPrincipal(requested, downPayment)
// and the monthly payment and payment-row amounts are rebuilt from it.
// Payment statuses, paid dates, notes, watchlists and watch reasons are
// untouched, so a Paid stays Paid and a Missed stays Missed — only the
// ETB amounts change. A loan with no application in the cache (e.g. the
// prior loan LN-2004) is kept exactly as cached. A loan that already
// carries the financed principal (e.g. one booked locally after the
// Cycle 4 rule) is left untouched.
//
// The migrated data is written under `zulu-fund-demo-v2` and the v1 key
// is deleted, so the migration runs once. A cache that is not a v1-shaped
// object at all is ignored (null) and the caller falls back to the seed.
import {
  amortisingPayment,
  financedPrincipal,
  graceInterestOnlyPayment,
} from "./loan-math";
import type { Appraisal, Application, Loan } from "./types";

/** Current demo cache key. Previous key (Cycle 3 and earlier). */
export const DEMO_CACHE_KEY = "zulu-fund-demo-v2";
export const DEMO_CACHE_KEY_V1 = "zulu-fund-demo-v1";

export interface DemoCacheData {
  applications: Application[];
  appraisals: Appraisal[];
  loans: Loan[];
}

/** Minimal storage surface, so the migration is testable without a browser. */
export interface DemoCacheStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}

/**
 * Migrate a parsed v1 cache value to v2 shape. Returns null when the
 * value is not a v1 cache at all (wrong shape, not an object), so the
 * caller falls back to the seed data instead of crashing on stale JSON.
 */
export function migrateDemoCacheV1ToV2(cached: unknown): DemoCacheData | null {
  if (!isRecord(cached)) return null;
  if (!Array.isArray(cached.applications) || !Array.isArray(cached.loans)) return null;
  const applications = cached.applications as Application[];
  const appraisals = Array.isArray(cached.appraisals)
    ? (cached.appraisals as Appraisal[])
    : [];
  const loans = (cached.loans as Loan[]).map((loan) =>
    migrateCachedLoan(loan, applications),
  );
  return { applications, appraisals, loans };
}

/**
 * Re-derive one cached loan's figures from its application. Applications,
 * appraisals and everything else about the loan pass through untouched.
 */
function migrateCachedLoan(loan: Loan, applications: Application[]): Loan {
  const app = applications.find((a) => a.id === loan.applicationId);
  if (!app) return loan; // no source application: historical loan, keep as-is
  const financed = financedPrincipal(app.requestedAmount, app.downPayment);
  if (loan.principal === financed) return loan; // already on the new rule
  const monthlyPayment = Math.round(
    amortisingPayment(financed, loan.annualRatePct, loan.termYears, loan.graceYears ?? 0),
  );
  const interestOnlyAmount = Math.round(
    graceInterestOnlyPayment(financed, loan.annualRatePct),
  );
  // A row is in grace when the backend flagged it, or by position — the
  // same rule LoanTable uses, because the backend seed does not set the
  // flag on every row.
  const graceMonths = Math.min(
    Math.max(0, Math.round((loan.graceYears ?? 0) * 12)),
    // Capped at term − 1 month like the backend and the schedule itself.
    Math.max(0, Math.round(loan.termYears * 12) - 1),
  );
  const payments = loan.payments.map((p, i) => ({
    ...p,
    amount:
      p.interestOnly === true || i < graceMonths
        ? interestOnlyAmount
        : monthlyPayment,
  }));
  // The tranche wording embeds the old principal total ("of ETB …") —
  // rewrite just that total so the string agrees with the new principal.
  const disbursementStage = loan.disbursementStage?.replace(
    /of ETB [\d,]+/,
    `of ETB ${financed.toLocaleString("en-US")}`,
  );
  return {
    ...loan,
    principal: financed,
    monthlyPayment,
    payments,
    ...(disbursementStage !== undefined ? { disbursementStage } : {}),
  };
}

// The browser cache may survive an account change. Never persist officer analysis.
function publicCache(data: DemoCacheData): DemoCacheData {
  return { ...data, applications: data.applications.map(app => ({
    ...app, documents: (app.documents ?? []).map(({ aiReason: _reason, ...doc }) => ({
      ...doc, stage: doc.stage === "ai_failed" ? "replacement_required" as const :
        doc.stage === "pending_review" ? "submitted" as const : doc.stage,
    })),
  })) };
}

/**
 * Read the demo cache: v2 first; if there is no v2 entry, migrate a v1
 * entry in place (write v2, delete v1) and return the migrated data.
 * Returns null when neither key holds a usable cache.
 */
export function loadDemoCache(storage: DemoCacheStorage): DemoCacheData | null {
  try {
    const v2 = storage.getItem(DEMO_CACHE_KEY);
    if (v2) {
      const parsed: unknown = JSON.parse(v2);
      if (isRecord(parsed) && Array.isArray(parsed.applications)) {
        const clean = publicCache(parsed as unknown as DemoCacheData);
        if (JSON.stringify(clean) !== v2) storage.setItem(DEMO_CACHE_KEY, JSON.stringify(clean));
        return clean;
      }
    }
    const v1 = storage.getItem(DEMO_CACHE_KEY_V1);
    if (v1) {
      let migrated: DemoCacheData | null = null;
      try {
        migrated = migrateDemoCacheV1ToV2(JSON.parse(v1));
      } catch { /* corrupt JSON: unusable, drop it below */ }
      if (migrated) {
        try {
          storage.setItem(DEMO_CACHE_KEY, JSON.stringify(publicCache(migrated)));
        } catch { /* best-effort */ }
        try {
          storage.removeItem(DEMO_CACHE_KEY_V1);
        } catch { /* best-effort */ }
        return publicCache(migrated);
      }
      // Unusable v1 value: drop it so it can never be read again.
      try {
        storage.removeItem(DEMO_CACHE_KEY_V1);
      } catch { /* best-effort */ }
    }
  } catch { /* corrupt JSON: fall back to the seed */ }
  return null;
}

/** Write the demo cache under the current (v2) key. Best-effort. */
export function saveDemoCache(
  storage: DemoCacheStorage,
  data: DemoCacheData,
): void {
  try {
    storage.setItem(DEMO_CACHE_KEY, JSON.stringify(publicCache(data)));
    storage.removeItem(DEMO_CACHE_KEY_V1);
  } catch { /* demo cache is best-effort */ }
}
