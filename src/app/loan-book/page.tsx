"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import LoanTable from "@/components/LoanTable";
import StageBoard from "@/components/StageBoard";
import EmptyState from "@/components/EmptyState";
import StatusBadge from "@/components/StatusBadge";
import MetricStrip from "@/components/MetricStrip";
import { SegmentedControl } from "@/components/ui/segmented-control";
import type { Watchlist } from "@/lib/types";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { loanFileHref } from "@/lib/file-href";

const STAGES: Watchlist[] = ["Green", "Amber", "Red"];

export default function LoanBookPage() {
  const { loans, loaded, formatMoney } = useStore();
  const [filter, setFilter] = useState<"All" | Watchlist>("All");
  const [view, setView] = useState<"board" | "list">("board");

  const filtered = useMemo(
    () => (filter === "All" ? loans : loans.filter((l) => l.watchlist === filter)),
    [loans, filter],
  );

  const stageColumns = useMemo(
    () =>
      STAGES.map((stage) => {
        const items = loans.filter((l) => l.watchlist === stage);
        const total = items.reduce((s, l) => s + l.principal, 0);
        return {
          id: stage,
          label: stage,
          items,
          totalLabel: formatMoney(total),
        };
      }),
    [loans, formatMoney],
  );

  if (!loaded) return <LoadingSkeleton rows={5} label="Loading loan book" />;

  const portfolio = loans.reduce((s, l) => s + l.principal, 0);
  const missed = loans.flatMap((l) => l.payments).filter((p) => p.status === "Missed");
  const dueNow = loans.flatMap((l) => l.payments.filter((p) => p.status === "Due"));

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Loan book</h1>
          <p className="zf-lede">
            {loans.length} booked facilities · opens the continuous file on Repay · {formatMoney(portfolio)} portfolio
          </p>
        </div>
        <SegmentedControl
          ariaLabel="Loan book layout"
          size="sm"
          value={view}
          onChange={setView}
          options={[
            { value: "board", label: "Board" },
            { value: "list", label: "List" },
          ]}
        />
      </header>

      <MetricStrip
        items={[
          { label: "Loans", value: loans.length },
          { label: "Green", value: loans.filter((l) => l.watchlist === "Green").length, tone: "ok" },
          { label: "Amber", value: loans.filter((l) => l.watchlist === "Amber").length, tone: "warn" },
          { label: "Red", value: loans.filter((l) => l.watchlist === "Red").length, tone: "danger" },
        ]}
        trailing={`${missed.length} missed · ${dueNow.length} due · ${formatMoney(portfolio)} booked`}
      />

      {view === "board" ? (
        loans.length === 0 ? (
          <EmptyState title="No loans booked" body="Approve an application, then book the loan." />
        ) : (
          <StageBoard
            columns={stageColumns}
            getKey={(l) => l.id}
            emptyLabel="None on this watchlist"
            renderCard={(l) => {
              const action = l.notes[l.notes.length - 1]?.nextAction ?? l.watchReasons[0];
              return (
                <Link
                  href={loanFileHref(l, l.watchlist === "Green" ? "repay" : "watch")}
                  className={`block rounded-zf border border-zf-border bg-zf-surface p-3 shadow-zf transition duration-150 hover:border-zf-action/40 hover:bg-zf-action-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-action ${
                    l.watchlist === "Red"
                      ? "border-l-4 border-l-zf-danger"
                      : l.watchlist === "Amber"
                        ? "border-l-4 border-l-zf-warn"
                        : ""
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                    <span className="min-w-0 truncate text-[13px] font-semibold text-zf-ink">{l.borrowerName}</span>
                    <StatusBadge status={l.watchlist} />
                  </div>
                  <span className="mt-0.5 block truncate text-[11px] text-zf-muted">{l.id}</span>
                  <p className="zf-num mt-2 text-[13px] font-semibold text-zf-ink">{formatMoney(l.principal)}</p>
                  {action ? (
                    <p className="mt-1.5 line-clamp-2 text-[11px] text-zf-muted">{action}</p>
                  ) : null}
                </Link>
              );
            }}
          />
        )
      ) : (
        <>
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
          {filtered.length === 0 ? (
            <EmptyState title={`No ${filter} loans`} body="Try another watchlist filter." />
          ) : (
            <div className="space-y-4">
              {filtered.length > 50 ? (
                <p className="text-[12px] text-zf-muted">Showing 50 of {filtered.length} — use board or filter.</p>
              ) : null}
              {filtered.slice(0, 50).map((loan) => <LoanTable key={loan.id} loan={loan} />)}
            </div>
          )}
        </>
      )}
    </div>
  );
}
