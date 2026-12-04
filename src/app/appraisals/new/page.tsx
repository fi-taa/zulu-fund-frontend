"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { validateAppraisalInput, type FieldErrors } from "@/lib/validation";
import type { Appraisal } from "@/lib/types";

export default function NewAppraisalPage() {
  const { applications, setAppraisal } = useStore();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const eligible = applications.filter((a) => !a.appraisalId && a.status !== "Decided");
  const [form, setForm] = useState({ applicationId: "", propertyType: "", location: "", sizeSqm: 100, condition: "Good", estimatedValue: 1000000, basis: "Comparable sales", valuationDate: "2026-12-03", confidence: "Medium" as Appraisal["confidence"], status: "In progress" as Appraisal["status"] });
  const create = async () => {
    setError(null);
    if (!form.applicationId) { setError("Choose an application first."); return; }
    const fieldErrors = validateAppraisalInput({ estimatedValue: form.estimatedValue, sizeSqm: form.sizeSqm, valuationDate: form.valuationDate });
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) { setError("Please fix the highlighted fields below."); return; }
    const app = applications.find((a) => a.id === form.applicationId);
    const r = await setAppraisal({
      id: `APR-${Date.now()}`,
      applicationId: form.applicationId,
      propertyType: form.propertyType || app?.propertyType || "Project site",
      location: form.location || app?.location || "—",
      sizeSqm: form.sizeSqm, condition: form.condition, comparables: [],
      estimatedValue: form.estimatedValue, basis: form.basis,
      valuationDate: form.valuationDate, confidence: form.confidence, status: form.status,
    });
    // A server rejection is not saved — stay on the page and show it
    // instead of navigating away (Cycle 14).
    if (!r.ok) { setError(r.error ?? "Could not save the appraisal."); return; }
    router.push("/appraisals");
  };
  return (
    <div className="space-y-5">
      <Link href="/appraisals" className="text-sm font-semibold hover:underline">← Back to appraisals</Link>
      <header>
        <h1 className="zf-h1">New appraisal</h1>
        <p className="zf-lede">Value a project site or plant from comparable evidence. A decision stays blocked until this appraisal is marked Done.</p>
      </header>
      <section className="zf-card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="zf-label">Application
            <select value={form.applicationId} onChange={(e) => { const a = applications.find((x) => x.id === e.target.value); setForm({ ...form, applicationId: e.target.value, propertyType: a?.propertyType ?? "", location: a?.location ?? "" }); }} className="zf-select">
              <option value="">Choose…</option>
              {eligible.map((a) => <option key={a.id} value={a.id}>{a.id} — {a.applicantName} ({a.projectName ?? a.propertyType})</option>)}
            </select>
            {eligible.length === 0 && <span className="mt-1 block text-xs font-normal text-zf-muted">Every undecided application already has an appraisal.</span>}</label>
          {([
            ["Asset type", "propertyType", "text"], ["Location", "location", "text"], ["Condition", "condition", "text"],
            ["Basis", "basis", "text"], ["Size (m²)", "sizeSqm", "number"], ["Estimated value (ETB)", "estimatedValue", "number"], ["Valuation date", "valuationDate", "date"],
          ] as const).map(([label, key, type]) => (
            <label key={key} className="zf-label">{label}
              <input type={type} value={form[key] as string | number} onChange={(e) => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) || 0 : e.target.value })} aria-invalid={errors[key] ? true : undefined} className="zf-input" />
              {errors[key] && <span className="mt-1 block text-sm font-normal text-zf-danger-ink" role="alert">{errors[key]}</span>}</label>
          ))}
          <label className="zf-label">Confidence
            <select value={form.confidence} onChange={(e) => setForm({ ...form, confidence: e.target.value as Appraisal["confidence"] })} className="zf-select"><option>High</option><option>Medium</option><option>Low</option></select></label>
          <label className="zf-label">Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Appraisal["status"] })} className="zf-select"><option>Not started</option><option>In progress</option><option>Done</option></select></label>
        </div>
        {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
        <button onClick={() => void create()} className="mt-4 zf-btn-primary">Create appraisal</button>
      </section>
    </div>
  );
}
