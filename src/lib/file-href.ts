import { withTab } from "./use-file-tab";

/** One desk per deal: application URL is the continuous file. */
export function fileHref(applicationId: string, tab = "overview"): string {
  return withTab(`/applications/${applicationId}`, tab);
}

/** Booked facility → same file, servicing tab. */
export function loanFileHref(
  loan: { applicationId: string },
  tab: "repay" | "watch" | "milestones" | "overview" | "trail" = "repay",
): string {
  return fileHref(loan.applicationId, tab);
}

/** Map old /loans?tab= values onto the unified file desk. */
export const LOAN_TAB_TO_FILE: Record<string, string> = {
  overview: "overview",
  repay: "repay",
  watch: "watch",
  milestones: "milestones",
  schedule: "repay",
  payments: "repay",
  notes: "trail",
  audit: "trail",
  trail: "trail",
};
