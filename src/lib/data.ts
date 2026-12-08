// DEMO DATA — fictional people, fictional amounts, for demonstration only.
// No real people, no real applications, no real property or payment data.

import type { Appraisal, Application, Loan } from "./types";
import { amortisingPayment, graceInterestOnlyPayment, monthlyPayment, round2 } from "./loan-math";

function docs(
  complete: string[],
): Application["documents"] {
  const all = [
    { id: "id", label: "Promoter ID & business registration" },
    { id: "income", label: "Feasibility study & business plan" },
    { id: "bank", label: "Financial projections (3 years) & bank statements" },
    { id: "title", label: "Collateral documents (title / machinery)" },
    { id: "photo", label: "Environmental & Social Impact Assessment (ESIA)" },
  ];
  return all.map((d) => ({
    ...d,
    required: true,
    complete: complete.includes(d.id),
  }));
}

export const DEMO_APPLICATIONS: Application[] = [
  {
    id: "ZT-1001",
    applicantName: "Abebe Tesfaye",
    phone: "+251 911 000 101",
    email: "abebe.demo@example.et",
    monthlyIncome: 85000,
    requestedAmount: 1200000,
    downPayment: 300000,
    propertyValue: 1500000,
    propertyType: "Agro-processing — teff flour mill",
    location: "Bole, Addis Ababa",
    sector: "Agro-processing",
    projectName: "Abebe Flour Mill — teff processing",
    graceYears: 1,
    collateral: "Mill machinery + site lease",
    milestones: ["Site prepared", "Machinery installed", "Production started"],
    termYears: 15,
    annualRatePct: 12,
    status: "Ready to decide",
    createdAt: "2026-11-20",
    documents: docs(["id", "income", "bank", "title", "photo"]),
    notes: [
      {
        id: "n-1001-1",
        text: "Repeat borrower: already repaying loan LN-2002 in good standing apart from one delayed payment. This is a top-up request for a second project line.",
        nextAction: "Check LN-2002 payment history before deciding.",
        createdAt: "2026-11-28",
        author: "Officer",
      },
    ],
    appraisalId: "APR-01",
    productId: "PRD-PROJECT",
  },
  {
    id: "ZT-1002",
    applicantName: "Hanna Girma",
    phone: "+251 922 000 102",
    email: "hanna.demo@example.et",
    monthlyIncome: 62000,
    requestedAmount: 880000,
    downPayment: 220000,
    propertyValue: 1100000,
    propertyType: "Manufacturing — garment workshop",
    location: "CMC, Addis Ababa",
    sector: "Manufacturing",
    projectName: "Hanna Garment Workshop",
    graceYears: 1,
    collateral: "Sewing machinery + workshop lease",
    milestones: ["Workshop fitted", "Machinery installed", "First orders delivered"],
    termYears: 12,
    annualRatePct: 12,
    status: "Missing docs",
    createdAt: "2026-11-28",
    documents: docs(["id", "income"]),
    notes: [
      {
        id: "n-1002-0",
        text: "Repeat borrower: already repaying loan LN-2004, which is on the Red watchlist. Treat this new request with extra care.",
        nextAction: "Review LN-2004 early-warning notes before any decision.",
        createdAt: "2026-11-29",
        author: "Officer",
      },
      {
        id: "n-1002-1",
        text: "Waiting on financial projections and collateral documents.",
        nextAction: "Call applicant on Monday to chase documents.",
        createdAt: "2026-12-01",
        author: "Officer",
      },
    ],
    appraisalId: "APR-02",
    productId: "PRD-PROJECT",
  },
  {
    id: "ZT-1003",
    applicantName: "Dawit Alemu",
    phone: "+251 933 000 103",
    email: "dawit.demo@example.et",
    monthlyIncome: 45000,
    requestedAmount: 720000,
    downPayment: 180000,
    propertyValue: 900000,
    propertyType: "Commercial agriculture — irrigated wheat farm",
    location: "Adama, Oromia",
    sector: "Commercial agriculture",
    projectName: "Dawit Irrigated Wheat Farm",
    graceYears: 2,
    collateral: "Farm land lease + irrigation equipment",
    milestones: ["Land prepared", "Irrigation installed", "First harvest"],
    termYears: 10,
    annualRatePct: 13,
    status: "New",
    createdAt: "2026-12-02",
    documents: docs(["id"]),
    notes: [
      {
        id: "n-1003-1",
        text: "Equity is 20% of project cost (ETB 180,000 of ETB 900,000). Note: DBE's credit policy guide sets a minimum equity capital of ETB 7.5 million for large-scale irrigable / rain-fed farms, so this farm is below that threshold — confirm the right channel (SME / lease) before appraisal.",
        nextAction: "Check with the branch whether this goes through the SME/lease channel.",
        createdAt: "2026-12-03",
        author: "Officer",
      },
    ],
  },
  {
    id: "ZT-1004",
    applicantName: "Selam Bekele",
    phone: "+251 944 000 104",
    email: "selam.demo@example.et",
    monthlyIncome: 120000,
    requestedAmount: 2000000,
    downPayment: 600000,
    propertyValue: 2600000,
    propertyType: "Agro-processing — edible oil plant",
    location: "Piassa, Addis Ababa",
    sector: "Agro-processing",
    projectName: "Selam Edible Oil Plant",
    graceYears: 1,
    collateral: "Processing plant + warehouse receipts",
    milestones: ["Plant built", "Machinery commissioned", "Production started"],
    termYears: 20,
    annualRatePct: 11,
    status: "Ready to decide",
    createdAt: "2026-11-15",
    documents: docs(["id", "income", "bank", "title", "photo"]),
    notes: [
      {
        id: "n-1004-1",
        text: "Repeat borrower: already repaying loan LN-2003 with no missed payments. This is a top-up request for plant expansion.",
        nextAction: "Confirm shop income covers both loans.",
        createdAt: "2026-11-20",
        author: "Officer",
      },
    ],
    appraisalId: "APR-03",
    productId: "PRD-PROJECT",
  },
  {
    id: "ZT-1005",
    applicantName: "Yonas Haile",
    phone: "+251 955 000 105",
    email: "yonas.demo@example.et",
    monthlyIncome: 38000,
    requestedAmount: 490000,
    downPayment: 90000,
    propertyValue: 580000,
    propertyType: "SME lease — bakery equipment",
    location: "Hawassa, Sidama",
    sector: "Manufacturing (SME)",
    projectName: "Yonas Bakery — equipment lease",
    graceYears: 0,
    collateral: "Leased bakery equipment",
    milestones: ["Equipment delivered", "Bakery opened"],
    termYears: 7,
    annualRatePct: 13,
    status: "New",
    createdAt: "2026-12-03",
    productId: "PRD-LEASE",
    documents: docs([]),
    notes: [
      {
        id: "n-1005-1",
        text: "Bakery equipment lease: 7-year term and 13% rate sit inside the demo lease product limits (max 7 years) and the equity share is 15.5% of project cost, above the 15% lease minimum. Rates set by DBE policy and confirmed with DBE at immersion (the demo uses illustrative rates only).",
        nextAction: "Collect the five required documents before appraisal.",
        createdAt: "2026-12-03",
        author: "Officer",
      },
    ],
  },
  {
    id: "ZT-1006",
    applicantName: "Meron Tadesse",
    phone: "+251 966 000 106",
    email: "meron.demo@example.et",
    monthlyIncome: 95000,
    requestedAmount: 1500000,
    downPayment: 400000,
    propertyValue: 1900000,
    propertyType: "Manufacturing — metal works",
    location: "Bahir Dar, Amhara",
    sector: "Manufacturing",
    projectName: "Meron Metal Works",
    graceYears: 1,
    collateral: "Workshop + machinery",
    milestones: ["Workshop built", "Machinery installed", "Production started"],
    termYears: 15,
    annualRatePct: 12,
    status: "Decided",
    createdAt: "2026-11-10",
    productId: "PRD-PROJECT",
    decision: {
      outcome: "Approved",
      note: "All documents complete, LTV within limit, appraisal supports value.",
      decidedAt: "2026-11-25",
      decidedBy: "Officer",
    },
    documents: docs(["id", "income", "bank", "title", "photo"]),
    notes: [],
  },
];

export const DEMO_APPRAISALS: Appraisal[] = [
  {
    id: "APR-01",
    applicationId: "ZT-1001",
    propertyType: "Agro-processing plant",
    location: "Bole, Addis Ababa",
    sizeSqm: 180,
    condition: "Good",
    comparables: [
      { id: "c1", address: "Bole, Mill A (demo)", saleDate: "2026-08-15", price: 1480000, distanceKm: 0.8 },
      { id: "c2", address: "Bole, Mill B (demo)", saleDate: "2026-09-02", price: 1520000, distanceKm: 1.4 },
      { id: "c3", address: "Bole, Mill C (demo)", saleDate: "2026-10-10", price: 1460000, distanceKm: 2.1 },
    ],
    estimatedValue: 1500000,
    basis: "Comparable sales (3 recent sales nearby)",
    valuationDate: "2026-11-28",
    confidence: "High",
    status: "Done",
  },
  {
    id: "APR-02",
    applicationId: "ZT-1002",
    propertyType: "Garment workshop",
    location: "CMC, Addis Ababa",
    sizeSqm: 95,
    condition: "Good",
    comparables: [
      { id: "c4", address: "CMC, Workshop A (demo)", saleDate: "2026-07-20", price: 1050000, distanceKm: 0.5 },
      { id: "c5", address: "CMC, Workshop B (demo)", saleDate: "2026-03-05", price: 980000, distanceKm: 1.1 },
    ],
    estimatedValue: 1100000,
    basis: "Comparable sales (2 sales; one older than 6 months)",
    valuationDate: "2026-11-30",
    confidence: "Medium",
    status: "In progress",
  },
  {
    id: "APR-03",
    applicationId: "ZT-1004",
    propertyType: "Edible oil plant",
    location: "Piassa, Addis Ababa",
    sizeSqm: 120,
    condition: "Fair",
    comparables: [
      { id: "c6", address: "Piassa, Plant A (demo)", saleDate: "2026-09-18", price: 2550000, distanceKm: 0.3 },
      { id: "c7", address: "Piassa, Plant B (demo)", saleDate: "2026-10-01", price: 2620000, distanceKm: 0.9 },
    ],
    estimatedValue: 2600000,
    basis: "Comparable sales (2 recent sales nearby)",
    valuationDate: "2026-11-22",
    confidence: "High",
    status: "Done",
  },
];

/**
 * Seeded first-6-months payment rows. Grace months are interest-only:
 * the amount is principal x monthly rate and the row is flagged
 * interestOnly — never the post-grace amortising amount. Only once the
 * grace window ends does a row carry the post-grace payment (the same
 * figure the sizer shows and the store uses when booking a loan
 * locally). All four demo loans have a 1-year grace period, so all six
 * seeded rows of each loan are interest-only; the loan's monthlyPayment
 * field stays the post-grace figure, labelled as such where it is shown.
 */
export function loanPayments(
  loanId: string,
  principal: number,
  rate: number,
  years: number,
  startDate: string,
  statuses: ("Paid" | "Missed" | "Upcoming" | "Due")[],
  graceYears = 0,
) {
  const postGraceAmount = Math.round(amortisingPayment(principal, rate, years, graceYears));
  const interestOnlyAmount = Math.round(graceInterestOnlyPayment(principal, rate));
  const graceMonths = Math.min(Math.max(0, Math.round(graceYears * 12)), statuses.length);
  const start = new Date(startDate + "T00:00:00");
  return statuses.map((status, i) => {
    const d = new Date(start);
    d.setMonth(d.getMonth() + i);
    const interestOnly = i < graceMonths;
    return {
      id: `${loanId}-P${i + 1}`,
      dueDate: d.toISOString().slice(0, 10),
      amount: interestOnly ? interestOnlyAmount : postGraceAmount,
      status,
      interestOnly,
      ...(status === "Paid" ? { paidDate: d.toISOString().slice(0, 10) } : {}),
    };
  });
}

export const DEMO_LOANS: Loan[] = [
  {
    id: "LN-2001",
    applicationId: "ZT-1006",
    borrowerName: "Meron Tadesse",
    // Financed principal (Cycle 4): ZT-1006 asked ETB 1,500,000 with
    // ETB 400,000 equity, so the loan is ETB 1,100,000 — not the gross
    // ETB 1,500,000 the seed used to carry. Same rule as the sizer and
    // the local booking in the store (see financedPrincipal()).
    principal: 1100000,
    annualRatePct: 12,
    termYears: 15,
    startDate: "2026-11-25",
    monthlyPayment: Math.round(amortisingPayment(1100000, 12, 15, 1)),
    payments: loanPayments("LN-2001", 1100000, 12, 15, "2026-11-25", ["Paid", "Due", "Upcoming", "Upcoming", "Upcoming", "Upcoming"], 1),
    sector: "Manufacturing",
    graceYears: 1,
    // Tranche wording, matching the backend seed and the milestones:
    // 1 of 3 tranches disbursed (ETB 600,000), 1 verified, 1 pending.
    // The old "Stage 3 of 3 — fully disbursed" was wrong on both counts.
    // The backend seed's milestones were rescaled to the same financed
    // principal in Backend Cycle 4 (600k + 300k + 200k = ETB 1,100,000).
    disbursementStage: "Tranche 1 of 3 disbursed (1 verified, 1 pending) — ETB 600,000 of ETB 1,100,000",
    watchlist: "Green",
    watchReasons: [],
    notes: [],
  },
  {
    id: "LN-2002",
    applicationId: "ZT-1001",
    borrowerName: "Abebe Tesfaye",
    // Financed principal (Cycle 4): ZT-1001 asked ETB 1,200,000 with
    // ETB 300,000 equity, so the loan is ETB 900,000 — not the gross
    // ETB 1,200,000. (This is also the ETB 900,000 the sizer shows for
    // Abebe's current ask.)
    principal: 900000,
    annualRatePct: 12,
    termYears: 15,
    startDate: "2026-10-01",
    monthlyPayment: Math.round(amortisingPayment(900000, 12, 15, 1)),
    payments: loanPayments("LN-2002", 900000, 12, 15, "2026-10-01", ["Paid", "Missed", "Due", "Upcoming", "Upcoming", "Upcoming"], 1),
    sector: "Agro-processing",
    graceYears: 1,
    // No disbursement stage claimed: no tranche data exists for this loan
    // (the backend seeds tranches only for LN-2001). The old "Stage 2 of
    // 3 — machinery delivered" mixed up project milestones with tranches.
    watchlist: "Amber",
    watchReasons: ["One missed payment (Nov 2026)"],
    notes: [
      {
        id: "n-2002-1",
        text: "Borrower says salary was delayed; promised to catch up this month.",
        nextAction: "Call again in 7 days if still unpaid.",
        createdAt: "2026-12-01",
        author: "Officer",
      },
    ],
  },
  {
    id: "LN-2003",
    applicationId: "ZT-1004",
    borrowerName: "Selam Bekele",
    // Financed principal (Cycle 4): ZT-1004 asked ETB 2,000,000 with
    // ETB 600,000 equity, so the loan is ETB 1,400,000 — not the gross
    // ETB 2,000,000.
    principal: 1400000,
    annualRatePct: 11,
    termYears: 20,
    startDate: "2026-09-01",
    monthlyPayment: Math.round(amortisingPayment(1400000, 11, 20, 1)),
    payments: loanPayments("LN-2003", 1400000, 11, 20, "2026-09-01", ["Paid", "Paid", "Paid", "Due", "Upcoming", "Upcoming"], 1),
    sector: "Agro-processing",
    graceYears: 1,
    // No disbursement stage claimed: no tranche data exists for this loan.
    // The old "Stage 3 of 3 — fully disbursed" was unverified.
    watchlist: "Green",
    watchReasons: [],
    notes: [],
  },
  {
    id: "LN-2004",
    applicationId: "ZT-1002",
    borrowerName: "Hanna Girma",
    // ETB 900,000 is kept as-is: this loan predates its linked application
    // (started 2026-08-01; ZT-1002 was created 2026-11-28 as a new top-up
    // request from the same borrower), so ZT-1002 is not the application
    // this loan was booked from — its origin application is not in the
    // demo set, and its principal is historical, not derived from
    // ZT-1002's ETB 880,000 ask (which would give ETB 660,000).
    principal: 900000,
    annualRatePct: 12,
    termYears: 12,
    startDate: "2026-08-01",
    monthlyPayment: Math.round(amortisingPayment(900000, 12, 12, 1)),
    payments: loanPayments("LN-2004", 900000, 12, 12, "2026-08-01", ["Paid", "Missed", "Missed", "Due", "Upcoming", "Upcoming"], 1),
    sector: "Manufacturing",
    graceYears: 1,
    // No disbursement stage claimed: no tranche data exists for this loan.
    // (Production delay is already recorded as a watch reason below.)
    watchlist: "Red",
    watchReasons: [
      "Two missed payments",
      "Income drop entered manually: borrower reports reduced hours",
      "Production delayed: machinery delivered, first orders not yet delivered",
    ],
    notes: [
      {
        id: "n-2004-1",
        text: "Income drop reported. Needs a repayment conversation before next due date.",
        nextAction: "Schedule a call this week; discuss a revised plan.",
        createdAt: "2026-12-02",
        author: "Officer",
      },
    ],
  },
];

export const DEMO_PRODUCTS: import("./types").LoanProduct[] = [
  { id: "PRD-PROJECT", name: "Project / Investment Loan", description: "Long-term finance for fixed assets — land, civil works, plant and machinery — in DBE priority sectors. Disbursed in stages against project milestones, with a grace period during construction.", minRatePct: 7, maxRatePct: 13, maxLtvPct: 80, maxTermYears: 20, minMonthlyIncome: 15000, maxAmount: 50000000, active: true, sector: "Manufacturing, agro-processing, commercial agriculture, mining", graceYears: 3, equityPct: 25 },
  { id: "PRD-WORKING", name: "Working Capital Loan", description: "Short-term revolving finance for day-to-day operations of DBE-financed projects — raw materials, wages and running costs.", minRatePct: 7, maxRatePct: 13, maxLtvPct: 70, maxTermYears: 2, minMonthlyIncome: 15000, maxAmount: 5000000, active: true, sector: "All DBE priority sectors", graceYears: 0, equityPct: 20 },
  { id: "PRD-SME", name: "SME Loan", description: "Medium-term finance for small and medium enterprises, including lease financing for equipment. Reduced collateral where a guarantee backs the loan.", minRatePct: 9, maxRatePct: 13, maxLtvPct: 80, maxTermYears: 10, minMonthlyIncome: 12000, maxAmount: 5000000, active: true, sector: "SMEs in priority sectors", graceYears: 1, equityPct: 20 },
  { id: "PRD-LEASE", name: "Lease Financing", description: "DBE procures equipment on the project\'s behalf; the project pays lease fees and takes ownership at the end of the term.", minRatePct: 9, maxRatePct: 13, maxLtvPct: 85, maxTermYears: 7, minMonthlyIncome: 12000, maxAmount: 3000000, active: true, sector: "SMEs — machinery and equipment", graceYears: 0, equityPct: 15 },
  { id: "PRD-IDEA", name: "Idea Financing", description: "Finance for innovative Ethiopian startups holding an intellectual-property certificate, where the idea itself is part of the security.", minRatePct: 7, maxRatePct: 12, maxLtvPct: 70, maxTermYears: 10, minMonthlyIncome: 10000, maxAmount: 2000000, active: false, sector: "Innovation / technology", graceYears: 2, equityPct: 20 },
];

export const DEMO_BORROWERS: import("./types").Borrower[] = [
  { id: "BR-01", name: "Meron Tadesse", phone: "+251 966 000 106", email: "meron.demo@example.et", location: "Bahir Dar, Amhara", totalBorrowed: 1100000, activeLoans: 1, missedPayments: 0, watchlist: "Green", joinedAt: "2026-11-25" },
  { id: "BR-02", name: "Abebe Tesfaye", phone: "+251 911 000 101", email: "abebe.demo@example.et", location: "Bole, Addis Ababa", totalBorrowed: 900000, activeLoans: 1, missedPayments: 1, watchlist: "Amber", joinedAt: "2026-10-01" },
  { id: "BR-03", name: "Selam Bekele", phone: "+251 944 000 104", email: "selam.demo@example.et", location: "Piassa, Addis Ababa", totalBorrowed: 1400000, activeLoans: 1, missedPayments: 0, watchlist: "Green", joinedAt: "2026-09-01" },
  { id: "BR-04", name: "Hanna Girma", phone: "+251 922 000 102", email: "hanna.demo@example.et", location: "CMC, Addis Ababa", totalBorrowed: 900000, activeLoans: 1, missedPayments: 2, watchlist: "Red", joinedAt: "2026-08-01" },
  { id: "BR-05", name: "Dawit Alemu", phone: "+251 933 000 103", email: "dawit.demo@example.et", location: "Adama, Oromia", totalBorrowed: 0, activeLoans: 0, missedPayments: 0, watchlist: "Green", joinedAt: "2026-12-02" },
  { id: "BR-06", name: "Yonas Haile", phone: "+251 955 000 105", email: "yonas.demo@example.et", location: "Hawassa, Sidama", totalBorrowed: 0, activeLoans: 0, missedPayments: 0, watchlist: "Green", joinedAt: "2026-12-03" },
];

export const DEMO_ALERTS: import("./types").AlertItem[] = [
  { id: "AL-01", loanId: "LN-2004", borrowerName: "Hanna Girma", severity: "High", message: "Two missed payments — loan is Red. Income drop reported; schedule a repayment conversation.", createdAt: "2026-12-02", acknowledged: false },
  { id: "AL-02", loanId: "LN-2002", borrowerName: "Abebe Tesfaye", severity: "Medium", message: "One missed payment (Nov 2026). Borrower says salary was delayed.", createdAt: "2026-12-01", acknowledged: false },
  { id: "AL-03", loanId: "LN-2004", borrowerName: "Hanna Girma", severity: "Medium", message: "Production delayed on LN-2004 — machinery delivered but first orders not yet delivered; check progress at next visit.", createdAt: "2026-12-02", acknowledged: true },
  { id: "AL-04", loanId: "LN-2001", borrowerName: "Meron Tadesse", severity: "Low", message: "Next payment due soon — routine reminder.", createdAt: "2026-12-03", acknowledged: false },
];

export const DEMO_NOTIFICATIONS: import("./types").NotificationItem[] = [
  { id: "NT-01", title: "Decision ready: Abebe Tesfaye", body: "ZT-1001 has complete documents and a Done appraisal.", createdAt: "2026-12-03", read: false, href: "/applications/ZT-1001" },
  { id: "NT-02", title: "Payment missed: Hanna Girma", body: "LN-2004 missed a second payment and moved to Red.", createdAt: "2026-12-02", read: false, href: "/applications/ZT-1002?tab=watch" },
  { id: "NT-03", title: "Appraisal in progress: Hanna Girma", body: "APR-02 has a stale comparable sale from March 2026.", createdAt: "2026-11-30", read: true, href: "/applications/ZT-1002?tab=appraisal" },
  { id: "NT-04", title: "New application: Yonas Haile", body: "ZT-1005 arrived on 2026-12-03 with no documents yet.", createdAt: "2026-12-03", read: true, href: "/applications/ZT-1005" },
];

export const DEMO_ACTIVITY: import("./types").ActivityItem[] = [
  { id: "AC-01", actor: "Officer", action: "created application", target: "ZT-1005 — Yonas Haile", createdAt: "2026-12-03" },
  { id: "AC-02", actor: "Officer", action: "marked payment Missed", target: "LN-2004 — Hanna Girma", createdAt: "2026-12-02" },
  { id: "AC-03", actor: "Appraiser", action: "updated appraisal", target: "APR-02 — CMC garment workshop", createdAt: "2026-11-30" },
  { id: "AC-04", actor: "Officer", action: "approved application", target: "ZT-1006 — Meron Tadesse", createdAt: "2026-11-25" },
  { id: "AC-05", actor: "Officer", action: "booked loan", target: "LN-2001 — Meron Tadesse", createdAt: "2026-11-25" },
  { id: "AC-06", actor: "Officer", action: "added a follow-up note", target: "LN-2002 — Abebe Tesfaye", createdAt: "2026-12-01" },
];

export const DEMO_USERS: import("./types").DemoUser[] = [
  { id: "USR-01", name: "Sara Bekele", email: "officer.demo@zulufund.et", role: "Officer", active: true },
  { id: "USR-02", name: "Daniel Mekonnen", email: "appraiser.demo@zulufund.et", role: "Appraiser", active: true },
  { id: "USR-03", name: "Abebe Tesfaye", email: "borrower.demo@zulufund.et", role: "Borrower", active: true },
  { id: "USR-04", name: "Helen Assefa", email: "admin.demo@zulufund.et", role: "Officer", active: true },
  { id: "USR-05", name: "Yonas Kebede", email: "credit.demo@zulufund.et", role: "Officer", active: true },
];

// totalDisbursed is the sum of the FINANCED principals booked in the
// period (Cycle 4): Nov = LN-2001 ETB 1,100,000; Oct = LN-2002
// ETB 900,000; Q4 = 1,100,000 + 900,000 + 1,400,000 (LN-2003).
// It is booked principal, not cash actually disbursed — LN-2001, for
// example, has only ETB 600,000 disbursed so far (see its tranche
// wording). The demo has no per-period disbursement ledger to sum.
export const DEMO_REPORTS: import("./types").ReportItem[] = [
  { id: "RPT-NOV", title: "Monthly lending report — November 2026", period: "2026-11", totalApplications: 4, approved: 1, totalDisbursed: 1100000, missedPayments: 1, atRiskLoans: 2 },
  { id: "RPT-OCT", title: "Monthly lending report — October 2026", period: "2026-10", totalApplications: 0, approved: 0, totalDisbursed: 900000, missedPayments: 1, atRiskLoans: 1 },
  { id: "RPT-Q4", title: "Quarterly portfolio report — Q4 2026 (to date)", period: "2026-Q4", totalApplications: 6, approved: 1, totalDisbursed: 3400000, missedPayments: 3, atRiskLoans: 2 },
];

/** Cash actually disbursed across the book at seed (Cycle 24 demo
 *  fallback for GET /api/reports/summary's total_disbursed_etb):
 *  LN-2001's first tranche, ETB 600,000 of its ETB 1,100,000 — the
 *  only Disbursed tranche in the seed. The booked-principal total
 *  across the reports above is ETB 5,400,000; the two figures are
 *  different and must never share a label. */
export const DEMO_TOTAL_DISBURSED_ETB = 600000;

/** Booked principal across the seeded reports — the demo fallback
 *  for /api/reports/summary's total_disbursed (ETB 5,400,000). */
export const DEMO_TOTAL_BOOKED_ETB = DEMO_REPORTS.reduce((s, r) => s + r.totalDisbursed, 0);

export const DEMO_SETTINGS: import("./types").FundSettings = {
  maxLtvPct: 80, maxTermYears: 20, minMonthlyIncome: 15000, maxAffordabilityPct: 50,
  defaultRatePct: 12, usdRate: 162, companyName: "Zulu Fund",
};

// Principal is amount minus down payment (ETB 900,000 here) — the stored
// monthly payment is computed from the loan maths, so it cannot drift from
// the sizer again. SC-01 was ETB 14,400 and SC-02 ETB 17,216: both were
// computed on the full ETB 1,200,000 instead of the ETB 900,000 borrowed.
//
// DEFINITION — read before comparing with the live sizer: the stored
// monthly payment is the NO-GRACE, full-term payment on the financed
// amount. These are pre-Cycle-6 rows: they carry no grace field, and the
// backend reads rows without grace_years back as no-grace (its
// SizerScenarioCreate gained grace_years in Cycle 6, default 0, and a
// scenario saved since then stores the post-grace payment instead).
// Abebe's actual ask (ZT-1001) carries a 1-year grace period, so the
// live sizer headline for the same ask is the POST-GRACE payment,
// ETB 11,083 — the loan amortising over the 14 years left after grace.
// Both figures are correct under their own definitions; the stored
// scenario is not the post-grace payment.
export const DEMO_SCENARIOS: import("./types").SizerScenario[] = [
  { id: "SC-01", label: "Abebe — current ask", amount: 1200000, downPayment: 300000, rate: 12, years: 15, extra: 0, monthlyPayment: round2(monthlyPayment(1200000 - 300000, 12, 15)) },
  { id: "SC-02", label: "Abebe — 10 years", amount: 1200000, downPayment: 300000, rate: 12, years: 10, extra: 0, monthlyPayment: round2(monthlyPayment(1200000 - 300000, 12, 10)) },
];
