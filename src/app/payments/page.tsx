"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";

export default function PaymentsPage() {
  const { loans, loaded, formatMoney, markPayment } = useStore();
  const [filter, setFilter] = useState("All");
  const rows = useMemo(() => loans.flatMap((l) => l.payments.map((p) => ({ loan: l, payment: p }))), [loans]);
  const filtered = filter === "All" ? rows : rows.filter((r) => r.payment.status === filter);
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Payments</h1>
          <p className="zf-lede">{rows.length} scheduled payments across {loans.length} loans · {rows.filter((r) => r.payment.status === "Missed").length} missed · {rows.filter((r) => r.payment.status === "Due").length} due now.</p>
        </div>
      </header>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter payments by status">{["All", "Due", "Paid", "Missed", "Upcoming"].map((f) => (
        <button key={f} onClick={() => setFilter(f)} aria-pressed={filter === f} className={`rounded-full border px-3 py-1 text-sm font-semibold transition ${filter === f ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 bg-white text-slate-600 hover:border-slate-400 hover:bg-slate-50"}`}>{f} ({f === "All" ? rows.length : rows.filter((r) => r.payment.status === f).length})</button>
      ))}</div>
      {filtered.length === 0 ? (
        <EmptyState title={`No ${filter} payments`} body="Try another status filter." />
      ) : (
      <div className="zf-table-wrap">
        <table className="zf-table min-w-[720px]">
          <thead><tr>
            <th>Payment</th><th>Borrower</th><th>Due</th>
            <th className="text-right">Amount</th><th>Status</th><th>Actions</th>
          </tr></thead>
          <tbody>
            {filtered.map(({ loan, payment }) => (
              <tr key={payment.id} className={payment.status === "Missed" ? "bg-red-50/60" : undefined}>
                <td><Link href={`/payments/${payment.id}`} className="font-semibold hover:underline">{payment.id}</Link></td>
                <td>{loan.borrowerName} <span className="text-slate-500">· {loan.id}</span></td>
                <td>{payment.dueDate}</td>
                <td className="zf-num text-right font-medium text-slate-900">{formatMoney(payment.amount)}</td>
                <td><StatusBadge status={payment.status} /></td>
                <td><span className="flex gap-2">
                  <button disabled={payment.status === "Paid"} onClick={() => void markPayment(loan.id, payment.id, "Paid")} className="rounded bg-green-100 px-2 py-1 text-xs font-semibold text-green-800 transition hover:bg-green-200 disabled:opacity-40">Paid</button>
                  <button disabled={payment.status === "Missed"} onClick={() => void markPayment(loan.id, payment.id, "Missed")} className="rounded bg-red-100 px-2 py-1 text-xs font-semibold text-red-800 transition hover:bg-red-200 disabled:opacity-40">Missed</button>
                </span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
}
