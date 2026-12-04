"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { validateSettingsInput, type FieldErrors } from "@/lib/validation";

export default function SettingsPage() {
  const { settings, loaded, saveSettings } = useStore();
  const [form, setForm] = useState({ maxLtvPct: 80, maxTermYears: 20, minMonthlyIncome: 15000, maxAffordabilityPct: 50, defaultRatePct: 12, usdRate: 162 });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [msg, setMsg] = useState<string | null>(null);
  const [msgIsError, setMsgIsError] = useState(false);
  const [saving, setSaving] = useState(false);

  // Initialise from the loaded settings in an effect, not during render.
  useEffect(() => {
    setForm({ maxLtvPct: settings.maxLtvPct, maxTermYears: settings.maxTermYears, minMonthlyIncome: settings.minMonthlyIncome, maxAffordabilityPct: settings.maxAffordabilityPct, defaultRatePct: settings.defaultRatePct, usdRate: settings.usdRate });
  }, [settings]);

  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const save = async () => {
    setMsg(null);
    const fieldErrors = validateSettingsInput(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) { setMsg("Please fix the highlighted fields below."); return; }
    setSaving(true);
    const r = await saveSettings({ ...form, companyName: settings.companyName });
    setSaving(false);
    // A server rejection is not applied — say so instead of the
    // success message (Cycle 14).
    if (!r.ok) { setMsgIsError(true); setMsg(r.error ?? "Could not save the settings."); return; }
    setMsgIsError(false);
    setMsg("Saved — applied here and sent to the Zulu Fund server when it is reachable. The product-rules panels and the currency toggle use these values immediately.");
  };
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Settings</h1>
          <p className="zf-lede">Lending rules and MVP rates for Zulu Fund. These are the rules the product-rules panel on each application checks against. MVP only — in production, changing these is an admin action with an audit entry.</p>
        </div>
      </header>
      <section className="zf-card">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {([
            ["Max LTV (%)", "maxLtvPct"], ["Max term (years)", "maxTermYears"], ["Min monthly income (ETB)", "minMonthlyIncome"],
            ["Max affordability (%)", "maxAffordabilityPct"], ["Default rate (%)", "defaultRatePct"], ["USD rate (ETB per USD, MVP — Dec 2026: ~162)", "usdRate"],
          ] as const).map(([label, key]) => (
            <label key={key} className="zf-label">{label}
              <input type="number" value={form[key]} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) || 0 })} aria-invalid={errors[key] ? true : undefined} className="zf-input" />
              {errors[key] && <span className="mt-1 block text-sm font-normal text-red-700" role="alert">{errors[key]}</span>}
            </label>
          ))}
        </div>
        <button disabled={saving} onClick={() => void save()} className="zf-btn-primary mt-4">{saving ? "Saving…" : "Save settings"}</button>
        {msg && <p className={`mt-2 text-sm ${msgIsError ? "text-red-700" : "text-slate-700"}`} role={msgIsError ? "alert" : "status"}>{msg}</p>}
      </section>
    </div>
  );
}
