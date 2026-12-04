"use client";

import Link from "next/link";
import type { Application, Appraisal } from "@/lib/types";
import { Button } from "@/components/ui/button";

/** Challenge #2 checklist: what still blocks a committee-ready decision. */
export default function DecisionReadiness({
  application,
  appraisal,
  rulesPass,
  onGoDecision,
}: {
  application: Application;
  appraisal: Appraisal | undefined;
  rulesPass: boolean;
  onGoDecision?: () => void;
}) {
  if (application.decision) return null;

  const docsDone = application.documents.filter((d) => d.complete).length;
  const docsTotal = application.documents.length;
  const docsOk = docsDone === docsTotal && docsTotal > 0;
  const appraisalDone = appraisal?.status === "Done";
  const ready = docsOk && appraisalDone;

  const rows: { label: string; ok: boolean; detail: string; href?: string }[] = [
    {
      label: "Documents verified",
      ok: docsOk,
      detail: `${docsDone}/${docsTotal} complete`,
      href: undefined,
    },
    {
      label: "Appraisal Done",
      ok: appraisalDone,
      detail: appraisal ? appraisal.status : "No appraisal linked",
      href: appraisal ? `/appraisals/${appraisal.id}` : "/appraisals/new",
    },
    {
      label: "Product rules",
      ok: rulesPass,
      detail: rulesPass ? "All checks pass" : "One or more fail — explain in the decision note",
    },
  ];

  return (
    <section className="zf-card border-zf-action/25" aria-label="Decision readiness">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zf-ink">Ready for a lending decision?</h2>
          <p className="mt-1 text-sm text-zf-muted">
            Challenge #2: one complete file — docs, appraisal evidence, rules — then a written decision.
          </p>
        </div>
        {ready ? (
          <Button type="button" size="sm" onClick={onGoDecision}>Go to decision</Button>
        ) : (
          <span className="rounded-full bg-zf-warn-soft px-2.5 py-1 text-xs font-semibold text-zf-warn-ink">
            Not ready yet
          </span>
        )}
      </div>
      <ul className="mt-4 space-y-2">
        {rows.map((r) => (
          <li key={r.label} className="flex flex-wrap items-center justify-between gap-2 rounded-zf border border-zf-border px-3 py-2.5 text-sm">
            <span className="font-medium text-zf-ink">{r.label}</span>
            <span className="flex items-center gap-2">
              <span className="text-zf-muted">{r.detail}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${r.ok ? "bg-zf-ok-soft text-zf-ok-ink" : "bg-zf-warn-soft text-zf-warn-ink"}`}>
                {r.ok ? "Ready" : "Needed"}
              </span>
              {r.href && !r.ok && (
                <Link href={r.href} className="text-xs font-semibold text-zf-action underline">Open →</Link>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
