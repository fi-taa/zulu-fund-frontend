"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import AppraisalForm from "@/components/AppraisalForm";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import StageBoard from "@/components/StageBoard";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { validateAppraisalInput } from "@/lib/validation";
import type { Appraisal, AppraisalStatus } from "@/lib/types";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { fileHref } from "@/lib/file-href";

const STAGES: AppraisalStatus[] = ["Not started", "In progress", "Done"];

export default function AppraisalsPage() {
  const { appraisals, applications, loaded, setAppraisal, formatMoney } = useStore();
  const [showForm, setShowForm] = useState(false);
  const [view, setView] = useState<"board" | "list">("board");
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    applicationId: "", propertyType: "Project site", location: "",
    sizeSqm: 100, condition: "Good", estimatedValue: 1000000,
    basis: "Comparable sales", valuationDate: "2026-12-03", confidence: "Medium" as Appraisal["confidence"],
    status: "In progress" as Appraisal["status"],
  });

  const stageColumns = useMemo(
    () =>
      STAGES.map((stage) => {
        const items = appraisals.filter((a) => a.status === stage);
        const total = items.reduce((s, a) => s + a.estimatedValue, 0);
        return {
          id: stage,
          label: stage,
          items,
          totalLabel: formatMoney(total),
        };
      }),
    [appraisals, formatMoney],
  );

  if (!loaded) return <LoadingSkeleton rows={5} label="Loading appraisals" />;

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
    if (!r.ok) { setError(r.error ?? "Could not save the appraisal."); return; }
    setShowForm(false);
  };

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Appraisal queue</h1>
          <p className="zf-lede">
            Opens the file Appraisal tab. Full valuation editor stays on the appraisal detail.
            {" "}
            {appraisals.filter((a) => a.status === "Done").length} done ·{" "}
            {appraisals.filter((a) => a.status !== "Done").length} pending ·{" "}
            {withoutAppraisal.length} application{withoutAppraisal.length === 1 ? "" : "s"} without an appraisal
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Appraisals layout"
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: "board", label: "Board" },
              { value: "list", label: "List" },
            ]}
          />
          <button onClick={() => setShowForm((v) => !v)} className="zf-btn-primary h-8 px-3 text-xs">
            {showForm ? "Close form" : "New appraisal"}
          </button>
        </div>
      </header>

      <p className="rounded-zf border border-zf-border bg-zf-raised px-3 py-2 text-[13px] text-zf-muted">
        A decision is blocked until the linked appraisal is <strong className="text-zf-ink">Done</strong>.
        Comparables older than 6 months are flagged stale.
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
              {withoutAppraisal.length === 0 && <span className="mt-1 block text-xs font-normal text-zf-muted">Every undecided application already has an appraisal.</span>}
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
          {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
          <button onClick={() => void create()} className="mt-4 zf-btn-primary">Create appraisal</button>
          <p className="mt-2 text-xs text-zf-muted">Creating an appraisal links it to the application, so the decision gate can see it.</p>
        </section>
      )}

      {appraisals.length === 0 ? (
        <EmptyState title="No appraisals yet" body="Create one for an application above." />
      ) : view === "board" ? (
        <StageBoard
          columns={stageColumns}
          getKey={(a) => a.id}
          emptyLabel="None in this stage"
          renderCard={(a) => {
            const app = applications.find((x) => x.id === a.applicationId);
            return (
              <Link
                href={a.applicationId ? fileHref(a.applicationId, "appraisal") : `/appraisals/${a.id}`}
                className="block rounded-zf border border-zf-border bg-zf-surface p-3 shadow-zf transition duration-150 hover:border-zf-action/40 hover:bg-zf-action-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-action"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                  <span className="min-w-0 truncate text-[13px] font-semibold text-zf-ink">
                    {app?.applicantName ?? a.applicationId}
                  </span>
                  <StatusBadge status={a.status} />
                </div>
                <span className="mt-0.5 block truncate text-[11px] text-zf-muted">{a.id} · {a.location}</span>
                <p className="zf-num mt-2 text-[13px] font-semibold text-zf-ink">{formatMoney(a.estimatedValue)}</p>
                <p className="mt-1 text-[11px] text-zf-muted">
                  {a.confidence} confidence · {a.valuationDate}
                </p>
              </Link>
            );
          }}
        />
      ) : (
        <div className="space-y-4">
          {appraisals.map((a) => (
            <div key={a.id}>
              <div className="mb-1 flex items-center gap-2 text-sm">
                <StatusBadge status={a.status} />
                <StatusBadge status={a.confidence} />
                <span className="text-zf-muted">Valued at {formatMoney(a.estimatedValue)}</span>
              </div>
              <AppraisalForm appraisal={a} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
