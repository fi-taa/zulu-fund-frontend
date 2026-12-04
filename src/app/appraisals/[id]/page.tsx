"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import AppraisalForm from "@/components/AppraisalForm";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import { isStaleComparable } from "@/lib/rules";

export default function AppraisalDetailPage() {
  const params = useParams();
  const { appraisals, applications, loaded, formatMoney } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const appraisal = appraisals.find((a) => a.id === params.id);
  if (!appraisal) return <div className="space-y-4"><EmptyState title="Appraisal not found" body={`No appraisal with ID ${params.id}.`} /><Link href="/appraisals" className="font-semibold hover:underline">← Back to appraisals</Link></div>;
  const app = applications.find((a) => a.id === appraisal.applicationId);
  const staleCount = appraisal.comparables.filter((c) => isStaleComparable(c.saleDate)).length;
  return (
    <div className="space-y-5">
      <Link href="/appraisals" className="text-sm font-semibold hover:underline">← Back to appraisals</Link>
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">{appraisal.location} — {appraisal.propertyType}</h1>
          <p className="zf-lede">Appraisal {appraisal.id} · Valued {appraisal.valuationDate} · {appraisal.basis}</p>
        </div>
        <span className="flex gap-2"><StatusBadge status={appraisal.status} /><StatusBadge status={appraisal.confidence} /></span>
      </header>
      <dl className="zf-card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["Estimated value", formatMoney(appraisal.estimatedValue)], ["Size", `${appraisal.sizeSqm} m²`], ["Condition", appraisal.condition], ["Stale comparables", `${staleCount} of ${appraisal.comparables.length}`]].map(([k, v]) => (
          <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{k}</dt><dd className="font-semibold zf-num">{v}</dd></div>
        ))}
      </dl>
      {app && (
        <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-700">
          Linked application: <Link href={`/applications/${app.id}`} className="font-semibold underline">{app.id} — {app.applicantName} ({app.projectName ?? app.propertyType})</Link> · Status <strong>{app.status}</strong>
          {app.decision ? ` · Decision: ${app.decision.outcome}` : " · No decision yet — it stays blocked until this appraisal is Done."}
        </p>
      )}
      <AppraisalForm appraisal={appraisal} />
      <p className="text-sm text-slate-500"><Link href="/appraisals/comparables" className="font-semibold hover:underline">See all comparables across the portfolio →</Link></p>
    </div>
  );
}
