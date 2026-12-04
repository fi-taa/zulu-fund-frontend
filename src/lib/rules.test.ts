import {
  daysBetween,
  deriveWatchlist,
  isStaleComparable,
  loanBookedFromApplication,
  localRiskScore,
  priorLoansForApplication,
  rederiveWatchlist,
  STALE_COMPARABLE_DAYS,
} from "./rules";
import type { Application, Loan } from "./types";

describe("isStaleComparable", () => {
  it("uses a 180-day threshold", () => {
    expect(STALE_COMPARABLE_DAYS).toBe(180);
  });
  it("a sale 180 days old is still current; 181 days is stale", () => {
    expect(isStaleComparable("2026-06-06", "2026-12-03")).toBe(false); // 180 days
    expect(isStaleComparable("2026-06-05", "2026-12-03")).toBe(true); // 181 days
  });
  it("the demo stale comparable (2026-03-05) is stale on 2026-12-03", () => {
    expect(isStaleComparable("2026-03-05", "2026-12-03")).toBe(true);
    expect(isStaleComparable("2026-08-15", "2026-12-03")).toBe(false);
  });
  it("daysBetween counts whole days", () => {
    expect(daysBetween("2026-12-01", "2026-12-03")).toBe(2);
    expect(daysBetween("2026-12-03", "2026-12-01")).toBe(-2);
  });
});

describe("deriveWatchlist", () => {
  it("0 missed -> Green, 1 -> Amber, 2+ -> Red", () => {
    expect(deriveWatchlist(0)).toBe("Green");
    expect(deriveWatchlist(1)).toBe("Amber");
    expect(deriveWatchlist(2)).toBe("Red");
    expect(deriveWatchlist(5)).toBe("Red");
  });
});

describe("rederiveWatchlist", () => {
  it("replaces the old missed-payment reason with the new count", () => {
    const r = rederiveWatchlist(2, ["One missed payment (Nov 2026)", "Income drop reported"]);
    expect(r.watchlist).toBe("Red");
    expect(r.watchReasons).toEqual(["2 missed payments", "Income drop reported"]);
  });
  it("clears to Green when no missed payments and no other warnings", () => {
    const r = rederiveWatchlist(0, ["One missed payment (Nov 2026)"]);
    expect(r.watchlist).toBe("Green");
    expect(r.watchReasons).toEqual([]);
  });
  it("stays Amber on other warnings even with no missed payment", () => {
    const r = rederiveWatchlist(0, ["Income drop reported"]);
    expect(r.watchlist).toBe("Amber");
    expect(r.watchReasons).toEqual(["Income drop reported"]);
  });
});

const app = (over: Partial<Application>): Application => ({
  id: "ZT-1001",
  applicantName: "Abebe Tesfaye",
  phone: "+251 911 000 101",
  email: "abebe.demo@example.et",
  monthlyIncome: 85000,
  requestedAmount: 1200000,
  downPayment: 300000,
  propertyValue: 1500000,
  propertyType: "Agro-processing",
  location: "Bole, Addis Ababa",
  termYears: 15,
  annualRatePct: 12,
  status: "Ready to decide",
  createdAt: "2026-11-20",
  documents: [],
  notes: [],
  ...over,
});

const loan = (over: Partial<Loan>): Loan => ({
  id: "LN-2002",
  applicationId: "ZT-1001",
  borrowerName: "Abebe Tesfaye",
  principal: 1200000,
  annualRatePct: 12,
  termYears: 15,
  startDate: "2026-10-01",
  monthlyPayment: 10000,
  payments: [],
  watchlist: "Amber",
  watchReasons: [],
  notes: [],
  ...over,
});

describe("loanBookedFromApplication / priorLoansForApplication", () => {
  it("a loan that predates the application is prior history, not its booking", () => {
    const a = app({ createdAt: "2026-11-20" });
    const earlier = loan({ startDate: "2026-10-01" });
    expect(loanBookedFromApplication([earlier], a)).toBeUndefined();
    expect(priorLoansForApplication([earlier], a)).toEqual([earlier]);
  });
  it("a loan starting on/after the application was created is its booking", () => {
    const a = app({ createdAt: "2026-11-20" });
    const booked = loan({ id: "LN-3001", startDate: "2026-11-25" });
    expect(loanBookedFromApplication([booked], a)).toEqual(booked);
    expect(priorLoansForApplication([booked], a)).toEqual([]);
  });
});

describe("localRiskScore (mirrors backend 2026-12-cycle1)", () => {
  const base = loan({ id: "LN-2004" });
  it("LN-2004 shape on 2026-12-03: 2 missed (+60), 1 past-due Due (+15), oldest missed 93 days (+15) = 90 High", () => {
    const withPayments = {
      ...base,
      payments: [
        { id: "P1", dueDate: "2026-08-01", amount: 10000, status: "Paid" as const },
        { id: "P2", dueDate: "2026-09-01", amount: 10000, status: "Missed" as const },
        { id: "P3", dueDate: "2026-10-01", amount: 10000, status: "Missed" as const },
        { id: "P4", dueDate: "2026-11-01", amount: 10000, status: "Due" as const },
        { id: "P5", dueDate: "2026-12-01", amount: 10000, status: "Upcoming" as const },
      ],
    };
    const s = localRiskScore(withPayments, "2026-12-03");
    expect(s.missedCount).toBe(2);
    expect(s.pastDueCount).toBe(1);
    expect(s.components[0].points).toBe(60);
    expect(s.components[1].points).toBe(15);
    expect(s.components[2].value).toBe(93); // 2026-09-01 -> 2026-12-03
    expect(s.components[2].points).toBe(15); // 93 days = 3 x 30 -> capped at 15
    expect(s.riskScore).toBe(90);
    expect(s.level).toBe("High");
  });
  it("a clean loan scores 0 Low", () => {
    const clean = { ...base, watchlist: "Green" as const, watchReasons: [], payments: [
      { id: "P1", dueDate: "2026-12-01", amount: 10000, status: "Paid" as const },
      { id: "P2", dueDate: "2027-01-01", amount: 10000, status: "Upcoming" as const },
    ] };
    const s = localRiskScore(clean, "2026-12-03");
    expect(s.riskScore).toBe(0);
    expect(s.level).toBe("Low");
  });
  it("one missed payment is 30 Medium (before any age points)", () => {
    const one = { ...base, payments: [
      { id: "P1", dueDate: "2026-11-20", amount: 10000, status: "Missed" as const },
      { id: "P2", dueDate: "2026-12-20", amount: 10000, status: "Upcoming" as const },
    ] };
    const s = localRiskScore(one, "2026-12-03");
    expect(s.riskScore).toBe(30);
    expect(s.level).toBe("Medium");
  });
});
