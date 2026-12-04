// Local (demo-mode) loan booking (Cycle 14): the figures the store
// books locally when the backend is unreachable — the same rules as
// the backend's create_loan and the seeded loans.
import { buildLocalLoan } from "./local-booking";
import { DEMO_APPLICATIONS, DEMO_LOANS } from "./data";

describe("buildLocalLoan — financed principal, full term, grace interest-only", () => {
  it("books ZT-1006 locally: ETB 1,100,000 financed, 180 payments, LN-2005", () => {
    // ZT-1006 asked 1,500,000 with 400,000 down: the loan books the
    // FINANCED 1,100,000, not the gross request.
    const r = buildLocalLoan(DEMO_APPLICATIONS, DEMO_LOANS, "ZT-1006", "2026-12-04");
    expect("error" in r).toBe(false);
    if ("error" in r) return;
    const { loan } = r;
    expect(loan.id).toBe("LN-2005");
    expect(loan.applicationId).toBe("ZT-1006");
    expect(loan.borrowerName).toBe("Meron Tadesse");
    expect(loan.principal).toBe(1100000);
    expect(loan.annualRatePct).toBe(12);
    expect(loan.termYears).toBe(15);
    expect(loan.startDate).toBe("2026-12-04");
    expect(loan.payments).toHaveLength(180);
    // 1 year of grace: the first 12 instalments are interest-only at
    // 1% of principal (ETB 11,000), then the post-grace amortising
    // payment over the remaining 14 years (ETB 13,546).
    expect(loan.payments.slice(0, 12).every((p) => p.interestOnly && p.amount === 11000)).toBe(true);
    expect(loan.monthlyPayment).toBe(13546);
    expect(loan.payments.slice(12).every((p) => !p.interestOnly && p.amount === 13546)).toBe(true);
    expect(loan.payments[0].status).toBe("Due");
    expect(loan.payments[0].dueDate).toBe("2026-12-04");
    expect(loan.payments[179].dueDate).toBe("2041-11-04");
    expect(loan.watchlist).toBe("Green");
    expect(loan.disbursementStage).toBe(
      "Tranche 0 of 3 disbursed — ETB 0 of ETB 1,100,000",
    );
  });

  it("refuses an application that is not approved (ZT-1001 has no decision)", () => {
    const r = buildLocalLoan(DEMO_APPLICATIONS, DEMO_LOANS, "ZT-1001", "2026-12-04");
    expect(r).toEqual({ error: "Only an approved application can be booked as a loan." });
  });

  it("refuses an unknown application", () => {
    const r = buildLocalLoan(DEMO_APPLICATIONS, DEMO_LOANS, "ZT-9999", "2026-12-04");
    expect(r).toEqual({ error: "Only an approved application can be booked as a loan." });
  });

  it("caps grace so at least one amortising month remains", () => {
    const app = {
      ...DEMO_APPLICATIONS.find((a) => a.id === "ZT-1006")!,
      id: "ZT-TEST",
      termYears: 1,
      graceYears: 1,
    };
    const r = buildLocalLoan([...DEMO_APPLICATIONS, app], DEMO_LOANS, "ZT-TEST", "2026-12-04");
    expect("error" in r).toBe(false);
    if ("error" in r) return;
    // 12 months, 11 interest-only, 1 amortising.
    expect(r.loan.payments).toHaveLength(12);
    expect(r.loan.payments.filter((p) => p.interestOnly)).toHaveLength(11);
    expect(r.loan.payments[11].interestOnly).toBe(false);
  });
});
