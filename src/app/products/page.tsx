"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import MetricStrip from "@/components/MetricStrip";
import { Button } from "@/components/ui/button";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function ProductsPage() {
  const { products, loaded, formatMoney } = useStore();
  if (!loaded) return <LoadingSkeleton rows={4} label="Loading products" />;

  const active = products.filter((p) => p.active).length;

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Loan products</h1>
          <p className="zf-lede">Project, working capital, SME, lease — illustrative rates only.</p>
        </div>
        <Button asChild size="sm">
          <Link href="/products/new">New product</Link>
        </Button>
      </header>

      <MetricStrip
        items={[
          { label: "Products", value: products.length },
          { label: "Active", value: active, tone: "ok" },
        ]}
        trailing="Rates are MVP parameters, not a DBE claim"
      />

      <div className="grid gap-3 md:grid-cols-2">
        {products.map((p) => (
          <article key={p.id} className="rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf transition duration-150 hover:border-zf-action/35">
            <div className="flex items-start justify-between gap-2">
              <h2 className="text-[15px] font-semibold text-zf-ink">
                <Link href={`/products/${p.id}`} className="hover:text-zf-action hover:underline">
                  {p.name}
                </Link>
              </h2>
              <StatusBadge status={p.active ? "Active" : "Inactive"} tone={p.active ? "good" : "neutral"} />
            </div>
            <p className="mt-1 text-[13px] text-zf-muted">{p.description}</p>
            <dl className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Rate</dt>
                <dd className="zf-num font-semibold text-zf-ink">{p.minRatePct}–{p.maxRatePct}%</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Max term</dt>
                <dd className="zf-num font-semibold text-zf-ink">{p.maxTermYears}y</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Max LTV</dt>
                <dd className="zf-num font-semibold text-zf-ink">{p.maxLtvPct}%</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Max amount</dt>
                <dd className="zf-num font-semibold text-zf-ink">{formatMoney(p.maxAmount)}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Sector</dt>
                <dd className="text-zf-ink">{p.sector ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Grace / equity</dt>
                <dd className="text-zf-ink">{p.graceYears ?? 0}y · {p.equityPct ?? 25}%</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </div>
  );
}
