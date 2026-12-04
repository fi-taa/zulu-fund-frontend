"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { isStaleComparable } from "@/lib/rules";
import { validateAppraisalInput } from "@/lib/validation";
import type { Appraisal, ComparableSale, Confidence } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function AppraisalForm({ appraisal }: { appraisal: Appraisal }) {
  const { setAppraisal, formatMoney } = useStore();
  const [status, setStatus] = useState(appraisal.status);
  const [value, setValue] = useState(appraisal.estimatedValue);
  const [confidence, setConfidence] = useState<Confidence>(appraisal.confidence);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const staleCount = appraisal.comparables.filter((c) => isStaleComparable(c.saleDate)).length;
  const freshCount = appraisal.comparables.length - staleCount;
  const markingDone = status === "Done";

  const save = async () => {
    const errors = validateAppraisalInput({ estimatedValue: value, sizeSqm: appraisal.sizeSqm, valuationDate: appraisal.valuationDate });
    if (errors.estimatedValue) { setError(errors.estimatedValue); return; }
    setError(null);
    const r = await setAppraisal({ ...appraisal, status, estimatedValue: value, confidence });
    // A server rejection is not saved — show it instead of the
    // "Saved" flash (Cycle 14).
    if (!r.ok) { setError(r.error ?? "Could not save the appraisal."); return; }
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="zf-card">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">{appraisal.location} — {appraisal.propertyType}</h3>
        <span className="text-sm text-zf-muted">Appraisal {appraisal.id} · Application {appraisal.applicationId}</span>
      </div>
      <p className="text-sm text-zf-muted">
        {appraisal.sizeSqm} m² · Condition: {appraisal.condition} · Valued {appraisal.valuationDate} · Basis: {appraisal.basis}
      </p>
      <h4 className="mt-4 font-medium">Comparable sales</h4>
      <p className="text-xs text-zf-muted">
        {appraisal.comparables.length === 0
          ? "No evidence yet — add comparable sales before marking this Done."
          : `${freshCount} current · ${staleCount} stale (older than 6 months). Stale evidence should not carry the valuation alone.`}
      </p>
      <ul className="mt-1 space-y-1 text-sm">
        {appraisal.comparables.map((c: ComparableSale) => (
          <li key={c.id} className="flex flex-wrap gap-2">
            <span>{c.address}</span>
            <span className="zf-num text-zf-muted">{c.saleDate} · {formatMoney(c.price)} · {c.distanceKm} km</span>
            {isStaleComparable(c.saleDate) ? (
              <span className="rounded-full bg-zf-warn-soft px-2 py-0.5 text-xs font-semibold text-zf-warn-ink">Stale — over 6 months old</span>
            ) : (
              <span className="rounded-full bg-zf-ok-soft px-2 py-0.5 text-xs font-semibold text-zf-ok-ink">Current</span>
            )}
          </li>
        ))}
        {appraisal.comparables.length === 0 && <li className="text-zf-muted">No comparable sales yet.</li>}
      </ul>
      {markingDone && appraisal.comparables.length === 0 && (
        <p className="mt-2 rounded-md bg-zf-warn-soft p-2 text-sm text-zf-warn-ink" role="alert">
          Warning: marking this Done with no comparable sales means the decision will rest on a valuation with no evidence.
        </p>
      )}
      {markingDone && appraisal.comparables.length > 0 && freshCount === 0 && (
        <p className="mt-2 rounded-md bg-zf-warn-soft p-2 text-sm text-zf-warn-ink" role="alert">
          Warning: every comparable is stale. Refresh at least one comparable before this valuation carries a decision.
        </p>
      )}
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label htmlFor="appraisal-value">Estimated value (ETB)</Label>
          <Input id="appraisal-value" type="number" min={1} value={value} onChange={(e) => setValue(Number(e.target.value) || 0)} aria-invalid={error ? true : undefined} />
        </div>
        <div className="space-y-1.5">
          <Label>Confidence</Label>
          <Select value={confidence} onValueChange={(v) => setConfidence(v as Confidence)}>
            <SelectTrigger aria-label="Confidence"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Status</Label>
          <Select value={status} onValueChange={(v) => setStatus(v as Appraisal["status"])}>
            <SelectTrigger aria-label="Appraisal status"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Not started">Not started</SelectItem>
              <SelectItem value="In progress">In progress</SelectItem>
              <SelectItem value="Done">Done</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button onClick={() => void save()} className="mt-4">
        Save appraisal
      </Button>
      {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
      {saved && <span className="ml-3 text-sm text-zf-ok">Saved — via the Zulu Fund server, or in your browser in MVP mode.</span>}
    </div>
  );
}
