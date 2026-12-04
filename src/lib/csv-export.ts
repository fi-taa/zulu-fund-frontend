// Local CSV builders for the three portfolio exports. Used when the
// FastAPI backend is not reachable: the Reports page tries
// GET /api/reports/export/{loans,applications,payments}.csv first and
// falls back to these, built from the same store data, so Export never
// dead-ends in demo mode. Column order matches the backend exports.
import type { Application, Loan } from "./types";

function csvCell(v: string | number): string {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(header: string[], rows: (string | number)[][]): string {
  const lines = [header.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))];
  return `${lines.join("\n")}\n`;
}

export function loansCsv(loans: Loan[]): string {
  return toCsv(
    ["loan_id", "borrower_name", "application_id", "principal_etb", "annual_rate_pct",
     "term_years", "start_date", "monthly_payment_etb", "watchlist", "missed_payments",
     "paid_payments", "disbursed_etb", "disbursement_stage"],
    loans.map((l) => [
      l.id, l.borrowerName, l.applicationId, l.principal, l.annualRatePct, l.termYears,
      l.startDate, l.monthlyPayment, l.watchlist,
      l.payments.filter((p) => p.status === "Missed").length,
      l.payments.filter((p) => p.status === "Paid").length,
      0, // disbursed_etb comes from milestones, which only the backend knows
      l.disbursementStage ?? "",
    ]),
  );
}

export function applicationsCsv(applications: Application[]): string {
  return toCsv(
    ["application_id", "applicant_name", "sector", "project_name", "requested_amount_etb",
     "status", "decision", "decided_by", "decided_at", "created_at"],
    applications.map((a) => [
      a.id, a.applicantName, a.sector ?? "", a.projectName ?? "", a.requestedAmount, a.status,
      a.decision?.outcome ?? "", a.decision?.decidedBy ?? "", a.decision?.decidedAt ?? "", a.createdAt,
    ]),
  );
}

export function paymentsCsv(loans: Loan[]): string {
  return toCsv(
    ["loan_id", "borrower_name", "payment_id", "due_date", "amount_etb", "status", "paid_date", "interest_only"],
    loans.flatMap((l) =>
      l.payments.map((p, i) => [
        l.id, l.borrowerName, p.id, p.dueDate, p.amount, p.status, p.paidDate ?? "",
        // Interest-only while the project is in its grace period: the
        // first graceYears x 12 instalments of the schedule.
        i < (l.graceYears ?? 0) * 12 ? "yes" : "no",
      ]),
    ),
  );
}
