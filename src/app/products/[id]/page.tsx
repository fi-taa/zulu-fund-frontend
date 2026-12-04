"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import EmptyState from "@/components/EmptyState";
import { API_BASE_URL } from "@/lib/api";

export default function ProductDetailPage() {
  const params = useParams();
  const { products, applications, loaded, formatMoney } = useStore();
  const [check, setCheck] = useState<{ passed: boolean; checks: { rule: string; value: number | boolean; passed: boolean }[] } | null>(null);
  const [checkError, setCheckError] = useState<string | null>(null);
  if (!loaded) return <p className="text-zf-muted">Loading…</p>;
  const product = products.find((p) => p.id === params.id);
  if (!product) return <div className="space-y-4"><EmptyState title="Product not found" body={`No product with ID ${params.id}.`} /><Link href="/products" className="font-semibold hover:underline">← Back to products</Link></div>;
  const matching = applications.filter((a) => a.sector && product.sector?.includes(a.sector));
  const runCheck = async () => {
    setCheckError(null);
    try {
      const res = await fetch(`${API_BASE_URL}/api/products/${product.id}/rules-check`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product_id: product.id, loan_amount: 900000, property_value: 1500000, term_years: 15, monthly_income: 85000, annual_rate_pct: 11 }),
      });
      if (!res.ok) throw new Error();
      setCheck(await res.json());
    } catch { setCheckError("Rules check needs the Zulu Fund server running."); }
  };
  return (
    <div className="space-y-5">
      <Link href="/products" className="text-sm font-semibold hover:underline">← Back to products</Link>
      <header>
        <h1 className="zf-h1">{product.name}</h1>
        <p className="zf-lede">{product.description}</p>
      <p className="mt-1 text-sm text-zf-muted">Illustrative rate only — an MVP parameter, not a DBE rate claim. Actual rates are set by DBE policy and confirmed with DBE at immersion.</p></header>
      <dl className="zf-card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["Illustrative rate", `${product.minRatePct}–${product.maxRatePct}%`], ["Max term", `${product.maxTermYears} years`], ["Max LTV", `${product.maxLtvPct}%`], ["Max amount", formatMoney(product.maxAmount)], ["Min income", formatMoney(product.minMonthlyIncome)], ["Sector", product.sector ?? "—"], ["Grace period", `${product.graceYears ?? 0} years`], ["Equity required", `${product.equityPct ?? 25}%`]].map(([k, v]) => (
          <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-zf-muted">{k}</dt><dd className="font-semibold zf-num">{v}</dd></div>
        ))}
      </dl>
      <section className="zf-card">
        <h2 className="text-lg font-semibold">Rules check (live)</h2>
        <p className="text-sm text-zf-muted">Checks a sample case — ETB 900,000 loan on a ETB 1,500,000 project, 15 years, ETB 85,000/month income, 11% — against this product. The Zulu Fund server checks the rules.</p>
        <button onClick={() => void runCheck()} className="mt-3 zf-btn-primary">Run rules check</button>
        {checkError && <p className="mt-2 text-sm text-zf-danger-ink">{checkError}</p>}
        {check && (
          <div className="mt-3">
            <p className={`font-semibold ${check.passed ? "text-green-700" : "text-zf-danger-ink"}`}>{check.passed ? "Passed all rules" : "Failed one or more rules"}</p>
            <ul className="mt-2 space-y-1 text-sm">{check.checks.map((c) => (
              <li key={c.rule} className="flex justify-between gap-3"><span>{c.rule}</span><span className={c.passed ? "text-green-700" : "text-zf-danger-ink"}>{c.passed ? "Pass" : "Fail"} ({String(c.value)})</span></li>
            ))}</ul>
          </div>
        )}
      </section>
      <section className="zf-card">
        <h2 className="text-lg font-semibold">Applications in this sector</h2>
        {matching.length === 0 ? <p className="mt-2 text-sm text-zf-muted">No MVP applications match this product&apos;s sector yet.</p> : (
          <ul className="mt-2 divide-y">{matching.map((a) => (
            <li key={a.id} className="py-2"><Link href={`/applications/${a.id}`} className="font-medium hover:underline">{a.applicantName}</Link> <span className="text-zf-muted">· {a.projectName ?? a.propertyType} · {formatMoney(a.requestedAmount)}</span></li>
          ))}</ul>
        )}
      </section>
    </div>
  );
}
