"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";

export default function ProductsPage() {
  const { products, loaded, formatMoney } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Loan products</h1>
          <p className="zf-lede">DBE-style products: project / investment loans, working capital, SME loans, lease and idea financing. Rates set by DBE policy and confirmed with DBE at immersion (the MVP uses illustrative rates only).</p>
        </div>
        <Link href="/products/new" className="zf-btn-primary">+ New product</Link>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {products.map((p) => (
          <article key={p.id} className="zf-card zf-card-hover">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-lg font-semibold"><Link href={`/products/${p.id}`} className="hover:underline">{p.name}</Link></h2>
              <StatusBadge status={p.active ? "Done" : "Not started"} />
            </div>
            <p className="mt-1 text-sm text-slate-600">{p.description}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-sm">
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Illustrative rate</dt><dd className="font-semibold zf-num">{p.minRatePct}–{p.maxRatePct}%</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Max term</dt><dd className="font-semibold zf-num">{p.maxTermYears} years</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Max LTV</dt><dd className="font-semibold zf-num">{p.maxLtvPct}%</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Max amount</dt><dd className="font-semibold zf-num">{formatMoney(p.maxAmount)}</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sector</dt><dd>{p.sector ?? "—"}</dd></div>
              <div><dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">Grace / equity</dt><dd>{p.graceYears ?? 0}y grace · {p.equityPct ?? 25}% equity</dd></div>
            </dl>
          </article>
        ))}
      </div>
      <p className="text-xs text-slate-500">Illustrative rates only — these ranges are MVP parameters, not a DBE rate claim. Actual rates are set by DBE policy and confirmed with DBE at immersion.</p>
    </div>
  );
}
