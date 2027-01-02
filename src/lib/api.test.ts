// The FastAPI sizer (POST /api/sizer/calculate) takes grace_years
// directly (since Backend Cycle 3), so calculateSizer sends the full
// term plus the grace period — no post-grace-term workaround. The
// server simulates the same grace-aware schedule as the local sizer,
// so its totals include the grace interest. These tests pin the exact
// request body with a mocked fetch.
import { ApiError, addApplicationNote, addLoanNote, calculateSizer, countUnread, createApplication, getApplication, getDashboardStats, getFollowUps, getLoans, getLoanSchedule, getNotifications, getProduct, getReportsSummary, isUnreachable, markAllNotificationsRead, markNotificationRead, mergeNotesAndFollowUps, sortNotificationsNewestFirst, updateApplication } from "./api";
import type { NotificationItem } from "./types";
import { amortizationSchedule, dueDateForMonth, scheduleTotals } from "./loan-math";

const originalFetch = global.fetch;

function mockJson(body: unknown) {
  const fetchMock = jest.fn(async () => ({
    ok: true,
    json: async () => body,
  }));
  global.fetch = fetchMock as unknown as typeof fetch;
  return fetchMock;
}

function lastCall(fetchMock: jest.Mock): { url: string; init: { method?: string; body?: unknown } } {
  const call = fetchMock.mock.calls[0] as unknown[];
  return { url: call[0] as string, init: (call[1] ?? {}) as { method?: string; body?: unknown } };
}

afterAll(() => {
  global.fetch = originalFetch;
});

describe("calculateSizer — full term plus grace_years", () => {
  it("sends the full term and grace_years (15y, 1y grace), not the post-grace term", async () => {
    const fetchMock = mockJson({
      monthly_payment: 11083, total_interest: 100000, total_cost: 850000,
      months: 180, first_month_interest: 7500, grace_months: 12, grace_interest_only: 7500,
    });
    const r = await calculateSizer(750000, 12, 15, 0, 1);
    expect(r.monthly_payment).toBe(11083);
    expect(r.grace_months).toBe(12);
    expect(r.grace_interest_only).toBe(7500);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("/api/sizer/calculate");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({
      principal: 750000,
      annual_rate_pct: 12,
      years: 15,
      extra_monthly_payment: 0,
      grace_years: 1,
    });
  });

  it("sends grace_years 0 with no grace, and passes extra through", async () => {
    const fetchMock = mockJson({
      monthly_payment: 14347.09, total_interest: 721650.8, total_cost: 1721650.8,
      months: 120, first_month_interest: 10000, grace_months: 0, grace_interest_only: 0,
    });
    await calculateSizer(1000000, 12, 10, 5000, 0);
    expect(JSON.parse(String(lastCall(fetchMock).init.body))).toEqual({
      principal: 1000000,
      annual_rate_pct: 12,
      years: 10,
      extra_monthly_payment: 5000,
      grace_years: 0,
    });
  });

  it("sends grace equal to the term as-is — the backend caps grace at term minus one month", async () => {
    const fetchMock = mockJson({
      monthly_payment: 0, total_interest: 0, total_cost: 0,
      months: 0, first_month_interest: 0, grace_months: 0, grace_interest_only: 0,
    });
    await calculateSizer(1000000, 12, 5, 0, 5);
    expect(JSON.parse(String(lastCall(fetchMock).init.body))).toEqual({
      principal: 1000000,
      annual_rate_pct: 12,
      years: 5,
      extra_monthly_payment: 0,
      grace_years: 5,
    });
  });
});

describe("getLoanSchedule — full grace-aware schedule from the backend", () => {
  it("maps every field: due_date, payment split, balance, interest_only, grace_months, totals", async () => {
    // Rows built from the local schedule for the same loan, as the
    // backend returns them — this pins the mapping, not the maths
    // (server/local agreement to the cent is verified live).
    const local = amortizationSchedule(1100000, 12, 15, 0, 1);
    const totals = scheduleTotals(local);
    const mockBody = {
      loan_id: "LN-2001", borrower_name: "Meron Tadesse",
      principal: 1100000, annual_rate_pct: 12, term_years: 15,
      start_date: "2026-11-25", grace_years: 1, grace_months: 12,
      monthly_payment: 13545.72, grace_interest_only: 11000,
      schedule: local.map((r) => ({
        month: r.month, due_date: dueDateForMonth("2026-11-25", r.month),
        payment: r.payment, principal: r.principal, interest: r.interest,
        balance: r.balance, interest_only: r.month <= 12,
      })),
      totals: { total_paid: totals.totalPaid, total_interest: totals.totalInterest, months: totals.months },
      payments: [],
      disbursement_stage: "Tranche 1 of 3 disbursed (1 verified, 1 pending) — ETB 600,000 of ETB 1,100,000",
    };
    mockJson(mockBody);
    const s = await getLoanSchedule("LN-2001");
    expect(s.loanId).toBe("LN-2001");
    expect(s.borrowerName).toBe("Meron Tadesse");
    expect(s.principal).toBe(1100000);
    expect(s.termYears).toBe(15);
    expect(s.startDate).toBe("2026-11-25");
    expect(s.graceYears).toBe(1);
    expect(s.graceMonths).toBe(12);
    expect(s.monthlyPayment).toBe(13545.72);
    expect(s.graceInterestOnly).toBe(11000);
    expect(s.schedule).toHaveLength(180);
    // First grace month: interest-only, balance untouched, due date kept.
    expect(s.schedule[0]).toEqual({
      month: 1, dueDate: "2026-11-25", payment: 11000,
      principal: 0, interest: 11000, balance: 1100000, interestOnly: true,
    });
    // First amortising month: principal is repaid, balance falls.
    expect(s.schedule[12].interestOnly).toBe(false);
    expect(s.schedule[12].principal).toBeGreaterThan(0);
    expect(s.schedule[12].balance).toBeLessThan(1100000);
    // Last month: balance reaches zero.
    expect(s.schedule[179].balance).toBe(0);
    expect(s.totals).toEqual({
      totalPaid: totals.totalPaid, totalInterest: totals.totalInterest, months: 180,
    });
    expect(s.disbursementStage).toBe(
      "Tranche 1 of 3 disbursed (1 verified, 1 pending) — ETB 600,000 of ETB 1,100,000",
    );
  });

  it("throws on a 404 so the caller can fall back to the local schedule", async () => {
    global.fetch = jest.fn(async () => ({
      ok: false, status: 404, json: async () => ({ detail: "Loan not found" }),
    })) as unknown as typeof fetch;
    await expect(getLoanSchedule("LN-9999")).rejects.toThrow("Loan not found");
  });
});

describe("getLoans — interest_only flag from the backend", () => {
  it("maps interest_only onto Payment.interestOnly", async () => {
    mockJson({
      loans: [{
        id: "LN-2001", application_id: "ZT-1006", borrower_name: "Meron Tadesse",
        principal: 1100000, annual_rate_pct: 12, term_years: 15,
        start_date: "2026-11-25", monthly_payment: 13546,
        payments: [{
          id: "LN-2001-P1", due_date: "2026-11-25", amount: 11000,
          status: "Paid", paid_date: "2026-11-25", interest_only: true,
        }],
        watchlist: "Green", sector: "Manufacturing", grace_years: 1,
        disbursement_stage: "Tranche 1 of 3 disbursed (1 verified, 1 pending) — ETB 600,000 of ETB 1,100,000",
        watch_reasons: [], notes: [],
      }],
    });
    const loans = await getLoans();
    expect(loans[0].payments[0].interestOnly).toBe(true);
    expect(loans[0].payments[0].amount).toBe(11000);
    expect(loans[0].disbursementStage).toBe(
      "Tranche 1 of 3 disbursed (1 verified, 1 pending) — ETB 600,000 of ETB 1,100,000",
    );
  });
});

describe("getFollowUps — named next action lives on the follow-up, not the loan note", () => {
  it("maps snake_case and keeps the loan link, with an optional loan filter", async () => {
    const fetchMock = mockJson({
      follow_ups: [{
        id: "FU-01", loan_id: "LN-2004", application_id: null,
        text: "Income drop reported. Needs a repayment conversation before next due date.",
        next_action: "Schedule a call this week; discuss a revised plan.",
        created_at: "2026-12-02", author: "Officer", done: false,
      }],
    });
    const followUps = await getFollowUps("LN-2004");
    expect(followUps).toHaveLength(1);
    expect(followUps[0].loanId).toBe("LN-2004");
    expect(followUps[0].nextAction).toBe("Schedule a call this week; discuss a revised plan.");
    expect(lastCall(fetchMock).url).toBe("/api/follow-ups?loan_id=LN-2004");
  });
});

const lowAppraisalApplication = (warnings?: string[]) => ({
  id: "ZT-1008", applicant_name: "Test Borrower", phone: "+251 900 000 000",
  email: "test@example.com", monthly_income: 50000, requested_amount: 1000000,
  down_payment: 250000, property_value: 1000000, property_type: "Workshop",
  location: "Addis Ababa", term_years: 10, annual_rate_pct: 12,
  status: "Ready to decide", created_at: "2026-12-04", decision: null,
  documents: [], notes: [], appraisal_id: "APR-09",
  ...(warnings === undefined ? {} : { warnings }),
});

describe("getApplication — decision warnings (Cycle 10)", () => {
  it("maps the server's warnings list onto Application.warnings", async () => {
    mockJson({
      application: lowAppraisalApplication([
        "Appraised value (ETB 800,000) is below the requested amount (ETB 1,000,000)",
        "Loan-to-value against the appraised value is 93.8%, above the product cap of 80%",
      ]),
    });
    const app = await getApplication("ZT-1008");
    expect(app.warnings).toEqual([
      "Appraised value (ETB 800,000) is below the requested amount (ETB 1,000,000)",
      "Loan-to-value against the appraised value is 93.8%, above the product cap of 80%",
    ]);
  });

  it("treats a missing warnings field as an empty list (local seed / older responses)", async () => {
    mockJson({ application: lowAppraisalApplication() });
    const app = await getApplication("ZT-1008");
    expect(app.warnings).toEqual([]);
  });
});

describe("getApplication — document validation notice", () => {
  it("maps the synthetic demo mode and notice from the API", async () => {
    mockJson({ application: {
      ...lowAppraisalApplication(),
      documents: [{
        id: "id", label: "Identification", required: true, complete: false,
        stage: "submitted", validation_mode: "synthetic_demo",
        validation_notice: "DEMO: Synthetic result only; this is not a real AI check.",
      }],
    } });
    const app = await getApplication("ZT-1008");
    expect(app.documents[0].validationMode).toBe("synthetic_demo");
    expect(app.documents[0].validationNotice).toBe(
      "DEMO: Synthetic result only; this is not a real AI check.",
    );
  });
});

describe("mergeNotesAndFollowUps — one combined list, newest first", () => {
  const note = {
    id: "n-2004-1",
    text: "Income drop reported. Needs a repayment conversation before next due date.",
    nextAction: "Schedule a call this week; discuss a revised plan.",
    createdAt: "2026-12-02", author: "Officer",
  };
  const mirrorFollowUp = {
    id: "FU-01", loanId: "LN-2004",
    text: "Income drop reported. Needs a repayment conversation before next due date.",
    nextAction: "Schedule a call this week; discuss a revised plan.",
    createdAt: "2026-12-02", author: "Officer",
  };

  it("shows a follow-up that mirrors a note once, as the note", () => {
    const merged = mergeNotesAndFollowUps([note], [mirrorFollowUp]);
    expect(merged).toHaveLength(1);
    expect(merged[0].kind).toBe("Note");
    expect(merged[0].nextAction).toBe("Schedule a call this week; discuss a revised plan.");
  });

  it("falls back to the follow-up's next action when the note has none", () => {
    const merged = mergeNotesAndFollowUps([{ ...note, nextAction: "" }], [mirrorFollowUp]);
    expect(merged).toHaveLength(1);
    expect(merged[0].nextAction).toBe("Schedule a call this week; discuss a revised plan.");
  });

  it("keeps a follow-up with no matching note, newest first", () => {
    const extra = {
      id: "FU-09", loanId: "LN-2004",
      text: "Borrower sent updated bank statements.", nextAction: "Review statements.",
      createdAt: "2026-12-03", author: "Officer",
    };
    const merged = mergeNotesAndFollowUps([note], [mirrorFollowUp, extra]);
    expect(merged).toHaveLength(2);
    expect(merged[0].kind).toBe("Follow-up");
    expect(merged[0].text).toBe("Borrower sent updated bank statements.");
    expect(merged[1].kind).toBe("Note");
  });
});

describe("mapNote — embedded notes use camelCase nextAction (Cycle 10)", () => {
  it("reads the note's own nextAction from GET /api/loans, not just snake_case", async () => {
    mockJson({
      loans: [{
        id: "LN-2004", application_id: "ZT-1002", borrower_name: "Hanna Girma",
        principal: 900000, annual_rate_pct: 12, term_years: 12,
        start_date: "2026-08-01", monthly_payment: 11388,
        payments: [], watchlist: "Red", sector: "Manufacturing", grace_years: 1,
        watch_reasons: [], notes: [{
          id: "n-2004-1",
          text: "Income drop reported. Needs a repayment conversation before next due date.",
          nextAction: "Schedule a call this week; discuss a revised plan.",
          created_at: "2026-12-02", author: "Officer",
        }],
      }],
    });
    const loans = await getLoans();
    expect(loans[0].notes[0].nextAction).toBe("Schedule a call this week; discuss a revised plan.");
  });
});

describe("getFollowUps — client-side loan filter stays as a defence (Cycle 11)", () => {
  it("keeps only this loan's follow-ups when a loan is requested", async () => {
    mockJson({
      follow_ups: [
        { id: "FU-01", loan_id: "LN-2004", application_id: null, text: "Income drop.", next_action: "Schedule a call.", created_at: "2026-12-02", author: "Officer", done: false },
        { id: "FU-02", loan_id: "LN-2002", application_id: null, text: "Salary delayed.", next_action: "Call again.", created_at: "2026-12-01", author: "Officer", done: false },
        { id: "FU-03", loan_id: null, application_id: "ZT-1002", text: "Waiting on documents.", next_action: "Call applicant.", created_at: "2026-12-01", author: "Officer", done: false },
      ],
    });
    const followUps = await getFollowUps("LN-2004");
    expect(followUps.map((f) => f.id)).toEqual(["FU-01"]);
  });

  it("returns everything when no loan filter is given (early-warning page)", async () => {
    mockJson({
      follow_ups: [
        { id: "FU-01", loan_id: "LN-2004", application_id: null, text: "Income drop.", next_action: "Schedule a call.", created_at: "2026-12-02", author: "Officer", done: false },
        { id: "FU-02", loan_id: "LN-2002", application_id: null, text: "Salary delayed.", next_action: "Call again.", created_at: "2026-12-01", author: "Officer", done: false },
      ],
    });
    expect((await getFollowUps()).map((f) => f.id)).toEqual(["FU-01", "FU-02"]);
  });
});

describe("application product link (Cycle 12)", () => {
  const baseInput = {
    applicantName: "Test Borrower", phone: "+251 900 000 000", email: "test@example.com",
    monthlyIncome: 50000, requestedAmount: 1000000, downPayment: 250000,
    propertyValue: 1000000, propertyType: "Workshop", location: "Addis Ababa",
    termYears: 10, annualRatePct: 12,
  };
  const serverApplication = (productId?: string | null) => ({
    ...lowAppraisalApplication(),
    ...(productId === undefined ? {} : { product_id: productId }),
  });

  it("maps product_id onto Application.productId", async () => {
    mockJson({ application: serverApplication("PRD-PROJECT") });
    const app = await getApplication("ZT-1008");
    expect(app.productId).toBe("PRD-PROJECT");
  });

  it("treats a missing or null product_id as no linked product", async () => {
    mockJson({ application: serverApplication() });
    expect((await getApplication("ZT-1008")).productId).toBeUndefined();
    mockJson({ application: serverApplication(null) });
    expect((await getApplication("ZT-1008")).productId).toBeUndefined();
  });

  it("sends product_id when a product was selected", async () => {
    const fetchMock = mockJson({ application: serverApplication("PRD-PROJECT") });
    await createApplication({ ...baseInput, productId: "PRD-PROJECT" });
    const body = JSON.parse(String(lastCall(fetchMock).init.body));
    expect(body.product_id).toBe("PRD-PROJECT");
  });

  it("sends no product_id key when no product was selected", async () => {
    const fetchMock = mockJson({ application: serverApplication() });
    await createApplication(baseInput);
    const body = JSON.parse(String(lastCall(fetchMock).init.body));
    expect("product_id" in body).toBe(false);
  });

  it("PATCH sends product_id, including null to unlink", async () => {
    const fetchMock = mockJson({ application: serverApplication("PRD-SME") });
    await updateApplication("ZT-1008", { productId: "PRD-SME" });
    expect(JSON.parse(String(lastCall(fetchMock).init.body)).product_id).toBe("PRD-SME");
    const fetchMock2 = mockJson({ application: serverApplication(null) });
    await updateApplication("ZT-1008", { productId: null });
    expect(JSON.parse(String(lastCall(fetchMock2).init.body)).product_id).toBeNull();
  });

  it("getProduct fetches GET /api/products/{id} and maps snake_case", async () => {
    const fetchMock = mockJson({
      product: {
        id: "PRD-PROJECT", name: "Project / Investment Loan", description: "Long-term finance.",
        min_rate_pct: 7, max_rate_pct: 13, max_ltv_pct: 80, max_term_years: 20,
        min_monthly_income: 15000, max_amount: 50000000, active: true,
        sector: "Manufacturing", grace_years: 3, equity_pct: 25,
      },
    });
    const p = await getProduct("PRD-PROJECT");
    expect(lastCall(fetchMock).url).toBe("/api/products/PRD-PROJECT");
    expect(p.name).toBe("Project / Investment Loan");
    expect(p.maxLtvPct).toBe(80);
  });
});

describe("isUnreachable — the demo-fallback classifier (Cycle 14)", () => {
  it("is true only when no HTTP response came back", () => {
    // request() turns a failed fetch into ApiError status 0.
    expect(isUnreachable(new ApiError(0, "Cannot reach the server"))).toBe(true);
    // A raw fetch throws a TypeError when the server is unreachable.
    expect(isUnreachable(new TypeError("fetch failed"))).toBe(true);
  });

  it("is false for any HTTP status — the server answered and rejected the request", () => {
    expect(isUnreachable(new ApiError(400, "Bad request"))).toBe(false);
    expect(isUnreachable(new ApiError(404, "Not found"))).toBe(false);
    expect(isUnreachable(new ApiError(409, "Conflict"))).toBe(false);
    expect(isUnreachable(new ApiError(422, "A loan already exists for this application"))).toBe(false);
    expect(isUnreachable(new ApiError(500, "Server error"))).toBe(false);
    expect(isUnreachable(new Error("Backend rejected the settings"))).toBe(false);
    expect(isUnreachable(null)).toBe(false);
    expect(isUnreachable(undefined)).toBe(false);
  });

  it("request() maps a network failure to ApiError status 0 and a 422 to ApiError 422 with the detail", async () => {
    global.fetch = jest.fn(async () => {
      throw new TypeError("fetch failed");
    }) as unknown as typeof fetch;
    await expect(getLoans()).rejects.toMatchObject({ status: 0 });
    global.fetch = jest.fn(async () => ({
      ok: false,
      status: 422,
      json: async () => ({ detail: "A loan already exists for this application" }),
    })) as unknown as typeof fetch;
    await expect(getLoans()).rejects.toMatchObject({
      status: 422,
      message: "A loan already exists for this application",
    });
  });
});

describe("getDashboardStats / getReportsSummary — live cash disbursed vs booked principal (Cycle 24)", () => {
  // The two disbursed figures are different on purpose and must
  // never share a field or a label: total_disbursed_etb is live
  // cash actually disbursed (sum of Disbursed tranches, ETB 600,000
  // at seed); total_disbursed is the static seeded reports' BOOKED
  // principal (ETB 5,400,000 at seed). These tests pin the mapping
  // so a page can never show one under the other's label.
  const statsBody = {
    applications_waiting: 5, decisions_ready: 2, appraisals_pending: 1,
    loans_at_risk: 2, total_loans: 4, portfolio_etb: 4300000,
    total_disbursed_etb: 600000, missed_payments: 2, due_today: 1,
  };
  const summaryBody = {
    stats: statsBody,
    reports: [
      { id: "RPT-NOV", title: "Monthly lending report — November 2026", period: "2026-11", total_applications: 4, approved: 1, total_disbursed: 1100000, missed_payments: 1, at_risk_loans: 2 },
      { id: "RPT-OCT", title: "Monthly lending report — October 2026", period: "2026-10", total_applications: 0, approved: 0, total_disbursed: 900000, missed_payments: 1, at_risk_loans: 1 },
      { id: "RPT-Q4", title: "Quarterly portfolio report — Q4 2026 (to date)", period: "2026-Q4", total_applications: 6, approved: 1, total_disbursed: 3400000, missed_payments: 3, at_risk_loans: 2 },
    ],
    total_disbursed: 5400000,
    total_disbursed_etb: 600000,
  };

  it("getDashboardStats maps snake_case and keeps the live cash figure separate from the booked portfolio", async () => {
    const fetchMock = mockJson(statsBody);
    const s = await getDashboardStats();
    expect(lastCall(fetchMock).url).toBe("/api/dashboard/stats");
    expect(s.applicationsWaiting).toBe(5);
    expect(s.decisionsReady).toBe(2);
    expect(s.appraisalsPending).toBe(1);
    expect(s.loansAtRisk).toBe(2);
    expect(s.totalLoans).toBe(4);
    expect(s.portfolioEtb).toBe(4300000);
    expect(s.totalDisbursedEtb).toBe(600000);
    expect(s.missedPayments).toBe(2);
    expect(s.dueToday).toBe(1);
    // The cash figure is not the portfolio: 600,000 disbursed of
    // 4,300,000 booked principal.
    expect(s.totalDisbursedEtb).toBeLessThan(s.portfolioEtb);
  });

  it("getReportsSummary maps both disbursed totals to differently-named fields", async () => {
    const fetchMock = mockJson(summaryBody);
    const s = await getReportsSummary();
    expect(lastCall(fetchMock).url).toBe("/api/reports/summary");
    expect(s.totalDisbursedEtb).toBe(600000);
    expect(s.totalDisbursedBookedEtb).toBe(5400000);
    expect(s.totalDisbursedEtb).not.toBe(s.totalDisbursedBookedEtb);
    expect(s.stats.totalDisbursedEtb).toBe(600000);
    expect(s.stats.portfolioEtb).toBe(4300000);
    expect(s.reports).toHaveLength(3);
    expect(s.reports[0].totalDisbursed).toBe(1100000);
    expect(s.reports.map((r) => r.totalDisbursed).reduce((a, b) => a + b, 0)).toBe(5400000);
  });

  it("getReportsSummary keeps the per-report booked figure equal to the booked total", async () => {
    mockJson(summaryBody);
    const s = await getReportsSummary();
    expect(s.totalDisbursedBookedEtb).toBe(
      s.reports.reduce((sum, r) => sum + r.totalDisbursed, 0),
    );
  });
});

describe("addLoanNote / addApplicationNote — a 404 rejects with the server detail (Cycle 19)", () => {
  // The notes endpoints 404 on an unknown parent (like POST
  // /api/follow-ups since backend Cycle 18). The client must surface
  // that rejection — ApiError with status 404 and the server's
  // detail — so the store can return { ok: false } and the form can
  // show the error and keep the typed text, instead of the note
  // silently vanishing or appearing saved.
  function mockHttpError(status: number, detail: string) {
    const fetchMock = jest.fn(async () => ({
      ok: false,
      status,
      json: async () => ({ detail }),
    }));
    global.fetch = fetchMock as unknown as typeof fetch;
    return fetchMock;
  }

  it("addLoanNote POSTs to /api/loans/{id}/notes and rejects on a 404", async () => {
    const fetchMock = mockHttpError(404, "Loan not found");
    await expect(
      addLoanNote("LN-9999", "Called the borrower", "Ring again tomorrow", "Officer"),
    ).rejects.toMatchObject({ status: 404, message: "Loan not found" });
    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("/api/loans/LN-9999/notes");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({
      text: "Called the borrower",
      next_action: "Ring again tomorrow",
      author: "Officer",
    });
  });

  it("addApplicationNote POSTs to /api/applications/{id}/notes and rejects on a 404", async () => {
    const fetchMock = mockHttpError(404, "Application not found");
    await expect(
      addApplicationNote("ZT-9999", "Asked for the ESIA", "Chase the ESIA", "Officer"),
    ).rejects.toMatchObject({ status: 404, message: "Application not found" });
    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("/api/applications/ZT-9999/notes");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({
      text: "Asked for the ESIA",
      next_action: "Chase the ESIA",
      author: "Officer",
    });
  });
});

describe("notifications — live mapping, read and read-all (Cycle 25)", () => {
  // The notifications page used to show only the seeded demo list
  // with a fire-and-forget mark-read: the backend (Cycle 24) creates
  // one unread notification per decision, booking and missed payment,
  // readable via GET /api/notifications, with POST
  // /api/notifications/{id}/read and POST /api/notifications/read-all.
  // These tests pin the client mapping and the two write calls, plus
  // the newest-first ordering the page renders (the server lists
  // oldest first, so the raw list buries the newest event).
  const seedBody = {
    notifications: [
      { id: "NT-01", title: "Decision ready: Abebe Tesfaye", body: "ZT-1001 has complete documents.", created_at: "2026-12-03", read: false, href: "/applications/ZT-1001" },
      { id: "NT-02", title: "Payment missed: Hanna Girma", body: "LN-2004 missed a second payment.", created_at: "2026-12-02", read: false, href: "/loans/LN-2004" },
      { id: "NT-03", title: "Appraisal in progress: Hanna Girma", body: "APR-02 has a stale comparable.", created_at: "2026-11-30", read: true, href: "/appraisals/APR-02" },
      { id: "NT-04", title: "New application: Yonas Haile", body: "ZT-1005 arrived.", created_at: "2026-12-03", read: true, href: "/applications/ZT-1005" },
    ],
    unread: 2,
  };

  it("getNotifications maps snake_case and keeps href and read state", async () => {
    const fetchMock = mockJson(seedBody);
    const list = await getNotifications();
    expect(lastCall(fetchMock).url).toBe("/api/notifications");
    expect(list).toHaveLength(4);
    expect(list[0]).toEqual({
      id: "NT-01", title: "Decision ready: Abebe Tesfaye",
      body: "ZT-1001 has complete documents.", createdAt: "2026-12-03",
      read: false, href: "/applications/ZT-1001",
    });
    expect(list[2].read).toBe(true);
    // Every row links somewhere — a notification with no href would
    // render a dead link on the page.
    expect(list.every((n) => n.href.startsWith("/"))).toBe(true);
    expect(countUnread(list)).toBe(2);
  });

  it("getNotifications defaults a missing body/href to an empty string, never undefined", async () => {
    mockJson({ notifications: [{ id: "NT-05", title: "Application approved: Test", created_at: "2026-12-04", read: false }], unread: 1 });
    const list = await getNotifications();
    expect(list[0].body).toBe("");
    expect(list[0].href).toBe("");
  });

  it("markNotificationRead POSTs to /api/notifications/{id}/read and maps the updated row", async () => {
    const fetchMock = mockJson({
      notification: { id: "NT-05", title: "Application approved: Cycle 25 Tester", body: "ZT-1010 approved.", created_at: "2026-12-04", read: true, href: "/applications/ZT-1010" },
    });
    const n = await markNotificationRead("NT-05");
    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("/api/notifications/NT-05/read");
    expect(init.method).toBe("POST");
    expect(n).toEqual({
      id: "NT-05", title: "Application approved: Cycle 25 Tester",
      body: "ZT-1010 approved.", createdAt: "2026-12-04",
      read: true, href: "/applications/ZT-1010",
    });
  });

  it("markNotificationRead rejects with the server detail on a 404", async () => {
    const fetchMock = jest.fn(async () => ({
      ok: false, status: 404, json: async () => ({ detail: "Notification not found" }),
    }));
    global.fetch = fetchMock as unknown as typeof fetch;
    await expect(markNotificationRead("NT-99")).rejects.toMatchObject({ status: 404, message: "Notification not found" });
  });

  it("markAllNotificationsRead POSTs to /api/notifications/read-all and maps the returned list", async () => {
    const fetchMock = mockJson({
      notifications: seedBody.notifications.map((n) => ({ ...n, read: true })),
    });
    const list = await markAllNotificationsRead();
    const { url, init } = lastCall(fetchMock);
    expect(url).toBe("/api/notifications/read-all");
    expect(init.method).toBe("POST");
    expect(list).toHaveLength(4);
    expect(countUnread(list)).toBe(0);
    expect(list.every((n) => n.read)).toBe(true);
  });

  it("sortNotificationsNewestFirst puts the newest event on top, id descending on a same-day tie", () => {
    const list: NotificationItem[] = seedBody.notifications.map((n) => ({
      id: n.id, title: n.title, body: n.body, createdAt: n.created_at, read: n.read, href: n.href,
    }));
    const sorted = sortNotificationsNewestFirst(list);
    // NT-01 and NT-04 share 2026-12-03: the higher id comes first.
    expect(sorted.map((n) => n.id)).toEqual(["NT-04", "NT-01", "NT-02", "NT-03"]);
    // The input is not mutated — the store's list keeps server order.
    expect(list.map((n) => n.id)).toEqual(["NT-01", "NT-02", "NT-03", "NT-04"]);
  });

  it("sortNotificationsNewestFirst puts a just-created notification first", () => {
    const list: NotificationItem[] = [
      { id: "NT-01", title: "Old", body: "", createdAt: "2026-12-03", read: false, href: "/applications/ZT-1001" },
      { id: "NT-05", title: "Application approved: Cycle 25 Tester", body: "ZT-1010 approved.", createdAt: "2026-12-04", read: false, href: "/applications/ZT-1010" },
    ];
    expect(sortNotificationsNewestFirst(list)[0].id).toBe("NT-05");
    expect(countUnread(list)).toBe(2);
  });

  it("countUnread is 0 for an empty or all-read list", () => {
    expect(countUnread([])).toBe(0);
    expect(countUnread([
      { id: "NT-01", title: "T", body: "", createdAt: "2026-12-03", read: true, href: "/applications/ZT-1001" },
    ])).toBe(0);
  });
});
