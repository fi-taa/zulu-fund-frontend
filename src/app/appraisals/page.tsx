"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import AppraisalForm from "@/components/AppraisalForm";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import { validateAppraisalInput } from "@/lib/validation";
import type { Appraisal } from "@/lib/types";

export default function AppraisalsPage() {
  const { appraisals, applications, loaded, setAppraisal, formatMoney } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    applicationId: "", propertyType: "Project site", location: "",
    sizeSqm: 100, condition: "Good", estimatedValue: 1000000,
    basis: "Comparable sales", valuationDate: "2026-12-03", confidence: "Medium" as Appraisal["confidence"],
    status: "In progress" as Appraisal["status"],
  });

  if (!loaded) return <p className="text-slate-500" role="status">Loading appraisals…</p>;

  const withoutAppraisal = applications.filter(
    (a) => !a.appraisalId && a.status !== "Decided",
  );

  const create = async () => {
    setError(null);
    if (!form.applicationId) { setError("Choose an application first."); return; }
    const fieldErrors = validateAppraisalInput({ estimatedValue: form.estimatedValue, sizeSqm: form.sizeSqm, valuationDate: form.valuationDate });
    if (fieldErrors.estimatedValue || fieldErrors.sizeSqm || fieldErrors.valuationDate) {
      setError(Object.values(fieldErrors).join(" "));
      return;
    }
    const r = await setAppraisal({
      id: `APR-${Date.now()}`,
      applicationId: form.applicationId,
      propertyType: form.propertyType, location: form.location || "—",
      sizeSqm: form.sizeSqm, condition: form.condition, comparables: [],
      estimatedValue: form.estimatedValue, basis: form.basis,
      valuationDate: form.valuationDate, confidence: form.confidence, status: form.status,
    });
    // A server rejection is not saved — keep the form open and show
    // it instead of closing (Cycle 14).
    if (!r.ok) { setError(r.error ?? "Could not save the appraisal."); return; }
    setShowForm(false);
  };

  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Appraisals</h1>
          <p className="zf-lede">
            {appraisals.filter((a) => a.status === "Done").length} done ·{" "}
            {appraisals.filter((a) => a.status !== "Done").length} pending ·{" "}
            {withoutAppraisal.length} application{withoutAppraisal.length === 1 ? "" : "s"} without an appraisal yet
          </p>
        </div>
        <button onClick={() => setShowForm((v) => !v)} className="zf-btn-primary">
          {showForm ? "Close form" : "+ New appraisal"}
        </button>
      </header>

      <p className="rounded-md bg-slate-100 p-3 text-sm text-slate-700">
        A decision is blocked until the linked appraisal is <strong>Done</strong>. Comparable sales
        older than 6 months are flagged <strong>Stale</strong> — they should not carry the valuation alone.
      </p>

      {showForm && (
        <section className="zf-card">
          <h2 className="font-semibold">New appraisal</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <label className="zf-label">
              Application
              <select value={form.applicationId} onChange={(e) => setForm({ ...form, applicationId: e.target.value })} className="zf-select">
                <option value="">Choose…</option>
                {withoutAppraisal.map((a) => (
                  <option key={a.id} value={a.id}>{a.id} — {a.applicantName}</option>
                ))}
              </select>
              {withoutAppraisal.length === 0 && <span className="mt-1 block text-xs font-normal text-slate-500">Every undecided application already has an appraisal.</span>}
            </label>
            {([
              ["Property type", "propertyType", "text"],
              ["Location", "location", "text"],
              ["Condition", "condition", "text"],
              ["Basis", "basis", "text"],
              ["Size (m²)", "sizeSqm", "number"],
              ["Estimated value (ETB)", "estimatedValue", "number"],
              ["Valuation date", "valuationDate", "date"],
            ] as const).map(([label, key, type]) => (
              <label key={key} className="zf-label">
                {label}
                <input
                  type={type} value={form[key] as string | number}
                  onChange={(e) => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) || 0 : e.target.value })}
                  className="zf-input"
                />
              </label>
            ))}
            <label className="zf-label">
              Confidence
              <select value={form.confidence} onChange={(e) => setForm({ ...form, confidence: e.target.value as Appraisal["confidence"] })} className="zf-select">
                <option>High</option><option>Medium</option><option>Low</option>
              </select>
            </label>
            <label className="zf-label">
              Status
              <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Appraisal["status"] })} className="zf-select">
                <option>Not started</option><option>In progress</option><option>Done</option>
              </select>
            </label>
          </div>
          {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
          <button onClick={() => void create()} className="mt-4 zf-btn-primary">Create appraisal</button>
          <p className="mt-2 text-xs text-slate-500">Creating an appraisal links it to the application, so the decision gate can see it.</p>
        </section>
      )}

      {appraisals.length === 0 ? (
        <EmptyState title="No appraisals yet" body="Create one for an application above." />
      ) : (
        <div className="space-y-4">
          {appraisals.map((a) => (
            <div key={a.id}>
              <div className="mb-1 flex items-center gap-2 text-sm">
                <StatusBadge status={a.status} />
                <StatusBadge status={a.confidence} />
                <span className="text-slate-500">Valued at {formatMoney(a.estimatedValue)}</span>
              </div>
              <AppraisalForm appraisal={a} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
