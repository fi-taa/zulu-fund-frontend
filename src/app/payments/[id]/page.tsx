"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import { Button } from "@/components/ui/button";
import { loanFileHref } from "@/lib/file-href";

export default function PaymentDetailPage() {
  const params = useParams();
  const { loans, loaded, formatMoney, markPayment } = useStore();
  if (!loaded) return <p className="text-zf-muted" role="status">Loading…</p>;

  const found = loans
    .flatMap((l) => l.payments.map((p) => ({ loan: l, payment: p })))
    .find((x) => x.payment.id === params.id);

  if (!found) {
    return (
      <div className="space-y-4">
        <EmptyState title="Payment not found" body={`No payment with ID ${params.id}.`} />
        <Link href="/payments" className="font-semibold text-zf-action hover:underline">
          ← Back to payments
        </Link>
      </div>
    );
  }

  const { loan, payment } = found;
  const index = loan.payments.findIndex((p) => p.id === payment.id);

  return (
    <div className="space-y-4">
      <Link href="/payments" className="text-[12px] font-semibold text-zf-action hover:underline">
        ← Back to payments
      </Link>
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Payment {payment.id}</h1>
          <p className="zf-lede">
            {loan.borrowerName} · {loan.id} · Instalment {index + 1} of {loan.payments.length}
          </p>
        </div>
        <StatusBadge status={payment.status} />
      </header>

      <dl className="grid gap-px overflow-hidden rounded-zf-lg border border-zf-border bg-zf-border shadow-zf sm:grid-cols-2 lg:grid-cols-3">
        {(
          [
            ["Amount due", formatMoney(payment.amount)],
            ["Due date", payment.dueDate],
            ["Paid date", payment.paidDate ?? "—"],
            ["Monthly payment", formatMoney(loan.monthlyPayment)],
            ["Principal", formatMoney(loan.principal)],
            ["Watchlist", loan.watchlist],
          ] as const
        ).map(([k, v]) => (
          <div key={k} className="bg-zf-surface px-3 py-2.5">
            <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">{k}</dt>
            <dd className="zf-num mt-1 text-[13px] font-semibold text-zf-ink">{v}</dd>
          </div>
        ))}
      </dl>

      <section className="rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf">
        <h2 className="text-[13px] font-semibold text-zf-ink">Actions</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button size="sm" disabled={payment.status === "Paid"} onClick={() => void markPayment(loan.id, payment.id, "Paid")}>
            Mark Paid
          </Button>
          <Button
            size="sm"
            variant="danger"
            disabled={payment.status === "Missed"}
            onClick={() => void markPayment(loan.id, payment.id, "Missed")}
          >
            Mark Missed
          </Button>
          <Button asChild size="sm" variant="secondary">
            <Link href={loanFileHref(loan)}>View file</Link>
          </Button>
        </div>
        <p className="mt-2 text-[12px] text-zf-muted">
          Marking Missed re-derives the loan watchlist (1 → Amber, 2+ → Red).
        </p>
      </section>
    </div>
  );
}
