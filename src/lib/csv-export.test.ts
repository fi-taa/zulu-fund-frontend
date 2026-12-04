import { applicationsCsv, loansCsv, paymentsCsv, toCsv } from "./csv-export";
import type { Application, Loan } from "./types";

const loan = (over: Partial<Loan> = {}): Loan => ({
  id: "LN-2004",
  applicationId: "ZT-1002",
  borrowerName: "Hanna Girma",
  principal: 900000,
  annualRatePct: 12,
  termYears: 12,
  startDate: "2026-08-01",
  monthlyPayment: 11000,
  payments: [
    { id: "LN-2004-P1", dueDate: "2026-08-01", amount: 11000, status: "Paid", paidDate: "2026-08-01" },
    { id: "LN-2004-P2", dueDate: "2026-09-01", amount: 11000, status: "Missed" },
  ],
  watchlist: "Red",
  watchReasons: ["Two missed payments"],
  notes: [],
  graceYears: 1,
  ...over,
});

describe("toCsv", () => {
  it("quotes cells containing commas or quotes", () => {
    expect(toCsv(["a", "b"], [["x,y", 'say "hi"']])).toBe('a,b\n"x,y","say ""hi"""\n');
  });
});

describe("loansCsv", () => {
  it("matches the backend column order and counts missed/paid", () => {
    const csv = loansCsv([loan()]);
    const lines = csv.trim().split("\n");
    expect(lines[0]).toBe(
      "loan_id,borrower_name,application_id,principal_etb,annual_rate_pct,term_years,start_date,monthly_payment_etb,watchlist,missed_payments,paid_payments,disbursed_etb,disbursement_stage",
    );
    expect(lines[1]).toContain("LN-2004,Hanna Girma,ZT-1002,900000,12,12,2026-08-01,11000,Red,1,1,0,");
  });
});

describe("applicationsCsv", () => {
  it("includes the decision columns, blank when undecided", () => {
    const app: Application = {
      id: "ZT-1006", applicantName: "Meron Tadesse", phone: "", email: "",
      monthlyIncome: 95000, requestedAmount: 1500000, downPayment: 400000,
      propertyValue: 1900000, propertyType: "Manufacturing", location: "Bahir Dar",
      termYears: 15, annualRatePct: 12, status: "Decided", createdAt: "2026-11-10",
      decision: { outcome: "Approved", note: "ok", decidedAt: "2026-11-25", decidedBy: "Officer" },
      documents: [], notes: [],
    };
    const lines = applicationsCsv([app]).trim().split("\n");
    expect(lines[1]).toBe("ZT-1006,Meron Tadesse,,,1500000,Decided,Approved,Officer,2026-11-25,2026-11-10");
  });
});

describe("paymentsCsv", () => {
  it("marks grace-period instalments interest-only", () => {
    const lines = paymentsCsv([loan()]).trim().split("\n");
    expect(lines[1].endsWith(",yes")).toBe(true); // first 12 instalments of a 1y-grace loan
    const noGrace = loan({ graceYears: 0, id: "LN-2001" });
    expect(paymentsCsv([noGrace]).trim().split("\n")[1].endsWith(",no")).toBe(true);
  });
});
