import type { Application, Appraisal, Loan } from "./types";
import { loanBookedFromApplication } from "./rules";

export interface PipelineStage {
  id: string;
  label: string;
  done: boolean;
  current: boolean;
}

/** Officer-facing stages for one application file. */
export function applicationStages(
  app: Application,
  appraisal: Appraisal | undefined,
  loans: Loan[],
): PipelineStage[] {
  const docsDone = app.documents.every((d) => !d.required || d.complete);
  const appraisalDone = appraisal?.status === "Done";
  const decided = Boolean(app.decision);
  const booked = Boolean(loanBookedFromApplication(loans, app));
  const steps = [
    { id: "intake", label: "Intake", done: true },
    { id: "docs", label: "Documents", done: docsDone },
    { id: "appraisal", label: "Appraisal", done: appraisalDone },
    { id: "ready", label: "Ready", done: app.status === "Ready to decide" || decided },
    { id: "decision", label: "Decision", done: decided },
    { id: "booked", label: "Booked", done: booked },
  ];
  const firstOpen = steps.findIndex((s) => !s.done);
  return steps.map((s, i) => ({
    ...s,
    current: firstOpen === -1 ? i === steps.length - 1 : i === firstOpen,
  }));
}
