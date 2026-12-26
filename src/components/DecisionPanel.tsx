"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { Application, DecisionOutcome } from "@/lib/types";
import { STALE_COMPARABLE_DAYS } from "@/lib/rules";
import StatusBadge from "./StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/input";
import { Field } from "@/components/ui/label";
import { Card, CardTitle } from "@/components/ui/card";

export default function DecisionPanel({
  application,
  appraisalDone,
  freshestComparableDays = null,
  hasStaleComparable = false,
}: {
  application: Application;
  appraisalDone: boolean;
  freshestComparableDays?: number | null;
  hasStaleComparable?: boolean;
}) {
  const { makeDecision } = useStore();
  const [note, setNote] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (application.decision) {
    return (
      <Card>
        <CardTitle>Decision</CardTitle>
        <div className="mt-2"><StatusBadge status={application.decision.outcome} /></div>
        <p className="mt-2 text-sm text-zf-ink">{application.decision.note}</p>
        <p className="mt-1 text-xs text-zf-faint">
          Decided {application.decision.decidedAt} by {application.decision.decidedBy}
        </p>
      </Card>
    );
  }

  const docsReady = application.documents.length > 0 && application.documents.every(d => !d.required || (d.complete && d.stage === "approved"));
  const decide = async (outcome: DecisionOutcome) => {
    if (!appraisalDone) return;
    setError(null);
    setBusy(true);
    const r = await makeDecision(application.id, outcome, note);
    setBusy(false);
    if (!r.ok) setError(r.error ?? "Decision failed");
  };

  const noteTooShort = note.trim().length < 3;
  const blocked = !appraisalDone;
  const disabled = busy || noteTooShort || blocked;

  return (
    <Card className="border-zf-action/25">
      <CardTitle>Decision workflow</CardTitle>
      {blocked && (
        <p className="mt-3 rounded-zf bg-zf-warn-soft p-3 text-sm text-zf-warn-ink" role="alert">
          Blocked: the linked appraisal must be marked Done before a decision
          can be recorded. {application.appraisalId ? "Open the appraisal and mark it Done first." : "This application has no appraisal yet — create one on the Appraisals page."}
        </p>
      )}
      {!blocked && freshestComparableDays != null && (
        <p className={`mt-3 rounded-zf p-3 text-sm ${hasStaleComparable ? "bg-zf-warn-soft text-zf-warn-ink" : "bg-zf-action-soft text-zf-action-soft-ink"}`} role="status">
          {hasStaleComparable
            ? `Appraisal Done — but evidence is stale (threshold ${STALE_COMPARABLE_DAYS} days). Newest comparable is ${freshestComparableDays} days old. Explain why you still decide in the note.`
            : `Appraisal Done · freshest comparable ${freshestComparableDays} days old (within ${STALE_COMPARABLE_DAYS}-day current-evidence window).`}
        </p>
      )}
      <Field
        label="Decision note (required — at least 3 characters)"
        hint="The note is the audit trail: stored with the decision, date and who decided."
        className="mt-3"
      >
        <Textarea
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={3}
          placeholder="Why this decision? e.g. documents complete, LTV within limit…"
        />
      </Field>
      {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button disabled={disabled || !docsReady} onClick={() => void decide("Approved")}>Approve</Button>
        <Button disabled={disabled} variant="secondary" onClick={() => void decide("Request more info")}>Request more info</Button>
        <Button disabled={disabled} variant="danger" onClick={() => void decide("Declined")}>Decline</Button>
      </div>
      {!docsReady && <p className="mt-2 text-sm text-zf-warn-ink">Approve all required attachments in Docs first.</p>}
      {(blocked || noteTooShort) && (
        <p className="mt-2 text-xs text-zf-faint">
          {blocked
            ? "Decision buttons are disabled until the appraisal is Done."
            : "Decision buttons are disabled until the note has at least 3 characters."}
        </p>
      )}
      <p className="mt-2 text-xs text-zf-faint">Decisions are saved to the Zulu Fund server; in MVP mode they are recorded in your browser.</p>
    </Card>
  );
}
