"use client";

import { useMemo, useState } from "react";
import { useStore } from "@/lib/store";
import LoanTable from "@/components/LoanTable";
import StatCard from "@/components/StatCard";
import EmptyState from "@/components/EmptyState";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { Watchlist } from "@/lib/types";

export default function LoanBookPage() {
  const { loans, loaded, formatMoney } = useStore();
  const [filter, setFilter] = useState<"All" | Watchlist>("All");

  const filtered = useMemo(
    () => (filter === "All" ? loans : loans.filter((l) => l.watchlist === filter)),
    [loans, filter],
  );

  if (!loaded) return <p className="text-zf-muted" role="status">Loading loan book…</p>;

  const portfolio = loans.reduce((s, l) => s + l.principal, 0);
  const missed = loans.flatMap((l) => l.payments).filter((p) => p.status === "Missed");
  const dueNow = loans.flatMap((l) => l.payments.filter((p) => p.status === "Due"));

  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Loan book &amp; early warning</h1>
          <p className="zf-lede">
            Every booked loan, its payment schedule, and the watchlist. Mark a payment Paid or
            Missed — the watchlist re-derives itself: 1 missed payment → Amber, 2 or more → Red.
          </p>
        </div>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Loans" value={loans.length} note={`Portfolio ${formatMoney(portfolio)}`} />
        <StatCard title="Green" value={loans.filter((l) => l.watchlist === "Green").length} note="On track" />
        <StatCard title="Amber" value={loans.filter((l) => l.watchlist === "Amber").length} note="One missed payment or a warning" />
        <StatCard title="Red" value={loans.filter((l) => l.watchlist === "Red").length} note={`${missed.length} missed payment${missed.length === 1 ? "" : "s"} · ${dueNow.length} due now`} />
      </div>

      <SegmentedControl
        ariaLabel="Filter by watchlist"
        value={filter}
        onChange={setFilter}
        options={([
          ["All", loans.length],
          ["Green", loans.filter((l) => l.watchlist === "Green").length],
          ["Amber", loans.filter((l) => l.watchlist === "Amber").length],
          ["Red", loans.filter((l) => l.watchlist === "Red").length],
        ] as const).map(([w, n]) => ({ value: w, label: `${w} (${n})` }))}
      />

      <section className="zf-card">
        <h2 className="font-semibold">What puts a loan on the watchlist?</h2>
        <ul className="mt-2 list-disc pl-5 text-sm text-zf-muted">
          <li><strong>Missed payment</strong> — marked on the schedule below.</li>
          <li><strong>Income drop</strong> — entered manually as a follow-up note (see Hanna Girma, LN-2004).</li>
          <li><strong>Appraisal value below the loan balance</strong> — flagged on the loan when the valuation no longer covers what is owed.</li>
          <li><strong>Follow-up note / next action</strong> — every loan carries notes with a named next step, so nothing is just a colour.</li>
        </ul>
      </section>

      {filtered.length === 0 ? (
        <EmptyState title={`No ${filter} loans`} body="Try another watchlist filter." />
      ) : (
        <div className="space-y-4">
          {filtered.map((loan) => <LoanTable key={loan.id} loan={loan} />)}
        </div>
      )}
    </div>
  );
}
