"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import MetricStrip from "@/components/MetricStrip";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { Button } from "@/components/ui/button";
import type { PaymentStatus } from "@/lib/types";
import LoadingSkeleton from "@/components/LoadingSkeleton";

const FILTERS = ["All", "Due", "Missed"] as const;
type Filter = (typeof FILTERS)[number];
const TABLE_CAP = 200;

export default function PaymentsPage() {
  const { loans, loaded, formatMoney, markPayment } = useStore();
  const [filter, setFilter] = useState<Filter>("All");
  const rows = useMemo(() => loans.flatMap((l) => l.payments.map((p) => ({ loan: l, payment: p }))), [loans]);
  const filtered = filter === "All" ? rows : rows.filter((r) => r.payment.status === filter);
  const visible = filtered.slice(0, TABLE_CAP);

  const missed = rows.filter((r) => r.payment.status === "Missed");
  const due = rows.filter((r) => r.payment.status === "Due");

  if (!loaded) return <LoadingSkeleton rows={5} label="Loading payments" />;

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Payments</h1>
          <p className="zf-lede">Mark Paid or Missed — watchlist re-derives from missed counts.</p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Scheduled", value: rows.length },
          { label: "Due", value: due.length, tone: due.length ? "warn" : "default" },
          { label: "Missed", value: missed.length, tone: missed.length ? "danger" : "default" },
          { label: "Loans", value: loans.length },
        ]}
      />

      <SegmentedControl
        ariaLabel="Filter payments by status"
        size="sm"
        value={filter}
        onChange={setFilter}
        options={FILTERS.map((f) => ({
          value: f,
          label: `${f} (${f === "All" ? rows.length : rows.filter((r) => r.payment.status === f).length})`,
        }))}
      />

      {filtered.length === 0 ? (
        <EmptyState title={`No ${filter} payments`} body="Try another status filter." />
      ) : (
        <div className="zf-table-wrap">
          {filtered.length > TABLE_CAP ? (
            <p className="mb-2 px-1 text-[12px] text-zf-muted">
              Showing {TABLE_CAP} of {filtered.length} action payments.
            </p>
          ) : null}
          <table className="zf-table min-w-[720px]">
            <thead>
              <tr>
                <th>Payment</th>
                <th>Borrower</th>
                <th>Due</th>
                <th className="text-right">Amount</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {visible.map(({ loan, payment }) => (
                <tr
                  key={payment.id}
                  className={
                    payment.status === "Missed"
                      ? "bg-zf-danger-soft/50"
                      : payment.status === "Due"
                        ? "bg-zf-warn-soft/40"
                        : undefined
                  }
                >
                  <td>
                    <Link href={`/payments/${payment.id}`} className="font-semibold hover:underline">
                      {payment.id}
                    </Link>
                  </td>
                  <td>
                    {loan.borrowerName} <span className="text-zf-muted">· {loan.id}</span>
                  </td>
                  <td>{payment.dueDate}</td>
                  <td className="zf-num text-right font-medium text-zf-ink">{formatMoney(payment.amount)}</td>
                  <td>
                    <StatusBadge status={payment.status} />
                  </td>
                  <td>
                    <span className="flex gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        disabled={payment.status === "Paid"}
                        onClick={() => void markPayment(loan.id, payment.id, "Paid" satisfies PaymentStatus)}
                      >
                        Paid
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        disabled={payment.status === "Missed"}
                        onClick={() => void markPayment(loan.id, payment.id, "Missed" satisfies PaymentStatus)}
                      >
                        Missed
                      </Button>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
