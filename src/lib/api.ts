// Zulu Fund — typed API client for the FastAPI backend.
//
// Next proxies browser requests to the configured FastAPI origin.
// The FastAPI backend returns snake_case JSON; this client maps it to the
// camelCase types in src/lib/types.ts. Every function throws an ApiError
// (with .status) on failure so callers can fall back to local demo data.
//
// If the backend is not running, the UI falls back to the seeded demo
// data in src/lib/data.ts (see src/lib/store.tsx) — the demo still opens.

import type {
  Appraisal,
  Application,
  AuditEntry,
  ComparableSale,
  DashboardStats,
  DecisionOutcome,
  DisbursementMilestone,
  DocumentItem,
  FollowUpNote,
  Loan,
  LoanSchedule,
  MilestoneTotals,
  Payment,
  PaymentStatus,
  ReportItem,
  ReportsSummary,
  RiskScore,
  ScheduleRow,
  ScoringRules,
} from "./types";

export const API_BASE_URL = "";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

/**
 * True only when the backend could not be reached at all — no HTTP
 * response came back. request()/exportCsv() turn a failed fetch into
 * an ApiError with status 0; a raw fetch throws a TypeError instead.
 * Any HTTP status (400/404/409/422/500) means the server answered
 * and rejected the request: that is a real error, not demo mode.
 * Store actions use this to decide whether a local demo fallback is
 * honest (Cycle 14): fall back only when unreachable, never on a
 * server rejection.
 */
export function isUnreachable(e: unknown): boolean {
  if (e instanceof ApiError) return e.status === 0;
  return e instanceof TypeError;
}

function bearerHeaders(): Record<string, string> {
  if (typeof window === "undefined") return {};
  const token = window.localStorage.getItem("zulu-fund-auth-token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      headers: {
        "Content-Type": "application/json",
        ...bearerHeaders(),
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(0, `Cannot reach the Zulu Fund API. Check that both servers are running.`);
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detail = (data as { detail?: string }).detail ?? (data as { error?: string }).error;
    throw new ApiError(res.status, detail ?? `Request failed: ${res.status}`);
  }
  return data as T;
}

// --- snake_case -> camelCase mapping (FastAPI <-> TypeScript types) ---

type AnyObj = Record<string, unknown>;

function mapDocument(d: AnyObj): DocumentItem {
  return {
    stage: d.stage as DocumentItem["stage"],
    revision: d.revision as string | undefined,
    mediaType: d.media_type as string | undefined,
    aiReason: d.ai_reason as string | undefined,
    validationMode: d.validation_mode as DocumentItem["validationMode"],
    validationNotice: d.validation_notice as string | undefined,
    reviewedBy: d.reviewed_by as string | undefined,
    reviewedAt: d.reviewed_at as string | undefined,
    reviewNote: d.review_note as string | undefined,
    id: d.id as string, label: d.label as string, required: Boolean(d.required), complete: Boolean(d.complete) };
}
function mapNote(n: AnyObj): FollowUpNote {
  // The action's key differs by record: embedded notes (on applications
  // and loans) serialise the FollowUpNote model's camelCase nextAction,
  // while follow-up records serialise snake_case next_action. Read
  // both — a note added without an action carries "" either way.
  return { id: n.id as string, text: n.text as string, nextAction: ((n.nextAction as string) ?? (n.next_action as string) ?? ""), createdAt: n.created_at as string, author: n.author as string };
}
function mapApplication(a: AnyObj): Application {
  return {
    id: a.id as string,
    documentOwner: a.document_owner as string | undefined,
    applicantName: a.applicant_name as string,
    phone: a.phone as string,
    email: a.email as string,
    monthlyIncome: Number(a.monthly_income),
    requestedAmount: Number(a.requested_amount),
    downPayment: Number(a.down_payment),
    propertyValue: Number(a.property_value),
    propertyType: a.property_type as string,
    location: a.location as string,
    termYears: Number(a.term_years),
    annualRatePct: Number(a.annual_rate_pct),
    status: a.status as Application["status"],
    createdAt: a.created_at as string,
    decision: a.decision
      ? { outcome: (a.decision as AnyObj).outcome as DecisionOutcome, note: (a.decision as AnyObj).note as string, decidedAt: (a.decision as AnyObj).decided_at as string, decidedBy: (a.decision as AnyObj).decided_by as string }
      : undefined,
    documents: ((a.documents as AnyObj[]) ?? []).map(mapDocument),
    notes: ((a.notes as AnyObj[]) ?? []).map(mapNote),
    // Advisory decision checks from the server (Cycle 10 backend): a
    // plain sentence per failed check, only when the linked appraisal
    // is Done. Missing on older responses / local seed data — empty.
    warnings: ((a.warnings as string[]) ?? []),
    appraisalId: (a.appraisal_id as string) ?? undefined,
    // Optional linked loan product (Cycle 12 backend): string id when
    // linked, null when explicitly unlinked, absent on older responses
    // and local seed data — treat null/absent as "no product".
    productId: (a.product_id as string | null) ?? undefined,
    sector: (a.sector as string) ?? undefined,
    projectName: (a.project_name as string) ?? undefined,
    graceYears: Number(a.grace_years ?? 0),
    collateral: (a.collateral as string) ?? undefined,
    milestones: ((a.milestones as string[]) ?? []),
  };
}
function mapComparable(c: AnyObj): ComparableSale {
  return { id: c.id as string, address: c.address as string, saleDate: c.sale_date as string, price: Number(c.price), distanceKm: Number(c.distance_km) };
}
function mapAppraisal(a: AnyObj): Appraisal {
  return {
    id: a.id as string, applicationId: a.application_id as string,
    propertyType: a.property_type as string, location: a.location as string,
    sizeSqm: Number(a.size_sqm), condition: a.condition as string,
    comparables: ((a.comparables as AnyObj[]) ?? []).map(mapComparable),
    estimatedValue: Number(a.estimated_value), basis: a.basis as string,
    valuationDate: a.valuation_date as string, confidence: a.confidence as Appraisal["confidence"],
    status: a.status as Appraisal["status"],
  };
}
function mapPayment(p: AnyObj): Payment {
  return { id: p.id as string, dueDate: p.due_date as string, amount: Number(p.amount), status: p.status as PaymentStatus, paidDate: (p.paid_date as string) ?? undefined, interestOnly: Boolean(p.interest_only ?? false) };
}
function mapLoan(l: AnyObj): Loan {
  return {
    id: l.id as string, applicationId: l.application_id as string, borrowerName: l.borrower_name as string,
    principal: Number(l.principal), annualRatePct: Number(l.annual_rate_pct), termYears: Number(l.term_years),
    startDate: l.start_date as string, monthlyPayment: Number(l.monthly_payment),
    payments: ((l.payments as AnyObj[]) ?? []).map(mapPayment),
    watchlist: l.watchlist as Loan["watchlist"],
    sector: (l.sector as string) ?? undefined,
    graceYears: Number(l.grace_years ?? 0),
    disbursementStage: (l.disbursement_stage as string) ?? undefined,
    watchReasons: ((l.watch_reasons as string[]) ?? []),
    notes: ((l.notes as AnyObj[]) ?? []).map(mapNote),
  };
}

// --- Applications ---

export async function getApplications(): Promise<Application[]> {
  const data = await request<{ applications: AnyObj[] }>("/api/applications");
  return data.applications.map(mapApplication);
}
export async function getApplication(id: string): Promise<Application> {
  const data = await request<{ application: AnyObj }>(`/api/applications/${id}`);
  return mapApplication(data.application);
}
export async function updateApplication(id: string, patch: Partial<Application>): Promise<Application> {
  const body: AnyObj = {};
  if (patch.monthlyIncome !== undefined) body.monthly_income = patch.monthlyIncome;
  if (patch.requestedAmount !== undefined) body.requested_amount = patch.requestedAmount;
  if (patch.downPayment !== undefined) body.down_payment = patch.downPayment;
  if (patch.propertyValue !== undefined) body.property_value = patch.propertyValue;
  if (patch.termYears !== undefined) body.term_years = patch.termYears;
  if (patch.annualRatePct !== undefined) body.annual_rate_pct = patch.annualRatePct;
  if (patch.graceYears !== undefined) body.grace_years = patch.graceYears;
  if (patch.status !== undefined) body.status = patch.status;
  // Optional linked loan product (Cycle 12 backend): a string id links,
  // null unlinks, 422 on an unknown id, 409 on a decided application.
  if (patch.productId !== undefined) body.product_id = patch.productId;
  const data = await request<{ application: AnyObj }>(`/api/applications/${id}`, { method: "PATCH", body: JSON.stringify(body) });
  return mapApplication(data.application);
}
export async function makeDecision(id: string, outcome: DecisionOutcome, note: string, decidedBy: string): Promise<Application> {
  const data = await request<{ application: AnyObj }>(`/api/applications/${id}/decision`, {
    method: "POST", body: JSON.stringify({ outcome, note, decided_by: decidedBy }),
  });
  return mapApplication(data.application);
}
export type DocumentAction = { file: File } | { decision: "approve" | "reject"; note: string };

function documentPath(id: string, doc: DocumentItem) {
  return `/api/applications/${encodeURIComponent(id)}/documents/${encodeURIComponent(doc.id)}`;
}

export async function changeDocument(id: string, doc: DocumentItem, action: DocumentAction) {
  const path = documentPath(id, doc);
  const data = "file" in action
    ? await request<{ application: AnyObj }>(`${path}/attachment?revision=${doc.revision ?? ""}`, {
        method: "PUT", headers: { "Content-Type": action.file.type }, body: action.file,
      })
    : await request<{ application: AnyObj }>(`${path}/review`, {
        method: "POST", body: JSON.stringify({ ...action, revision: doc.revision }),
      });
  return mapApplication(data.application);
}

export async function downloadDocument(id: string, doc: DocumentItem) {
  const res = await fetch(`${API_BASE_URL}${documentPath(id, doc)}/attachment?revision=${doc.revision}`,
    { headers: bearerHeaders(), cache: "no-store" });
  if (!res.ok) throw new Error("Could not retrieve the attachment. Refresh and try again.");
  const link = document.createElement("a");
  link.href = URL.createObjectURL(await res.blob());
  link.download = `${id}-${doc.id}.${doc.mediaType?.split("/")[1] ?? "bin"}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
}

export async function addApplicationNote(id: string, text: string, nextAction: string, author: string): Promise<Application> {
  const data = await request<{ application: AnyObj }>(`/api/applications/${id}/notes`, {
    method: "POST", body: JSON.stringify({ text, next_action: nextAction, author }),
  });
  return mapApplication(data.application);
}

// --- Appraisals ---

export async function getAppraisals(): Promise<Appraisal[]> {
  const data = await request<{ appraisals: AnyObj[] }>("/api/appraisals");
  return data.appraisals.map(mapAppraisal);
}
export async function saveAppraisal(appraisal: Appraisal): Promise<Appraisal> {
  const body = {
    id: appraisal.id, application_id: appraisal.applicationId, property_type: appraisal.propertyType,
    location: appraisal.location, size_sqm: appraisal.sizeSqm, condition: appraisal.condition,
    comparables: appraisal.comparables.map((c) => ({ id: c.id, address: c.address, sale_date: c.saleDate, price: c.price, distance_km: c.distanceKm })),
    estimated_value: appraisal.estimatedValue, basis: appraisal.basis, valuation_date: appraisal.valuationDate,
    confidence: appraisal.confidence, status: appraisal.status,
  };
  const data = await request<{ appraisal: AnyObj }>("/api/appraisals", { method: "POST", body: JSON.stringify(body) });
  return mapAppraisal(data.appraisal);
}
export async function updateAppraisal(appraisal: Appraisal): Promise<Appraisal> {
  const body = {
    property_type: appraisal.propertyType, location: appraisal.location, size_sqm: appraisal.sizeSqm,
    condition: appraisal.condition,
    comparables: appraisal.comparables.map((c) => ({ id: c.id, address: c.address, sale_date: c.saleDate, price: c.price, distance_km: c.distanceKm })),
    estimated_value: appraisal.estimatedValue, basis: appraisal.basis, valuation_date: appraisal.valuationDate,
    confidence: appraisal.confidence, status: appraisal.status,
  };
  const data = await request<{ appraisal: AnyObj }>(`/api/appraisals/${appraisal.id}`, { method: "PATCH", body: JSON.stringify(body) });
  return mapAppraisal(data.appraisal);
}

// --- Loans ---

export async function getLoans(): Promise<Loan[]> {
  const data = await request<{ loans: AnyObj[] }>("/api/loans");
  return data.loans.map(mapLoan);
}
export async function markPayment(loanId: string, paymentId: string, status: PaymentStatus): Promise<Loan> {
  const data = await request<{ loan: AnyObj }>(`/api/loans/${loanId}/payments`, {
    method: "POST", body: JSON.stringify({ payment_id: paymentId, status }),
  });
  return mapLoan(data.loan);
}
export async function addLoanNote(id: string, text: string, nextAction: string, author: string): Promise<Loan> {
  const data = await request<{ loan: AnyObj }>(`/api/loans/${id}/notes`, {
    method: "POST", body: JSON.stringify({ text, next_action: nextAction, author }),
  });
  return mapLoan(data.loan);
}

// --- Loan schedule (Cycle 3 backend) ---

function mapScheduleRow(r: AnyObj): ScheduleRow {
  return {
    month: Number(r.month), dueDate: r.due_date as string,
    payment: Number(r.payment), principal: Number(r.principal),
    interest: Number(r.interest), balance: Number(r.balance),
    interestOnly: Boolean(r.interest_only ?? false),
  };
}

/**
 * Full grace-aware amortisation schedule for one loan
 * (GET /api/loans/{id}/schedule). The backend's LoanScheduleResponse
 * mapped to camelCase: every row carries its due date, the payment
 * split into principal / interest, the remaining balance and whether
 * it is an interest-only grace month; totals are the sums of the
 * rounded rows, so they agree to the cent with the local
 * scheduleTotals() for the same loan. Throws ApiError (404 when the
 * loan does not exist, 0 when the backend is down) — callers fall
 * back to the local amortizationSchedule() in that case.
 */
export async function getLoanSchedule(loanId: string): Promise<LoanSchedule> {
  const data = await request<{
    loan_id: string; borrower_name: string; principal: number; annual_rate_pct: number;
    term_years: number; start_date: string; grace_years: number; grace_months: number;
    monthly_payment: number; grace_interest_only: number;
    schedule: AnyObj[]; totals: { total_paid: number; total_interest: number; months: number };
    disbursement_stage?: string | null;
  }>(`/api/loans/${loanId}/schedule`);
  return {
    loanId: data.loan_id, borrowerName: data.borrower_name,
    principal: Number(data.principal), annualRatePct: Number(data.annual_rate_pct),
    termYears: Number(data.term_years), startDate: data.start_date,
    graceYears: Number(data.grace_years ?? 0), graceMonths: Number(data.grace_months ?? 0),
    monthlyPayment: Number(data.monthly_payment), graceInterestOnly: Number(data.grace_interest_only ?? 0),
    schedule: data.schedule.map(mapScheduleRow),
    totals: {
      totalPaid: Number(data.totals.total_paid),
      totalInterest: Number(data.totals.total_interest),
      months: Number(data.totals.months),
    },
    disbursementStage: (data.disbursement_stage as string | null) ?? undefined,
  };
}

export async function checkHealth(): Promise<boolean> {
  try {
    await request<{ status: string }>("/health");
    return true;
  } catch {
    return false;
  }
}

export async function createApplication(input: {
  applicantName: string; phone: string; email: string; monthlyIncome: number;
  requestedAmount: number; downPayment: number; propertyValue: number;
  propertyType: string; location: string; termYears: number; annualRatePct: number;
  sector?: string; projectName?: string; graceYears?: number; collateral?: string; milestones?: string[];
  /** Optional linked loan product id (Cycle 12). Sent as product_id
   *  only when a product was selected — absent is fine per the
   *  backend contract, so an unlinked application sends no key. */
  productId?: string | null;
}): Promise<Application> {
  const body: AnyObj = {
    applicant_name: input.applicantName, phone: input.phone, email: input.email,
    monthly_income: input.monthlyIncome, requested_amount: input.requestedAmount,
    down_payment: input.downPayment, property_value: input.propertyValue,
    property_type: input.propertyType, location: input.location,
    term_years: input.termYears, annual_rate_pct: input.annualRatePct,
    sector: input.sector, project_name: input.projectName,
    grace_years: input.graceYears, collateral: input.collateral,
    milestones: input.milestones,
  };
  if (input.productId) body.product_id = input.productId;
  const data = await request<{ application: AnyObj }>("/api/applications", {
    method: "POST",
    body: JSON.stringify(body),
  });
  return mapApplication(data.application);
}

export async function createLoan(applicationId: string): Promise<Loan> {
  const data = await request<{ loan: AnyObj }>("/api/loans", {
    method: "POST", body: JSON.stringify({ application_id: applicationId }),
  });
  return mapLoan(data.loan);
}

// --- Expansion endpoints (best-effort; pages fall back to local demo data) ---

function mapProduct(x: AnyObj): import("./types").LoanProduct {
  return {
    id: x.id as string, name: x.name as string, description: (x.description as string) ?? "",
    minRatePct: Number(x.min_rate_pct), maxRatePct: Number(x.max_rate_pct),
    maxLtvPct: Number(x.max_ltv_pct), maxTermYears: Number(x.max_term_years),
    minMonthlyIncome: Number(x.min_monthly_income), maxAmount: Number(x.max_amount),
    active: Boolean(x.active), sector: x.sector as string | undefined,
    graceYears: Number(x.grace_years ?? 0), equityPct: Number(x.equity_pct ?? 25),
  };
}

export async function getProducts(): Promise<import("./types").LoanProduct[]> {
  const data = await request<{ products: AnyObj[] }>("/api/products");
  return data.products.map(mapProduct);
}

/** One loan product by id (GET /api/products/{id}). Throws ApiError
 *  (404 unknown id, 0 backend down) — callers fall back to the
 *  products list already loaded, or to the bare id. */
export async function getProduct(id: string): Promise<import("./types").LoanProduct> {
  const data = await request<{ product: AnyObj }>(`/api/products/${encodeURIComponent(id)}`);
  return mapProduct(data.product);
}

export async function getBorrowers(): Promise<import("./types").Borrower[]> {
  const data = await request<{ borrowers: AnyObj[] }>("/api/borrowers");
  return data.borrowers.map((x) => ({
    id: x.id as string, name: x.name as string, phone: (x.phone as string) ?? "",
    email: (x.email as string) ?? "", location: (x.location as string) ?? "",
    totalBorrowed: Number(x.total_borrowed), activeLoans: Number(x.active_loans),
    missedPayments: Number(x.missed_payments), watchlist: x.watchlist as import("./types").Borrower["watchlist"],
    joinedAt: (x.joined_at as string) ?? "",
  }));
}

export async function getAlerts(): Promise<import("./types").AlertItem[]> {
  const data = await request<{ alerts: AnyObj[] }>("/api/alerts");
  return data.alerts.map((x) => ({
    id: x.id as string, loanId: x.loan_id as string, borrowerName: x.borrower_name as string,
    severity: x.severity as import("./types").AlertItem["severity"], message: x.message as string,
    createdAt: x.created_at as string, acknowledged: Boolean(x.acknowledged),
  }));
}

export async function getNotifications(): Promise<import("./types").NotificationItem[]> {
  const data = await request<{ notifications: AnyObj[] }>("/api/notifications");
  return data.notifications.map(mapNotification);
}

/** One notification, snake_case -> camelCase. `body` and `href`
 *  default to "" when absent — older / seed rows always carry them,
 *  but a notification must never render "undefined". */
export function mapNotification(x: AnyObj): import("./types").NotificationItem {
  return {
    id: x.id as string, title: x.title as string, body: (x.body as string) ?? "",
    createdAt: x.created_at as string, read: Boolean(x.read), href: (x.href as string) ?? "",
  };
}

/** Mark one notification read (POST /api/notifications/{id}/read).
 *  Returns the updated notification. Throws ApiError (404 unknown
 *  id, 0 backend down) — callers must not mark it read locally on
 *  a server rejection. */
export async function markNotificationRead(id: string): Promise<import("./types").NotificationItem> {
  const data = await request<{ notification: AnyObj }>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: "POST" });
  return mapNotification(data.notification);
}

/** Mark every notification read (POST /api/notifications/read-all).
 *  Returns the full updated list. Throws ApiError (0 backend down). */
export async function markAllNotificationsRead(): Promise<import("./types").NotificationItem[]> {
  const data = await request<{ notifications: AnyObj[] }>("/api/notifications/read-all", { method: "POST" });
  return data.notifications.map(mapNotification);
}

/** Newest first: most recent createdAt on top, id descending as
 *  the tiebreak (same-day rows: NT-05 before NT-01). Returns a new
 *  array — the input is never mutated. The server lists oldest
 *  first (id order), so an inbox that renders the raw list buries
 *  the newest event at the bottom. */
export function sortNotificationsNewestFirst(
  list: import("./types").NotificationItem[],
): import("./types").NotificationItem[] {
  return [...list].sort(
    (a, b) => b.createdAt.localeCompare(a.createdAt) || b.id.localeCompare(a.id),
  );
}

/** How many notifications in the list are still unread. */
export function countUnread(list: import("./types").NotificationItem[]): number {
  return list.filter((n) => !n.read).length;
}

export async function getUsers(): Promise<import("./types").DemoUser[]> {
  const data = await request<{ users: AnyObj[] }>("/api/users");
  return data.users.map((x) => ({
    id: x.id as string, name: x.name as string, email: x.email as string,
    role: x.role as import("./types").DemoUser["role"], active: Boolean(x.active),
  }));
}

export async function getSettings(): Promise<import("./types").FundSettings> {
  const data = await request<{ settings: AnyObj }>("/api/settings");
  const x = data.settings;
  return {
    maxLtvPct: Number(x.max_ltv_pct), maxTermYears: Number(x.max_term_years),
    minMonthlyIncome: Number(x.min_monthly_income), maxAffordabilityPct: Number(x.max_affordability_pct),
    defaultRatePct: Number(x.default_rate_pct), usdRate: Number(x.usd_rate),
    companyName: (x.company_name as string) ?? "Zulu Fund",
  };
}

function mapReport(x: AnyObj): ReportItem {
  return {
    id: x.id as string, title: x.title as string, period: x.period as string,
    totalApplications: Number(x.total_applications), approved: Number(x.approved),
    // Booked principal in the period, not cash actually disbursed —
    // see getReportsSummary() for the live cash figure.
    totalDisbursed: Number(x.total_disbursed), missedPayments: Number(x.missed_payments),
    atRiskLoans: Number(x.at_risk_loans),
  };
}

export async function getReports(): Promise<ReportItem[]> {
  const data = await request<{ reports: AnyObj[] }>("/api/reports");
  return data.reports.map(mapReport);
}

function mapDashboardStats(x: AnyObj): DashboardStats {
  return {
    applicationsWaiting: Number(x.applications_waiting),
    decisionsReady: Number(x.decisions_ready),
    appraisalsPending: Number(x.appraisals_pending),
    loansAtRisk: Number(x.loans_at_risk),
    totalLoans: Number(x.total_loans),
    portfolioEtb: Number(x.portfolio_etb),
    // Live cash actually disbursed (sum of Disbursed tranches) —
    // NOT the reports' booked principal.
    totalDisbursedEtb: Number(x.total_disbursed_etb),
    missedPayments: Number(x.missed_payments),
    dueToday: Number(x.due_today),
  };
}

export async function getDashboardStats(): Promise<DashboardStats> {
  const data = await request<Record<string, number>>("/api/dashboard/stats");
  return mapDashboardStats(data);
}

/**
 * Portfolio report totals (GET /api/reports/summary, Cycle 23
 * backend). The response carries BOTH disbursed figures side by
 * side: total_disbursed is the static seeded reports' BOOKED
 * principal (ETB 5,400,000 at seed) and total_disbursed_etb is the
 * live cash actually disbursed (ETB 600,000 at seed). They are
 * mapped to differently-named fields so a page can never show one
 * under the other's label. Throws ApiError (0 when the backend is
 * down) — callers fall back to the demo constants in data.ts.
 */
export async function getReportsSummary(): Promise<ReportsSummary> {
  const data = await request<{
    stats: AnyObj; reports: AnyObj[];
    total_disbursed: number; total_disbursed_etb: number;
  }>("/api/reports/summary");
  return {
    stats: mapDashboardStats(data.stats),
    reports: data.reports.map(mapReport),
    totalDisbursedBookedEtb: Number(data.total_disbursed),
    totalDisbursedEtb: Number(data.total_disbursed_etb),
  };
}

/**
 * Ask the FastAPI backend for the same calculation the local sizer shows.
 * Sends the full term plus grace_years (POST /api/sizer/calculate accepts
 * both since Cycle 3): the server simulates the same grace-aware schedule
 * the frontend does, so its monthly_payment is the post-grace payment and
 * its total_interest / total_cost now INCLUDE the interest paid during
 * the grace months — they agree to the cent with the local
 * scheduleTotals() for the same inputs. (Before Cycle 5 the frontend
 * folded grace into a shortened post-grace term because the backend had
 * no grace field; that workaround and its totals gap are gone.)
 */
export async function calculateSizer(principal: number, annualRatePct: number, years: number, extra = 0, graceYears = 0) {
  return request<{ monthly_payment: number; total_interest: number; total_cost: number; months: number; first_month_interest: number; grace_months: number; grace_interest_only: number }>(
    "/api/sizer/calculate",
    { method: "POST", body: JSON.stringify({ principal, annual_rate_pct: annualRatePct, years, extra_monthly_payment: extra, grace_years: graceYears }) },
  );
}

// --- Audit trail (Cycle 1 backend; append-only) ---

function mapAuditEntry(e: AnyObj): AuditEntry {
  return {
    id: e.id as string,
    createdAt: e.created_at as string,
    actor: e.actor as string,
    action: e.action as string,
    entityType: e.entity_type as string,
    entityId: e.entity_id as string,
    note: (e.note as string) ?? "",
    details: (e.details as string) ?? "",
  };
}

export async function getAuditLog(params?: { entityType?: string; entityId?: string; action?: string }): Promise<AuditEntry[]> {
  const q = new URLSearchParams();
  if (params?.entityType) q.set("entity_type", params.entityType);
  if (params?.entityId) q.set("entity_id", params.entityId);
  if (params?.action) q.set("action", params.action);
  const suffix = q.toString() ? `?${q}` : "";
  const data = await request<{ audit_log: AnyObj[] }>(`/api/audit-log${suffix}`);
  return data.audit_log.map(mapAuditEntry);
}

export async function getApplicationAudit(appId: string): Promise<AuditEntry[]> {
  const data = await request<{ audit_log: AnyObj[] }>(`/api/applications/${appId}/audit`);
  return data.audit_log.map(mapAuditEntry);
}

export async function getLoanAudit(loanId: string): Promise<AuditEntry[]> {
  const data = await request<{ audit_log: AnyObj[] }>(`/api/loans/${loanId}/audit`);
  return data.audit_log.map(mapAuditEntry);
}

// --- Disbursement milestones (Cycle 1 backend) ---

function mapMilestone(m: AnyObj): DisbursementMilestone {
  return {
    id: m.id as string,
    loanId: m.loan_id as string,
    title: m.title as string,
    amountEtb: Number(m.amount_etb),
    dueDate: (m.due_date as string | null) ?? null,
    status: m.status as DisbursementMilestone["status"],
    verifiedBy: (m.verified_by as string | null) ?? null,
    verifiedAt: (m.verified_at as string | null) ?? null,
    disbursedAt: (m.disbursed_at as string | null) ?? null,
    note: (m.note as string) ?? "",
    createdAt: m.created_at as string,
  };
}

export async function getMilestones(loanId: string): Promise<{ milestones: DisbursementMilestone[]; totals: MilestoneTotals }> {
  const data = await request<{ milestones: AnyObj[]; total_planned_etb: number; total_disbursed_etb: number; remaining_etb: number; count: number; disbursed_count: number }>(
    `/api/loans/${loanId}/milestones`,
  );
  return {
    milestones: data.milestones.map(mapMilestone),
    totals: {
      totalPlannedEtb: Number(data.total_planned_etb),
      totalDisbursedEtb: Number(data.total_disbursed_etb),
      remainingEtb: Number(data.remaining_etb),
      count: Number(data.count),
      disbursedCount: Number(data.disbursed_count),
    },
  };
}

export async function createMilestone(
  loanId: string,
  input: { title: string; amountEtb: number; dueDate?: string; note?: string },
): Promise<DisbursementMilestone> {
  const data = await request<{ milestone: AnyObj }>(`/api/loans/${loanId}/milestones`, {
    method: "POST",
    body: JSON.stringify({
      title: input.title, amount_etb: input.amountEtb,
      due_date: input.dueDate ?? null, note: input.note ?? "",
    }),
  });
  return mapMilestone(data.milestone);
}

export async function verifyMilestone(
  milestoneId: string,
  verifiedBy: string,
  note = "",
): Promise<DisbursementMilestone> {
  const data = await request<{ milestone: AnyObj }>(`/api/milestones/${milestoneId}/verify`, {
    method: "POST",
    body: JSON.stringify({ verified_by: verifiedBy, note }),
  });
  return mapMilestone(data.milestone);
}

export async function disburseMilestone(
  milestoneId: string,
  actor = "Officer",
  note = "",
): Promise<DisbursementMilestone> {
  const data = await request<{ milestone: AnyObj }>(`/api/milestones/${milestoneId}/disburse`, {
    method: "POST",
    body: JSON.stringify({ actor, note }),
  });
  return mapMilestone(data.milestone);
}

export async function rejectMilestone(
  milestoneId: string,
  actor = "Officer",
  note = "",
): Promise<DisbursementMilestone> {
  const data = await request<{ milestone: AnyObj }>(`/api/milestones/${milestoneId}/reject`, {
    method: "POST",
    body: JSON.stringify({ actor, note }),
  });
  return mapMilestone(data.milestone);
}

// --- Early-warning risk scores (Cycle 1 backend) ---

function mapRiskScore(r: AnyObj): RiskScore {
  return {
    loanId: r.loan_id as string,
    borrowerName: r.borrower_name as string,
    watchlist: r.watchlist as RiskScore["watchlist"],
    riskScore: Number(r.risk_score),
    level: r.level as RiskScore["level"],
    reasons: ((r.reasons as string[]) ?? []),
    components: ((r.components as AnyObj[]) ?? []).map((c) => ({
      rule: c.rule as string,
      value: Number(c.value),
      points: Number(c.points),
    })),
    missedCount: Number(r.missed_count),
    pastDueCount: Number(r.past_due_count),
    scoringVersion: (r.scoring_version as string) ?? "",
  };
}

export async function getRiskScores(): Promise<RiskScore[]> {
  const data = await request<{ risk_scores: AnyObj[] }>("/api/early-warning/risk-scores");
  return data.risk_scores.map(mapRiskScore);
}

export async function getRiskScore(loanId: string): Promise<RiskScore> {
  return mapRiskScore(await request<AnyObj>(`/api/early-warning/risk-score/${loanId}`));
}

export async function getScoringRules(): Promise<ScoringRules> {
  const data = await request<{ version: string; rules: AnyObj[]; levels: AnyObj[]; max_score: number }>(
    "/api/early-warning/scoring-rules",
  );
  return {
    version: data.version,
    rules: data.rules.map((r) => ({
      rule: r.rule as string,
      detail: r.detail as string,
      pointsPerUnit: Number(r.points_per_unit),
      cap: Number(r.cap),
    })),
    levels: data.levels.map((l) => ({ level: l.level as string, minScore: Number(l.min_score) })),
    maxScore: Number(data.max_score),
  };
}

// --- Follow-ups ---
// The notes embedded in GET /api/loans used to carry no next_action
// (the server kept the named next action on the follow-up record
// instead), so a page that only read loan.notes wrongly reported "no
// next action" for loans that do have one (e.g. LN-2004 / FU-01).
// Since Cycle 10 the server also populates next_action on the embedded
// notes from the latest follow-up, so the note's own next action is
// now the first source — getFollowUps() below stays as the fallback
// for older records and for follow-ups with no matching note.
// FollowUp adds the loan / application link the base FollowUpNote
// type does not carry.
export interface FollowUp extends FollowUpNote {
  loanId?: string;
  applicationId?: string;
}

export async function getFollowUps(loanId?: string): Promise<FollowUp[]> {
  const query = loanId ? `?loan_id=${encodeURIComponent(loanId)}` : "";
  const data = await request<{ follow_ups: AnyObj[] }>(`/api/follow-ups${query}`);
  const followUps = data.follow_ups.map((f) => ({
    ...mapNote(f),
    loanId: (f.loan_id as string) ?? undefined,
    applicationId: (f.application_id as string) ?? undefined,
  }));
  // Cycle 11: the server now honours the loan_id query (verified live:
  // GET /api/follow-ups?loan_id=LN-2004 returns only FU-01). The
  // client-side filter below stays as a defence — it used to be the
  // only filter (Cycle 10, when the server ignored the query), and a
  // loan page must never show another loan's — or an application's —
  // follow-ups even if the server regresses.
  return loanId ? followUps.filter((f) => f.loanId === loanId) : followUps;
}

/** One entry of the loan detail page's combined "Notes & follow-ups"
 *  list: a loan note, or a follow-up with no matching note. */
export interface NoteOrFollowUp extends FollowUpNote {
  kind: "Note" | "Follow-up";
}

/** Merge a loan's embedded notes with its follow-up records into one
 *  list, newest first. A follow-up mirrors a note when it carries the
 *  same text on the same date (the seed does this: FU-01 mirrors note
 *  n-2004-1, FU-02 mirrors n-2002-1) — it is shown once, as the note.
 *  The note's own next_action wins when present (the server populates
 *  it from the latest follow-up since Cycle 10); otherwise the
 *  follow-up's next action is used. A follow-up with no matching note
 *  is kept as its own "Follow-up" entry. */
export function mergeNotesAndFollowUps(notes: FollowUpNote[], followUps: FollowUp[]): NoteOrFollowUp[] {
  const key = (text: string, createdAt: string) => `${createdAt}|${text}`;
  const merged: NoteOrFollowUp[] = notes.map((n) => ({ ...n, kind: "Note" as const }));
  const byKey = new Map(merged.map((n) => [key(n.text, n.createdAt), n]));
  for (const f of followUps) {
    const match = byKey.get(key(f.text, f.createdAt));
    if (match) {
      if (!match.nextAction && f.nextAction) match.nextAction = f.nextAction;
    } else {
      merged.push({ ...f, kind: "Follow-up" as const });
    }
  }
  return merged.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.kind.localeCompare(b.kind));
}

// --- CSV exports (Cycle 1 backend; plain-text responses) ---

export type CsvExportKind = "loans" | "applications" | "payments";

/** Fetch a CSV export as text. Uses a raw fetch because request() expects JSON. */
export async function exportCsv(kind: CsvExportKind): Promise<string> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}/api/reports/export/${kind}.csv`);
  } catch {
    throw new ApiError(0, `Cannot reach the Zulu Fund API. Check that both servers are running.`);
  }
  if (!res.ok) throw new ApiError(res.status, `CSV export failed: ${res.status}`);
  return res.text();
}

/** Download text as a file in the browser. */
export function downloadText(filename: string, text: string, mime = "text/csv"): void {
  const blob = new Blob([text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
