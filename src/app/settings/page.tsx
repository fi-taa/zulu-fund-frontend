"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { validateSettingsInput, type FieldErrors } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function SettingsPage() {
  const { settings, loaded, saveSettings } = useStore();
  const [form, setForm] = useState({
    maxLtvPct: 80,
    maxTermYears: 20,
    minMonthlyIncome: 15000,
    maxAffordabilityPct: 50,
    defaultRatePct: 12,
    usdRate: 162,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [msgIsError, setMsgIsError] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({
      maxLtvPct: settings.maxLtvPct,
      maxTermYears: settings.maxTermYears,
      minMonthlyIncome: settings.minMonthlyIncome,
      maxAffordabilityPct: settings.maxAffordabilityPct,
      defaultRatePct: settings.defaultRatePct,
      usdRate: settings.usdRate,
    });
  }, [settings]);

  if (!loaded) return <LoadingSkeleton rows={4} label="Loading settings" />;

  const save = async () => {
    setMsg(null);
    const fieldErrors = validateSettingsInput(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      setMsg("Please fix the highlighted fields below.");
      return;
    }
    setSaving(true);
    const r = await saveSettings({ ...form, companyName: settings.companyName });
    setSaving(false);
    if (!r.ok) {
      setMsgIsError(true);
      setMsg(r.error ?? "Could not save the settings.");
      return;
    }
    setMsgIsError(false);
    setMsg("Saved — applied here and sent to the server when reachable.");
  };

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Settings</h1>
          <p className="zf-lede">Lending rules the product-rules panel checks on each application.</p>
        </div>
      </header>

      <section className="rounded-zf-lg border border-zf-border bg-zf-surface p-5 shadow-zf">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {(
            [
              ["Max LTV (%)", "maxLtvPct"],
              ["Max term (years)", "maxTermYears"],
              ["Min monthly income (ETB)", "minMonthlyIncome"],
              ["Max affordability (%)", "maxAffordabilityPct"],
              ["Default rate (%)", "defaultRatePct"],
              ["USD rate (ETB per USD)", "usdRate"],
            ] as const
          ).map(([label, key]) => (
            <label key={key} className="zf-label">
              {label}
              <input
                type="number"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) || 0 })}
                aria-invalid={errors[key] ? true : undefined}
                className="zf-input"
              />
              {errors[key] && (
                <span className="mt-1 block text-sm font-normal text-zf-danger-ink" role="alert">
                  {errors[key]}
                </span>
              )}
            </label>
          ))}
        </div>
        <Button disabled={saving} onClick={() => void save()} className="mt-4">
          {saving ? "Saving…" : "Save settings"}
        </Button>
        {msg && (
          <p
            className={`mt-2 text-sm ${msgIsError ? "text-zf-danger-ink" : "text-zf-muted"}`}
            role={msgIsError ? "alert" : "status"}
          >
            {msg}
          </p>
        )}
      </section>
    </div>
  );
}
