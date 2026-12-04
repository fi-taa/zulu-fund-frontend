"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";

export default function BorrowerDashboard() {
  const { loans, applications, loaded, formatMoney } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  // Demo borrower view: shows the portfolio as the borrower's own loans would appear.
  const nextDue = loans.flatMap((l) => l.payments.filter((p) => p.status === "Due").map((p) => ({ loan: l, payment: p })));
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Borrower dashboard</h1>
          <p className="zf-lede">Your projects, your loans, your next payments. MVP view — in production a borrower sees only their own loans.</p>
        </div>
        <Link href="/applications/new" className="zf-btn-primary shrink-0">Start a new application</Link>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="My loans" value={loans.length} note="Active facilities" href="/loan-book" />
        <StatCard title="Payments due now" value={nextDue.length} note={nextDue.length ? formatMoney(nextDue.reduce((s, x) => s + x.payment.amount, 0)) : "Nothing due"} href="/payments" />
        <StatCard title="My applications" value={applications.length} note={`${applications.filter((a) => a.status !== "Decided").length} in progress`} href="/applications" />
        <StatCard title="Watchlist" value={loans.filter((l) => l.watchlist !== "Green").length} note="Loans needing attention" href="/early-warning" />
      </div>
      <section className="zf-card">
        <h2 className="font-semibold">My loans</h2>
        <ul className="mt-3 divide-y">
          {loans.map((l) => (
            <li key={l.id} className={`flex items-center justify-between gap-3 py-2 ${l.watchlist !== "Green" ? "rounded-r-lg border-l-4 pl-3 " + (l.watchlist === "Red" ? "border-l-red-600" : "border-l-amber-500") : ""}`}>
              <Link href={`/loans/${l.id}`} className="font-medium hover:underline">{l.borrowerName} — {l.id}</Link>
              <span className="flex items-center gap-2"><span className="zf-num text-sm text-slate-500">{formatMoney(l.monthlyPayment)}/month</span><StatusBadge status={l.watchlist} /></span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
