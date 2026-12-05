"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import MetricStrip from "@/components/MetricStrip";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { Watchlist } from "@/lib/types";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function BorrowersPage() {
  const { borrowers, loaded, formatMoney } = useStore();
  const [query, setQuery] = useState("");
  const [watch, setWatch] = useState<"All" | Watchlist>("All");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return borrowers.filter((b) => {
      if (watch !== "All" && b.watchlist !== watch) return false;
      if (!q) return true;
      return b.name.toLowerCase().includes(q) || b.email.toLowerCase().includes(q) || b.location.toLowerCase().includes(q);
    });
  }, [borrowers, query, watch]);

  if (!loaded) return <LoadingSkeleton rows={5} label="Loading borrowers" />;

  const atRisk = borrowers.filter((b) => b.watchlist !== "Green").length;

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Borrowers</h1>
          <p className="zf-lede">Project promoters with loans or applications in the MVP book.</p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Borrowers", value: borrowers.length },
          { label: "At risk", value: atRisk, tone: atRisk ? "warn" : "ok" },
          {
            label: "Active loans",
            value: borrowers.reduce((s, b) => s + b.activeLoans, 0),
          },
        ]}
      />

      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, email, place…"
          aria-label="Search borrowers"
          className="min-w-56 flex-1"
        />
        <SegmentedControl
          ariaLabel="Filter by watchlist"
          size="sm"
          value={watch}
          onChange={setWatch}
          options={[
            { value: "All", label: "All" },
            { value: "Green", label: "Green" },
            { value: "Amber", label: "Amber" },
            { value: "Red", label: "Red" },
          ]}
        />
      </div>

      <div className="zf-table-wrap">
        <table className="zf-table min-w-[680px]">
          <thead>
            <tr>
              <th>Borrower</th>
              <th>Location</th>
              <th className="text-right">Borrowed</th>
              <th className="text-right">Loans</th>
              <th className="text-right">Missed</th>
              <th>Watch</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((b) => (
              <tr key={b.id}>
                <td>
                  <Link href={`/borrowers/${b.id}`} className="font-semibold hover:underline">
                    {b.name}
                  </Link>
                  <span className="block text-xs text-zf-muted">{b.email}</span>
                </td>
                <td>{b.location}</td>
                <td className="zf-num text-right">{formatMoney(b.totalBorrowed)}</td>
                <td className="zf-num text-right">{b.activeLoans}</td>
                <td className="zf-num text-right">{b.missedPayments}</td>
                <td>
                  <StatusBadge status={b.watchlist} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
