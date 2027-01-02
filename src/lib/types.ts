// Shared typed models for the Zulu Tech lending MVP.
// All data in this project is DEMO DATA — fictional people, fictional amounts.

export type Role = "Borrower" | "Officer" | "Appraiser";

export type Currency = "ETB" | "USD";

export type ApplicationStatus =
  | "New"
  | "Missing docs"
  | "Ready to decide"
  | "Decided";

export type DecisionOutcome = "Approved" | "Request more info" | "Declined";

export interface Decision {
  outcome: DecisionOutcome;
  note: string;
  decidedAt: string; // ISO date
  decidedBy: string;
}

export interface DocumentItem {
  stage?: "submitted" | "replacement_required" | "missing" | "ai_failed" | "pending_review" | "approved" | "rejected";
  revision?: string;
  mediaType?: string;
  aiReason?: string;
  validationMode?: "synthetic_demo" | "openai";
  validationNotice?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
  id: string;
  label: string;
  required: boolean;
  complete: boolean;
}

export interface FollowUpNote {
  id: string;
  text: string;
  nextAction: string;
  createdAt: string;
  author: string;
}

export interface Application {
  documentOwner?: string;
  id: string;
  applicantName: string;
  phone: string;
  email: string;
  monthlyIncome: number; // ETB
  requestedAmount: number; // ETB
  downPayment: number; // ETB
  propertyValue: number; // ETB
  propertyType: string;
  location: string;
  termYears: number;
  annualRatePct: number;
  status: ApplicationStatus;
  createdAt: string; // ISO date
  // DBE-style project fields (all optional in the demo)
  sector?: string;
  projectName?: string;
  graceYears?: number;
  collateral?: string;
  milestones?: string[];
  decision?: Decision;
  documents: DocumentItem[];
  notes: FollowUpNote[];
  appraisalId?: string;
  /** Optional linked loan product (Cycle 12 backend): the product id
   *  (e.g. "PRD-PROJECT") when the application was created with — or
   *  patched to — a product, null / absent when unlinked. The linked
   *  product's cap (not the fund cap) governs the LTV warning. */
  productId?: string | null;
  /** Advisory checks on the linked appraisal, computed by the Zulu Fund
   *  server when the appraisal is Done (e.g. appraised value below the
   *  requested amount, LTV above the product cap). Empty when no check
   *  fails; absent on local seed applications — treat missing as empty.
   *  Advisory only: a warning never blocks a decision. */
  warnings?: string[];
}

export interface ComparableSale {
  id: string;
  address: string;
  saleDate: string; // ISO date
  price: number; // ETB
  distanceKm: number;
}

export type AppraisalStatus = "Not started" | "In progress" | "Done";
export type Confidence = "High" | "Medium" | "Low";

export interface Appraisal {
  id: string;
  applicationId: string;
  propertyType: string;
  location: string;
  sizeSqm: number;
  condition: string;
  comparables: ComparableSale[];
  estimatedValue: number; // ETB
  basis: string;
  valuationDate: string; // ISO date
  confidence: Confidence;
  status: AppraisalStatus;
}

export type PaymentStatus = "Paid" | "Missed" | "Upcoming" | "Due";

export interface Payment {
  id: string;
  dueDate: string; // ISO date
  amount: number; // ETB
  status: PaymentStatus;
  paidDate?: string;
  /** True while the loan is in its grace period: interest-only, no principal repaid. */
  interestOnly?: boolean;
}

export type Watchlist = "Green" | "Amber" | "Red";

export interface Loan {
  id: string;
  applicationId: string;
  borrowerName: string;
  /** ETB. The FINANCED amount: requested amount minus the borrower's
   *  equity / down payment — see financedPrincipal() in loan-math.ts.
   *  Never the gross requested amount. */
  principal: number; // ETB
  annualRatePct: number;
  termYears: number;
  startDate: string; // ISO date
  monthlyPayment: number; // ETB
  payments: Payment[];
  watchlist: Watchlist;
  watchReasons: string[];
  notes: FollowUpNote[];
  sector?: string;
  graceYears?: number;
  disbursementStage?: string;
}

export interface LoanProduct {
  id: string;
  name: string;
  description: string;
  minRatePct: number;
  maxRatePct: number;
  maxLtvPct: number;
  maxTermYears: number;
  minMonthlyIncome: number;
  maxAmount: number;
  active: boolean;
  sector?: string;
  graceYears?: number;
  equityPct?: number;
}

export interface Borrower {
  id: string;
  name: string;
  phone: string;
  email: string;
  location: string;
  totalBorrowed: number;
  activeLoans: number;
  missedPayments: number;
  watchlist: Watchlist;
  joinedAt: string;
}

export interface AlertItem {
  id: string;
  loanId: string;
  borrowerName: string;
  severity: "High" | "Medium" | "Low";
  message: string;
  createdAt: string;
  acknowledged: boolean;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  href: string;
}

export interface ActivityItem {
  id: string;
  actor: string;
  action: string;
  target: string;
  createdAt: string;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: Role;
  active: boolean;
}

export interface ReportItem {
  id: string;
  title: string;
  period: string;
  totalApplications: number;
  approved: number;
  /** Booked principal in the period — the sum of the FINANCED
   *  principals booked, NOT cash actually disbursed. See
   *  ReportsSummary.totalDisbursedEtb for the cash figure. */
  totalDisbursed: number;
  missedPayments: number;
  atRiskLoans: number;
}

/** Dashboard counts and money (GET /api/dashboard/stats).
 *  totalDisbursedEtb is live cash actually disbursed — the sum of
 *  Disbursed tranches across the book — while portfolioEtb is the
 *  booked principal. The two must never be shown under one label. */
export interface DashboardStats {
  applicationsWaiting: number;
  decisionsReady: number;
  appraisalsPending: number;
  loansAtRisk: number;
  totalLoans: number;
  portfolioEtb: number;
  totalDisbursedEtb: number;
  missedPayments: number;
  dueToday: number;
}

/** Portfolio report totals (GET /api/reports/summary). The two
 *  disbursed figures are different on purpose: totalDisbursedBookedEtb
 *  is the static seeded reports' BOOKED principal (ETB 5,400,000 at
 *  seed), totalDisbursedEtb is the live cash actually disbursed
 *  (ETB 600,000 at seed). */
export interface ReportsSummary {
  stats: DashboardStats;
  reports: ReportItem[];
  totalDisbursedBookedEtb: number;
  totalDisbursedEtb: number;
}

export interface SizerScenario {
  id: string;
  label: string;
  amount: number;
  downPayment: number;
  rate: number;
  years: number;
  extra: number;
  monthlyPayment: number;
}

export interface FundSettings {
  maxLtvPct: number;
  maxTermYears: number;
  minMonthlyIncome: number;
  maxAffordabilityPct: number;
  defaultRatePct: number;
  usdRate: number;
  companyName: string;
}

/** One immutable audit-trail record (GET /api/audit-log). Append-only. */
export interface AuditEntry {
  id: string;
  createdAt: string; // ISO date
  actor: string;
  action: string;
  entityType: string; // application | appraisal | loan | payment | milestone
  entityId: string;
  note: string;
  details: string;
}

/** One staged-disbursement tranche of a DBE project loan. */
export type MilestoneStatus = "Pending" | "Verified" | "Disbursed" | "Rejected";

export interface DisbursementMilestone {
  id: string;
  loanId: string;
  title: string;
  amountEtb: number;
  dueDate: string | null;
  status: MilestoneStatus;
  verifiedBy: string | null;
  verifiedAt: string | null;
  disbursedAt: string | null;
  note: string;
  createdAt: string;
}

export interface MilestoneTotals {
  totalPlannedEtb: number;
  totalDisbursedEtb: number;
  remainingEtb: number;
  count: number;
  disbursedCount: number;
}

/** One month of a grace-aware amortisation schedule (GET /api/loans/{id}/schedule).
 *  Mirrors the backend's ScheduleRow plus the frontend's AmortisationRow —
 *  the same fields, with due_date mapped to dueDate. Grace months are
 *  interest-only (interestOnly true, no principal repaid). */
export interface ScheduleRow {
  month: number;
  dueDate: string; // ISO date
  payment: number; // ETB
  principal: number; // ETB
  interest: number; // ETB
  balance: number; // ETB
  interestOnly: boolean;
}

export interface ScheduleTotals {
  totalPaid: number; // ETB
  totalInterest: number; // ETB
  months: number;
}

/** Full grace-aware schedule for one loan (GET /api/loans/{id}/schedule).
 *  The backend's LoanScheduleResponse mapped to camelCase. */
export interface LoanSchedule {
  loanId: string;
  borrowerName: string;
  principal: number; // ETB
  annualRatePct: number;
  termYears: number;
  startDate: string; // ISO date
  graceYears: number;
  graceMonths: number;
  monthlyPayment: number; // ETB, post-grace amortising payment
  graceInterestOnly: number; // ETB per grace month (0 with no grace)
  schedule: ScheduleRow[];
  totals: ScheduleTotals;
  disbursementStage?: string;
}

/** One additive component of a risk score: rule, measured value, points. */
export interface RiskScoreComponent {
  rule: string;
  value: number;
  points: number;
}

export interface RiskScore {
  loanId: string;
  borrowerName: string;
  watchlist: Watchlist;
  riskScore: number; // 0-100
  level: "High" | "Medium" | "Low";
  reasons: string[];
  components: RiskScoreComponent[];
  missedCount: number;
  pastDueCount: number;
  scoringVersion: string;
}

export interface ScoringRule {
  rule: string;
  detail: string;
  pointsPerUnit: number;
  cap: number;
}

export interface ScoringRules {
  version: string;
  rules: ScoringRule[];
  levels: { level: string; minScore: number }[];
  maxScore: number;
}
