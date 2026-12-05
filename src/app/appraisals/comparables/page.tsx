"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import EmptyState from "@/components/EmptyState";
import { isStaleComparable } from "@/lib/rules";

export default function ComparablesPage() {
  const { appraisals, loaded, formatMoney } = useStore();
  if (!loaded) return <p className="text-zf-muted">Loading…</p>;
  const rows = appraisals
    .flatMap((a) => a.comparables.map((c) => ({ appraisal: a, comparable: c })))
    .sort((a, b) => {
      const as = isStaleComparable(a.comparable.saleDate) ? 0 : 1;
      const bs = isStaleComparable(b.comparable.saleDate) ? 0 : 1;
      if (as !== bs) return as - bs;
      return a.comparable.saleDate.localeCompare(b.comparable.saleDate);
    });
  const stale = rows.filter((r) => isStaleComparable(r.comparable.saleDate));
  return (
    <div className="space-y-5">
      <Link href="/appraisals" className="text-sm font-semibold hover:underline">← Back to appraisals</Link>
      <header>
        <h1 className="zf-h1">Comparable sales</h1>
        <p className="zf-lede">{rows.length} comparables across {appraisals.length} appraisals · {stale.length} stale (older than 6 months). Stale rows sort first — current evidence is the point of challenge #3.</p>
      </header>
      {rows.length === 0 ? (
        <EmptyState title="No comparable sales yet" body="Appraisals have no comparables recorded. Add them when valuing a project." />
      ) : (
      <div className="zf-table-wrap">
        <table className="zf-table min-w-[680px]">
          <thead><tr>
            <th>Comparable</th><th>Sale date</th><th className="text-right">Price</th>
            <th className="text-right">Distance</th><th>Appraisal</th><th>Freshness</th>
          </tr></thead>
          <tbody>
            {rows.map(({ appraisal, comparable }) => {
              const staleRow = isStaleComparable(comparable.saleDate);
              return (
              <tr key={comparable.id} className={staleRow ? "bg-zf-warn-soft/60" : undefined}>
                <td className="font-medium">{comparable.address}</td>
                <td>{comparable.saleDate}</td>
                <td className="zf-num text-right">{formatMoney(comparable.price)}</td>
                <td className="zf-num text-right">{comparable.distanceKm} km</td>
                <td><Link href={`/appraisals/${appraisal.id}`} className="hover:underline">{appraisal.id}</Link></td>
                <td>
                  {staleRow ? (
                    <span className="rounded-full bg-zf-warn-soft px-2.5 py-0.5 text-xs font-semibold text-zf-warn-ink">Stale — over 6 months old</span>
                  ) : (
                    <span className="rounded-full bg-zf-ok-soft px-2.5 py-0.5 text-xs font-semibold text-zf-ok-ink">Current</span>
                  )}
                </td>
              </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
