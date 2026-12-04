import {
  validateApplicationInput,
  validateAppraisalInput,
  validateProductInput,
  validateSettingsInput,
  validateSizerInput,
} from "./validation";

const goodApplication = {
  applicantName: "Abebe Tesfaye",
  phone: "+251 911 000 101",
  email: "abebe.demo@example.et",
  monthlyIncome: 85000,
  requestedAmount: 1200000,
  downPayment: 300000,
  propertyValue: 1500000,
  termYears: 15,
  annualRatePct: 12,
  graceYears: 1,
};

describe("validateApplicationInput", () => {
  it("accepts a complete valid application", () => {
    expect(validateApplicationInput(goodApplication)).toEqual({});
  });
  it("requires a name and a phone number", () => {
    const e = validateApplicationInput({ ...goodApplication, applicantName: " ", phone: "" });
    expect(e.applicantName).toMatch(/required/);
    expect(e.phone).toMatch(/required/);
  });
  it("rejects a bad email but allows a blank one", () => {
    expect(validateApplicationInput({ ...goodApplication, email: "not-an-email" }).email).toMatch(/valid email/);
    expect(validateApplicationInput({ ...goodApplication, email: "" })).toEqual({});
  });
  it("rejects non-positive amounts and a down payment covering the project", () => {
    const e = validateApplicationInput({ ...goodApplication, requestedAmount: 0, downPayment: 1500000 });
    expect(e.requestedAmount).toMatch(/more than ETB 0/);
    expect(e.downPayment).toMatch(/less than the total project cost/);
  });
  it("rejects a requested amount above the project cost", () => {
    const e = validateApplicationInput({ ...goodApplication, requestedAmount: 1600000 });
    expect(e.requestedAmount).toMatch(/cannot exceed/);
  });
  it("rejects out-of-range term and rate", () => {
    const e = validateApplicationInput({ ...goodApplication, termYears: 25, annualRatePct: 40 });
    expect(e.termYears).toMatch(/between 1 and 20/);
    expect(e.annualRatePct).toMatch(/between 0% and 30%/);
  });
  it("rejects a grace period as long as the term", () => {
    const e = validateApplicationInput({ ...goodApplication, termYears: 10, graceYears: 10 });
    expect(e.graceYears).toMatch(/shorter than the term/);
    expect(e.graceYears).toMatch(/at most 9 years/);
  });
  it("accepts a grace period one year shorter than the term", () => {
    expect(validateApplicationInput({ ...goodApplication, termYears: 10, graceYears: 9 })).toEqual({});
  });
});

describe("validateProductInput", () => {
  it("rejects a max rate below the min rate and an LTV over 100%", () => {
    const e = validateProductInput({
      name: "Test", minRatePct: 13, maxRatePct: 7, maxLtvPct: 120,
      maxTermYears: 20, minMonthlyIncome: 15000, maxAmount: 5000000, equityPct: 25,
    });
    expect(e.maxRatePct).toMatch(/below the minimum/);
    expect(e.maxLtvPct).toMatch(/between 1% and 100%/);
  });
  it("accepts a valid product", () => {
    expect(validateProductInput({
      name: "Project Loan", minRatePct: 7, maxRatePct: 13, maxLtvPct: 80,
      maxTermYears: 20, minMonthlyIncome: 15000, maxAmount: 5000000, equityPct: 25,
    })).toEqual({});
  });
});

describe("validateAppraisalInput", () => {
  it("rejects a zero value, zero size and a future valuation date", () => {
    const e = validateAppraisalInput({ estimatedValue: 0, sizeSqm: 0, valuationDate: "2999-01-01" });
    expect(e.estimatedValue).toMatch(/more than ETB 0/);
    expect(e.sizeSqm).toMatch(/more than 0/);
    expect(e.valuationDate).toMatch(/future/);
  });
});

describe("validateSettingsInput", () => {
  it("rejects an LTV over 100% and a zero USD rate", () => {
    const e = validateSettingsInput({
      maxLtvPct: 150, maxTermYears: 20, minMonthlyIncome: 15000,
      maxAffordabilityPct: 50, defaultRatePct: 12, usdRate: 0,
    });
    expect(e.maxLtvPct).toMatch(/between 1% and 100%/);
    expect(e.usdRate).toMatch(/more than 0/);
  });
});

describe("validateSizerInput", () => {
  it("warns when the down payment covers the whole loan", () => {
    const w = validateSizerInput({
      amount: 1000000, downPayment: 1000000, rate: 12, years: 10,
      extra: 0, graceYears: 0, propertyValue: 1250000, monthlyIncome: 85000,
    });
    expect(w.join(" ")).toMatch(/principal is ETB 0/);
  });
  it("warns on a grace period as long as the term", () => {
    const w = validateSizerInput({
      amount: 1000000, downPayment: 250000, rate: 12, years: 10,
      extra: 0, graceYears: 10, propertyValue: 1250000, monthlyIncome: 85000,
    });
    expect(w.join(" ")).toMatch(/shorter than the term/);
    expect(w.join(" ")).toMatch(/at most 9 years/);
  });
  it("is silent for a normal input", () => {
    expect(validateSizerInput({
      amount: 1000000, downPayment: 250000, rate: 12, years: 15,
      extra: 0, graceYears: 1, propertyValue: 1250000, monthlyIncome: 85000,
    })).toEqual([]);
  });
});
