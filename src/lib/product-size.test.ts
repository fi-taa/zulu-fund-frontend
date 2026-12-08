import {
  sizeDealAgainstProduct,
  sizeAllProducts,
  productMidRate,
  rankProductOptions,
} from "./product-size";
import type { LoanProduct } from "./types";

const project: LoanProduct = {
  id: "PRD-PROJECT",
  name: "Project / Investment Loan",
  description: "test",
  minRatePct: 7,
  maxRatePct: 13,
  maxLtvPct: 80,
  maxTermYears: 20,
  minMonthlyIncome: 15000,
  maxAmount: 50000000,
  active: true,
  graceYears: 3,
  equityPct: 25,
};

const lease: LoanProduct = {
  id: "PRD-LEASE",
  name: "Lease Financing",
  description: "test",
  minRatePct: 10,
  maxRatePct: 16,
  maxLtvPct: 85,
  maxTermYears: 7,
  minMonthlyIncome: 10000,
  maxAmount: 5000000,
  active: true,
  graceYears: 0,
  equityPct: 15,
};

const abebe = {
  amount: 1200000,
  down: 300000,
  propertyValue: 1500000,
  monthlyIncome: 85000,
  preferredTermYears: 15,
  preferredRatePct: 12,
  preferredGraceYears: 1,
};

describe("product-size", () => {
  it("mid rate is band midpoint", () => {
    expect(productMidRate(project)).toBe(10);
    expect(productMidRate(lease)).toBe(13);
  });

  it("Abebe-like deal sizes differently on Project vs Lease", () => {
    const p = sizeDealAgainstProduct(abebe, project, { maxAffordabilityPct: 50 });
    const l = sizeDealAgainstProduct(abebe, lease, { maxAffordabilityPct: 50 });
    expect(p.productId).toBe("PRD-PROJECT");
    expect(l.productId).toBe("PRD-LEASE");
    expect(p.rate).toBe(12);
    // 12% is inside the lease band (10–16), so preferred rate is kept.
    expect(l.rate).toBe(12);
    expect(p.termYears).toBe(15);
    expect(l.termYears).toBe(7);
    expect(p.graceYears).toBe(1);
    expect(l.graceYears).toBe(0);
    expect(p.principal).toBe(900000);
    expect(Math.round(p.paymentAfterGrace)).toBe(11083);
    expect(p.allPass).toBe(true);
    expect(l.checks.find((c) => c.id === "term")?.pass).toBe(true);
  });

  it("fails LTV when property value is too low", () => {
    const opt = sizeDealAgainstProduct(
      { ...abebe, propertyValue: 800000, down: 0 },
      project,
      { maxAffordabilityPct: 50 },
    );
    expect(opt.checks.find((c) => c.id === "ltv")?.pass).toBe(false);
    expect(opt.allPass).toBe(false);
  });

  it("sizeAllProducts skips inactive", () => {
    const inactive = { ...lease, active: false };
    const opts = sizeAllProducts(abebe, [project, inactive]);
    expect(opts).toHaveLength(1);
    expect(opts[0].productId).toBe("PRD-PROJECT");
  });

  it("without preferred structure, products use their own term/grace/rate", () => {
    const deal = {
      amount: 1200000,
      down: 300000,
      propertyValue: 1500000,
      monthlyIncome: 85000,
    };
    const p = sizeDealAgainstProduct(deal, project, { maxAffordabilityPct: 50 });
    const l = sizeDealAgainstProduct(deal, lease, { maxAffordabilityPct: 50 });
    expect(p.termYears).toBe(15);
    expect(p.graceYears).toBe(3);
    expect(p.rate).toBe(10);
    expect(l.termYears).toBe(7);
    expect(l.graceYears).toBe(0);
    expect(l.rate).toBe(13);
    expect(p.paymentAfterGrace).not.toBe(l.paymentAfterGrace);
  });

  it("rankProductOptions puts fits with lowest payment first", () => {
    const opts = sizeAllProducts(
      {
        amount: 1200000,
        down: 300000,
        propertyValue: 1500000,
        monthlyIncome: 85000,
      },
      [lease, project],
      { maxAffordabilityPct: 50 },
    );
    const ranked = rankProductOptions(opts);
    expect(ranked[0].allPass).toBe(true);
    expect(ranked[0].paymentAfterGrace).toBeLessThanOrEqual(ranked[1].paymentAfterGrace);
  });
});
