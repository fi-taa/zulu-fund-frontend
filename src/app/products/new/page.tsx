"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";
import { validateProductInput, type FieldErrors } from "@/lib/validation";

export default function NewProductPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({ name: "", description: "", sector: "", minRatePct: 7, maxRatePct: 13, maxLtvPct: 80, maxTermYears: 20, minMonthlyIncome: 15000, maxAmount: 5000000, graceYears: 1, equityPct: 25 });
  const submit = async () => {
    setError(null);
    const fieldErrors = validateProductInput(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) { setError("Please fix the highlighted fields below."); return; }
    try {
      const res = await fetch(`${API_BASE_URL}/api/products`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name, description: form.description, sector: form.sector, min_rate_pct: form.minRatePct, max_rate_pct: form.maxRatePct, max_ltv_pct: form.maxLtvPct, max_term_years: form.maxTermYears, min_monthly_income: form.minMonthlyIncome, max_amount: form.maxAmount, grace_years: form.graceYears, equity_pct: form.equityPct, active: true }),
      });
      if (!res.ok) throw new Error("Backend rejected the product");
      router.push("/products");
    } catch {
      setError("Could not save — is the Zulu Fund server running? The product was not created.");
    }
  };
  return (
    <div className="space-y-5">
      <Link href="/products" className="text-sm font-semibold hover:underline">← Back to products</Link>
      <header>
        <h1 className="zf-h1">New loan product</h1>
        <p className="zf-lede">Saved to the Zulu Fund server. MVP only. Rates entered here are illustrative only — actual rates are set by DBE policy and confirmed with DBE at immersion.</p>
      </header>
      <section className="zf-card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="zf-label">Name
            <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} aria-invalid={errors.name ? true : undefined} className="zf-input" />
            {errors.name && <span className="mt-1 block text-sm font-normal text-zf-danger-ink" role="alert">{errors.name}</span>}</label>
          <label className="zf-label">Sector
            <input value={form.sector} onChange={(e) => setForm({ ...form, sector: e.target.value })} className="zf-input" /></label>
          <label className="zf-label sm:col-span-2">Description
            <input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="zf-input" /></label>
          {([
            ["Min illustrative rate (%)", "minRatePct"], ["Max illustrative rate (%)", "maxRatePct"], ["Max LTV (%)", "maxLtvPct"],
            ["Max term (years)", "maxTermYears"], ["Min monthly income (ETB)", "minMonthlyIncome"],
            ["Max amount (ETB)", "maxAmount"], ["Grace (years)", "graceYears"], ["Equity (%)", "equityPct"],
          ] as const).map(([label, key]) => (
            <label key={key} className="zf-label">{label}
              <input type="number" value={form[key] as number} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) || 0 })} aria-invalid={errors[key] ? true : undefined} className="zf-input" />
              {errors[key] && <span className="mt-1 block text-sm font-normal text-zf-danger-ink" role="alert">{errors[key]}</span>}</label>
          ))}
        </div>
        {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
        <button onClick={() => void submit()} className="mt-4 zf-btn-primary">Create product</button>
      </section>
    </div>
  );
}
