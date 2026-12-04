import {
  affordability,
  amortisingPayment,
  dueDateForMonth,
  graceInterestOnlyPayment,
  amortizationSchedule,
  financedPrincipal,
  ltv,
  monthlyPayment,
  scheduleTotals,
  totalCost,
  totalInterest,
} from "./loan-math";

describe("monthlyPayment", () => {
  it("ETB 1,000,000 at 12% for 10 years is about ETB 14,347.09", () => {
    expect(monthlyPayment(1_000_000, 12, 10)).toBeCloseTo(14347.09, 1);
  });
  it("0% rate splits principal evenly", () => {
    expect(monthlyPayment(1_200_000, 0, 10)).toBeCloseTo(10_000, 2);
    expect(monthlyPayment(600_000, 0, 5)).toBeCloseTo(10_000, 2);
  });
  it("returns 0 for zero principal or zero term", () => {
    expect(monthlyPayment(0, 12, 10)).toBe(0);
    expect(monthlyPayment(1_000_000, 12, 0)).toBe(0);
  });
});

describe("totalInterest / totalCost", () => {
  it("total cost = payment x months; interest = cost - principal", () => {
    const p = monthlyPayment(1_000_000, 12, 10);
    expect(totalCost(1_000_000, 12, 10)).toBeCloseTo(p * 120, 0);
    expect(totalInterest(1_000_000, 12, 10)).toBeCloseTo(p * 120 - 1_000_000, 0);
  });
  it("0% rate has zero interest", () => {
    expect(totalInterest(1_200_000, 0, 10)).toBeCloseTo(0, 2);
  });
});

describe("ltv", () => {
  it("ETB 800,000 loan on ETB 1,000,000 value is 80%", () => {
    expect(ltv(800_000, 1_000_000)).toBeCloseTo(80, 6);
  });
  it("returns 0 for zero value", () => {
    expect(ltv(100_000, 0)).toBe(0);
  });
});

describe("affordability", () => {
  it("ETB 14,347 payment on ETB 50,000 income is about 28.7%", () => {
    expect(affordability(14347.09, 50_000)).toBeCloseTo(28.69, 1);
  });
  it("returns 0 for zero income", () => {
    expect(affordability(10_000, 0)).toBe(0);
  });
});

// Cycle 26: the frontend's own helpers must agree with the server's
// Cycle 25 affordability warning and rules-check, to the cent — the
// application detail page prices the same post-grace payment on the
// financed principal and compares it with the same 50% settings cap.
// ZT-1007 live (:memory:): requested 800,000 − down 200,000 = 600,000
// financed at 12% / 15y, no grace -> ETB 7,201.01/mo, 72.0% of the
// ETB 10,000 income -> warning fires. ZT-1001 control: 900,000
// financed at 12% / 15y, 1y grace -> ETB 11,082.87/mo post-grace,
// 13.0% of the ETB 85,000 income -> no warning.
describe("affordability warning agreement (Cycle 26)", () => {
  it("ZT-1007 live case prices ETB 7,201.01/mo — 72.0% of income, over the 50% cap", () => {
    const principal = financedPrincipal(800_000, 200_000);
    expect(principal).toBe(600_000);
    const payment = amortisingPayment(principal, 12, 15, 0);
    expect(payment).toBeCloseTo(7201.01, 1);
    expect(affordability(payment, 10_000)).toBeCloseTo(72.0, 1);
    expect(affordability(payment, 10_000)).toBeGreaterThan(50);
  });
  it("ZT-1001 control case prices ETB 11,082.87/mo — 13.0% of income, inside the 50% cap", () => {
    const principal = financedPrincipal(1_200_000, 300_000);
    expect(principal).toBe(900_000);
    const payment = amortisingPayment(principal, 12, 15, 1);
    expect(payment).toBeCloseTo(11082.87, 1);
    expect(affordability(payment, 85_000)).toBeCloseTo(13.0, 1);
    expect(affordability(payment, 85_000)).toBeLessThanOrEqual(50);
  });
});

describe("amortizationSchedule", () => {
  it("first month: interest = principal x monthly rate, balance falls", () => {
    const s = amortizationSchedule(1_000_000, 12, 10);
    expect(s).toHaveLength(120);
    expect(s[0].month).toBe(1);
    expect(s[0].interest).toBeCloseTo(10_000, 1); // 1,000,000 x 1%
    expect(s[0].principal).toBeCloseTo(4347.09, 1);
    expect(s[0].balance).toBeCloseTo(995_652.91, 1);
  });
  it("last balance is zero and principal sums to the loan", () => {
    const s = amortizationSchedule(1_000_000, 12, 10);
    expect(s[s.length - 1].balance).toBeCloseTo(0, 1);
    const principalSum = s.reduce((a, r) => a + r.principal, 0);
    expect(principalSum).toBeCloseTo(1_000_000, 0);
  });
  it("extra payments shorten the schedule", () => {
    const base = amortizationSchedule(1_000_000, 12, 10);
    const extra = amortizationSchedule(1_000_000, 12, 10, 5_000);
    expect(extra.length).toBeLessThan(base.length);
  });
});

describe("grace period (DBE project loans)", () => {
  it("interest-only payment is principal x monthly rate", () => {
    expect(graceInterestOnlyPayment(1_000_000, 12)).toBeCloseTo(10_000, 2);
  });
  it("first grace months pay interest only and the balance does not fall", () => {
    const s = amortizationSchedule(1_000_000, 12, 10, 0, 1);
    expect(s).toHaveLength(120);
    expect(s[0].principal).toBe(0);
    expect(s[0].interest).toBeCloseTo(10_000, 1);
    expect(s[0].balance).toBeCloseTo(1_000_000, 1);
    expect(s[11].balance).toBeCloseTo(1_000_000, 1);
    expect(s[12].principal).toBeGreaterThan(0);
  });
  it("a grace period costs more total interest than no grace", () => {
    const noGrace = amortizationSchedule(1_000_000, 12, 10);
    const grace = amortizationSchedule(1_000_000, 12, 10, 0, 1);
    const sum = (rows: typeof noGrace) => rows.reduce((a, r) => a + r.interest, 0);
    expect(sum(grace)).toBeGreaterThan(sum(noGrace));
  });
  it("grace as long as the term is capped at term minus one month — the last month still amortises", () => {
    // The backend caps grace at n − 1 months (store._amortisation_rows);
    // without the cap the balance would never fall at all.
    const s = amortizationSchedule(1_000_000, 12, 10, 0, 10);
    expect(s).toHaveLength(120);
    expect(s.slice(0, 119).every((r) => r.principal === 0)).toBe(true);
    expect(s[118].balance).toBeCloseTo(1_000_000, 1);
    expect(s[119].principal).toBeGreaterThan(0);
    expect(s[119].balance).toBe(0);
  });
});

describe("amortisingPayment (post-grace payment)", () => {
  it("equals monthlyPayment with no grace", () => {
    expect(amortisingPayment(1_000_000, 12, 10, 0)).toBeCloseTo(monthlyPayment(1_000_000, 12, 10), 2);
  });
  it("is higher than the no-grace payment: the loan amortises over the remaining term", () => {
    // ETB 900,000, 12%, 15y: no-grace ETB 10,801.51; 1y grace -> amortise over 14y.
    expect(amortisingPayment(900_000, 12, 15, 1)).toBeCloseTo(11083, 0);
    expect(amortisingPayment(900_000, 12, 15, 1)).toBeGreaterThan(monthlyPayment(900_000, 12, 15));
  });
  it("matches the first amortising row of the schedule", () => {
    const s = amortizationSchedule(900_000, 12, 15, 0, 1);
    expect(s[12].payment).toBeCloseTo(amortisingPayment(900_000, 12, 15, 1), 0);
  });
  it("equals the plain monthly payment over the remaining term (15y, 1y grace -> 14y)", () => {
    expect(monthlyPayment(750000, 12, 14)).toBeCloseTo(amortisingPayment(750000, 12, 15, 1), 2);
  });
});

describe("dueDateForMonth (schedule due dates)", () => {
  it("keeps the start day of month", () => {
    expect(dueDateForMonth("2026-11-25", 1)).toBe("2026-11-25");
    expect(dueDateForMonth("2026-11-25", 2)).toBe("2026-12-25");
    expect(dueDateForMonth("2026-11-25", 13)).toBe("2027-11-25");
  });
  it("clamps the day when the target month is shorter (31st -> 30th/28th)", () => {
    expect(dueDateForMonth("2026-01-31", 2)).toBe("2026-02-28");
    expect(dueDateForMonth("2026-01-31", 4)).toBe("2026-04-30");
    expect(dueDateForMonth("2026-03-31", 2)).toBe("2026-04-30");
  });
  it("handles leap years", () => {
    expect(dueDateForMonth("2028-01-31", 2)).toBe("2028-02-29");
  });
});

describe("scheduleTotals", () => {
  it("sums the schedule: total paid = principal + interest", () => {
    const s = amortizationSchedule(1_000_000, 12, 10);
    const t = scheduleTotals(s);
    expect(t.months).toBe(120);
    // Rows are rounded to cents, so the identity holds within rounding drift.
    expect(Math.abs(t.totalPaid - (1_000_000 + t.totalInterest))).toBeLessThan(2);
    expect(t.totalInterest).toBeCloseTo(totalInterest(1_000_000, 12, 10), 0);
  });
  it("with a grace period it exceeds the no-grace totalInterest — the old totalInterest() would understate it", () => {
    const s = amortizationSchedule(1_000_000, 12, 10, 0, 1);
    expect(scheduleTotals(s).totalInterest).toBeGreaterThan(totalInterest(1_000_000, 12, 10));
  });
  it("with extra payments it is below the no-grace totalInterest", () => {
    const s = amortizationSchedule(1_000_000, 12, 10, 5_000);
    expect(scheduleTotals(s).totalInterest).toBeLessThan(totalInterest(1_000_000, 12, 10));
  });
});

describe("financedPrincipal — the principal rule", () => {
  it("is requested minus down payment", () => {
    expect(financedPrincipal(1500000, 400000)).toBe(1100000);
    expect(financedPrincipal(1200000, 300000)).toBe(900000);
    expect(financedPrincipal(1000000, 0)).toBe(1000000);
  });
  it("never goes below zero when equity covers the whole amount", () => {
    expect(financedPrincipal(1000000, 1000000)).toBe(0);
    expect(financedPrincipal(1000000, 1500000)).toBe(0);
  });
});
