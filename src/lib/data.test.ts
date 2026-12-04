// Demo seed consistency: the loan book and the sizer must agree on the
// monthly payment. Both use the post-grace amortising payment — the loan
// amortises over the term left after the grace period — never the
// full-term payment. The sizer computes it live (components/Sizer.tsx);
// the seed stores it; these tests pin the stored values to the same
// formula so the two can never drift apart again.
import { DEMO_APPLICATIONS, DEMO_BORROWERS, DEMO_LOANS, DEMO_REPORTS, DEMO_SCENARIOS, DEMO_TOTAL_BOOKED_ETB, DEMO_TOTAL_DISBURSED_ETB, loanPayments } from "./data";
import { amortisingPayment, financedPrincipal, monthlyPayment, round2 } from "./loan-math";

describe("demo loans — grace-aware monthly payment", () => {
  it("each demo loan's monthlyPayment is the post-grace amortising payment", () => {
    for (const loan of DEMO_LOANS) {
      expect(loan.monthlyPayment).toBe(
        Math.round(
          amortisingPayment(
            loan.principal,
            loan.annualRatePct,
            loan.termYears,
            loan.graceYears ?? 0,
          ),
        ),
      );
    }
  });

  it("LN-2001 is ETB 13,546/month — the 1y-grace figure on the financed ETB 1,100,000, not the ETB 13,208 full-term figure", () => {
    const loan = DEMO_LOANS.find((l) => l.id === "LN-2001");
    expect(loan).toBeDefined();
    expect(loan!.monthlyPayment).toBe(13546);
    expect(loan!.monthlyPayment).toBeGreaterThan(
      Math.round(monthlyPayment(1100000, 12, 15)),
    );
  });

  it("the other seeded loans match the same formula", () => {
    const expected: Record<string, number> = {
      "LN-2002": 11083, // ETB 900,000, 12%, 15y, 1y grace
      "LN-2003": 14664, // ETB 1,400,000, 11%, 20y, 1y grace
      "LN-2004": 12310, // ETB 900,000, 12%, 12y, 1y grace
    };
    for (const loan of DEMO_LOANS) {
      if (expected[loan.id] !== undefined) {
        expect(loan.monthlyPayment).toBe(expected[loan.id]);
      }
    }
  });

  it("seeded rows inside the grace window are interest-only, at the interest-only amount — not the post-grace payment", () => {
    // Every demo loan has a 1-year grace period and only 6 seeded rows,
    // so every seeded row is a grace month: principal x monthly rate.
    const expectedInterestOnly: Record<string, number> = {
      "LN-2001": 11000, // ETB 1,100,000 at 12%
      "LN-2002": 9000, // ETB 900,000 at 12%
      "LN-2003": 12833, // ETB 1,400,000 at 11% (12,833.33 rounded)
      "LN-2004": 9000, // ETB 900,000 at 12%
    };
    for (const loan of DEMO_LOANS) {
      expect(loan.payments.length).toBeGreaterThan(0);
      for (const p of loan.payments) {
        expect(p.interestOnly).toBe(true);
        expect(p.amount).toBe(expectedInterestOnly[loan.id]);
        expect(p.amount).toBeLessThan(loan.monthlyPayment);
      }
    }
  });

  it("loanPayments switches to the post-grace amount once grace ends, and never uses it inside grace", () => {
    const rows = loanPayments("LN-TEST", 1500000, 12, 15, "2026-11-25",
      ["Paid", "Due", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming", "Upcoming"], 1);
    expect(rows).toHaveLength(14);
    for (let i = 0; i < 12; i++) {
      expect(rows[i].interestOnly).toBe(true);
      expect(rows[i].amount).toBe(15000);
    }
    for (let i = 12; i < 14; i++) {
      expect(rows[i].interestOnly).toBe(false);
      expect(rows[i].amount).toBe(18471);
    }
    const noGrace = loanPayments("LN-TEST", 1500000, 12, 15, "2026-11-25", ["Due", "Upcoming"], 0);
    expect(noGrace.every((p) => p.interestOnly === false)).toBe(true);
    expect(noGrace[0].amount).toBe(Math.round(monthlyPayment(1500000, 12, 15)));
  });
});

describe("demo loans — disbursement stage (tranche wording)", () => {
  it("LN-2001 uses the backend/tranche wording, not 'fully disbursed'", () => {
    const loan = DEMO_LOANS.find((l) => l.id === "LN-2001");
    expect(loan!.disbursementStage).toBe(
      "Tranche 1 of 3 disbursed (1 verified, 1 pending) — ETB 600,000 of ETB 1,100,000",
    );
  });

  it("no seeded loan claims a 'Stage N of 3' or 'fully disbursed' — only tranche wording, where tranches are known", () => {
    for (const loan of DEMO_LOANS) {
      expect(loan.disbursementStage ?? "").not.toMatch(/Stage \d of \d/);
      expect(loan.disbursementStage ?? "").not.toMatch(/fully disbursed/);
    }
    // Only LN-2001 has tranche data (backend seeds milestones for it alone).
    expect(DEMO_LOANS.filter((l) => l.disbursementStage !== undefined).map((l) => l.id)).toEqual(["LN-2001"]);
  });
});

describe("demo sizer scenarios — payment on amount minus down payment", () => {
  it("each scenario's monthlyPayment matches the loan maths on the amount actually borrowed", () => {
    for (const s of DEMO_SCENARIOS) {
      expect(s.monthlyPayment).toBeCloseTo(
        round2(monthlyPayment(s.amount - s.downPayment, s.rate, s.years)),
        2,
      );
    }
  });

  it("SC-01 is ETB 10,801.51 and SC-02 is ETB 12,912.39 (ETB 900,000 at 12%)", () => {
    expect(DEMO_SCENARIOS.find((s) => s.id === "SC-01")?.monthlyPayment).toBe(10801.51);
    expect(DEMO_SCENARIOS.find((s) => s.id === "SC-02")?.monthlyPayment).toBe(12912.39);
  });

  it("SC-01 is the NO-GRACE payment — not the post-grace headline the live sizer shows for the same ask", () => {
    // These demo rows are pre-Cycle-6: they carry no grace field, so
    // their monthly payment is the full-term payment on the financed
    // amount. (The backend's SizerScenarioCreate gained grace_years in
    // Cycle 6, default 0 — a scenario saved since then stores the
    // post-grace payment instead.) Abebe's ask (ZT-1001) has a 1-year
    // grace period, so the live sizer headline for the same ask is the
    // post-grace ETB 11,083. Both are correct under their own
    // definitions; this pins the distinction so a presenter comparing
    // them knows why.
    const sc01 = DEMO_SCENARIOS.find((s) => s.id === "SC-01")!;
    expect(sc01.monthlyPayment).toBeCloseTo(monthlyPayment(900000, 12, 15), 2);
    expect(amortisingPayment(900000, 12, 15, 1)).toBeCloseTo(11083, 0);
    expect(sc01.monthlyPayment).not.toBeCloseTo(amortisingPayment(900000, 12, 15, 1), 0);
  });
});

describe("demo loans — principal is the financed amount", () => {
  it("every seeded loan booked from a demo application equals requested minus down payment", () => {
    for (const loan of DEMO_LOANS) {
      // LN-2004 is the exception (see the test below): it predates its
      // linked application, so its principal is historical, not derived.
      if (loan.id === "LN-2004") continue;
      const app = DEMO_APPLICATIONS.find((a) => a.id === loan.applicationId);
      expect(app).toBeDefined();
      expect(loan.principal).toBe(
        financedPrincipal(app!.requestedAmount, app!.downPayment),
      );
    }
  });

  it("LN-2004 is the exception: its linked application ZT-1002 is a later top-up request, not its origin", () => {
    const loan2004 = DEMO_LOANS.find((l) => l.id === "LN-2004")!;
    const app = DEMO_APPLICATIONS.find((a) => a.id === loan2004.applicationId)!;
    // The loan started 2026-08-01; the application was created 2026-11-28.
    expect(loan2004.startDate < app.createdAt).toBe(true);
    expect(loan2004.principal).toBe(900000); // historical principal, kept as-is
    expect(financedPrincipal(app.requestedAmount, app.downPayment)).toBe(660000);
  });

  it("borrower totals and the Q4 report total are the same financed principals", () => {
    const byName = new Map(DEMO_LOANS.map((l) => [l.borrowerName, l.principal]));
    for (const b of DEMO_BORROWERS) {
      if (b.activeLoans > 0) expect(b.totalBorrowed).toBe(byName.get(b.name));
    }
    const q4 = DEMO_REPORTS.find((r) => r.id === "RPT-Q4");
    expect(q4!.totalDisbursed).toBe(
      (byName.get("Meron Tadesse") ?? 0) +
        (byName.get("Abebe Tesfaye") ?? 0) +
        (byName.get("Selam Bekele") ?? 0),
    );
  });
});

describe("demo applications — linked loan product (Cycle 13)", () => {
  it("seed links mirror the backend seed: ZT-1001/1002/1004/1006 → PRD-PROJECT, ZT-1005 → PRD-LEASE, ZT-1003 unlinked", () => {
    // The backend seed (backend/zulufund/seed.py) links the same five;
    // ZT-1003 is deliberately unlinked (PRD-PROJECT vs PRD-SME ambiguous).
    // The demo seed must match, or demo mode (backend down) and the live
    // detail/edit pages disagree about the link — the edit selector would
    // pre-select "No product yet" and a save would locally unlink.
    const expected: Record<string, string | undefined> = {
      "ZT-1001": "PRD-PROJECT",
      "ZT-1002": "PRD-PROJECT",
      "ZT-1003": undefined,
      "ZT-1004": "PRD-PROJECT",
      "ZT-1005": "PRD-LEASE",
      "ZT-1006": "PRD-PROJECT",
    };
    expect(DEMO_APPLICATIONS.map((a) => a.id).sort()).toEqual(Object.keys(expected).sort());
    for (const app of DEMO_APPLICATIONS) {
      expect(app.productId).toBe(expected[app.id]);
    }
  });
});

describe("demo disbursed totals — live cash vs booked principal (Cycle 24)", () => {
  it("DEMO_TOTAL_DISBURSED_ETB is the seed's live cash: LN-2001's only Disbursed tranche, ETB 600,000", () => {
    expect(DEMO_TOTAL_DISBURSED_ETB).toBe(600000);
  });

  it("DEMO_TOTAL_BOOKED_ETB is the seeded reports' booked principal, ETB 5,400,000 — a different figure from the cash", () => {
    expect(DEMO_TOTAL_BOOKED_ETB).toBe(5400000);
    expect(DEMO_TOTAL_BOOKED_ETB).toBe(
      DEMO_REPORTS.reduce((s, r) => s + r.totalDisbursed, 0),
    );
    expect(DEMO_TOTAL_DISBURSED_ETB).not.toBe(DEMO_TOTAL_BOOKED_ETB);
  });
});
