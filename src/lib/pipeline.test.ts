import { applicationStages } from "./pipeline";
import { freshestComparableAgeDays, hasStaleComparable, isStaleComparable } from "./rules";
import type { Application, Appraisal, Loan } from "./types";

const baseApp = {
  id: "ZT-1001",
  applicantName: "Abebe",
  phone: "",
  email: "",
  monthlyIncome: 20000,
  requestedAmount: 1200000,
  downPayment: 300000,
  propertyValue: 1500000,
  propertyType: "Mill",
  location: "Bole",
  termYears: 15,
  annualRatePct: 12,
  status: "Ready to decide",
  createdAt: "2026-12-01",
  documents: [
    { id: "d1", label: "ID", required: true, complete: true },
    { id: "d2", label: "Licence", required: true, complete: true },
  ],
  notes: [],
} as Application;

const appraisalDone = {
  id: "APR-01",
  applicationId: "ZT-1001",
  propertyType: "Mill",
  location: "Bole",
  sizeSqm: 100,
  condition: "Good",
  comparables: [{ id: "c1", address: "A", saleDate: "2026-10-01", price: 1, distanceKm: 1 }],
  estimatedValue: 1500000,
  basis: "comps",
  valuationDate: "2026-12-01",
  confidence: "High",
  status: "Done",
} as Appraisal;

test("applicationStages marks Ready current when docs+appraisal done and undecided", () => {
  const stages = applicationStages(baseApp, appraisalDone, []);
  expect(stages.find((s) => s.id === "docs")?.done).toBe(true);
  expect(stages.find((s) => s.id === "appraisal")?.done).toBe(true);
  expect(stages.find((s) => s.id === "decision")?.done).toBe(false);
  expect(stages.find((s) => s.current)?.id).toBe("decision");
});

test("freshestComparableAgeDays and stale flag", () => {
  expect(freshestComparableAgeDays(["2026-11-01"], "2026-12-01")).toBe(30);
  expect(isStaleComparable("2025-01-01", "2026-12-01")).toBe(true);
  expect(hasStaleComparable(["2026-11-01", "2025-01-01"], "2026-12-01")).toBe(true);
});

test("booked stage lights when loan starts on/after application", () => {
  const decided = {
    ...baseApp,
    status: "Decided",
    decision: { outcome: "Approved", note: "ok", decidedAt: "2026-12-02", decidedBy: "Officer" },
  } as Application;
  const loan = {
    id: "LN-2005",
    applicationId: "ZT-1001",
    borrowerName: "Abebe",
    principal: 900000,
    annualRatePct: 12,
    termYears: 15,
    monthlyPayment: 11083,
    startDate: "2026-12-03",
    watchlist: "Green",
    watchReasons: [],
    payments: [],
    notes: [],
  } as Loan;
  const stages = applicationStages(decided, appraisalDone, [loan]);
  expect(stages.find((s) => s.id === "booked")?.done).toBe(true);
  expect(stages.every((s) => s.done)).toBe(true);
});
