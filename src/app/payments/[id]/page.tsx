"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";

export default function PaymentDetailPage() {
  const params = useParams();
  const { loans, loaded, formatMoney, markPayment } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const found = loans.flatMap((l) => l.payments.map((p) => ({ loan: l, payment: p }))).find((x) => x.payment.id === params.id);
  if (!found) return <div className="space-y-4"><EmptyState title="Payment not found" body={`No payment with ID ${params.id}.`} /><Link href="/payments" className="font-semibold hover:underline">← Back to payments</Link></div>;
  const { loan, payment } = found;
  const index = loan.payments.findIndex((p) => p.id === payment.id);
  return (
    <div className="space-y-5">
      <Link href="/payments" className="text-sm font-semibold hover:underline">← Back to payments</Link>
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Payment {payment.id}</h1>
          <p className="zf-lede">{loan.borrowerName} · Loan {loan.id} · Instalment {index + 1} of {loan.payments.length}</p>
        </div>
        <StatusBadge status={payment.status} />
      </header>
      <dl className="zf-card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["Amount due", formatMoney(payment.amount)], ["Due date", payment.dueDate], ["Paid date", payment.paidDate ?? "—"], ["Loan monthly payment", formatMoney(loan.monthlyPayment)], ["Loan principal", formatMoney(loan.principal)], ["Watchlist", loan.watchlist]].map(([k, v]) => (
          <div key={k}><dt className="text-xs font-semibold uppercase tracking-wider text-slate-500">{k}</dt><dd className="zf-num mt-1 font-semibold text-slate-900">{v}</dd></div>
        ))}
      </dl>
      <section className="zf-card">
        <h2 className="font-semibold">Actions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <button onClick={() => void markPayment(loan.id, payment.id, "Paid")} className="rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50">Mark Paid</button>
          <button onClick={() => void markPayment(loan.id, payment.id, "Missed")} className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50">Mark Missed</button>
          <Link href={`/loans/${loan.id}`} className="zf-btn-secondary">View loan →</Link>
        </div>
        <p className="mt-2 text-sm text-slate-500">Marking a payment Missed re-derives the loan watchlist (1 missed → Amber, 2+ → Red) via the Zulu Fund server.</p>
      </section>
    </div>
  );
}
