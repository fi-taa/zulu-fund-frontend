"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import { loanFileHref } from "@/lib/file-href";

export default function BorrowerDetailPage() {
  const params = useParams();
  const { borrowers, loans, applications, loaded, formatMoney } = useStore();
  if (!loaded) return <p className="text-zf-muted">Loading…</p>;
  const borrower = borrowers.find((b) => b.id === params.id);
  if (!borrower) return <div className="space-y-4"><EmptyState title="Borrower not found" body={`No borrower with ID ${params.id}.`} /><Link href="/borrowers" className="font-semibold hover:underline">← Back to borrowers</Link></div>;
  const myLoans = loans.filter((l) => l.borrowerName === borrower.name);
  const myApps = applications.filter((a) => a.applicantName === borrower.name);
  return (
    <div className="space-y-5">
      <Link href="/borrowers" className="text-sm font-semibold hover:underline">← Back to borrowers</Link>
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">{borrower.name}</h1>
          <p className="zf-lede">{borrower.location} · {borrower.phone} · {borrower.email} · Promoter since {borrower.joinedAt}</p>
        </div>
        <StatusBadge status={borrower.watchlist} />
      </header>
      <dl className="zf-card grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[["Total borrowed", formatMoney(borrower.totalBorrowed)], ["Active loans", String(borrower.activeLoans)], ["Missed payments", String(borrower.missedPayments)], ["Watchlist", borrower.watchlist]].map(([k, v]) => (
          <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-zf-muted">{k}</dt><dd className="font-semibold zf-num">{v}</dd></div>
        ))}
      </dl>
      <section className="zf-card">
        <h2 className="text-lg font-semibold">Loans</h2>
        {myLoans.length === 0 ? <p className="mt-2 text-sm text-zf-muted">No loans yet — this promoter has only applied so far.</p> : (
          <ul className="mt-2 divide-y">{myLoans.map((l) => (
            <li key={l.id} className="flex justify-between gap-3 py-2">
              <Link href={loanFileHref(l)} className="font-medium hover:underline">{l.id} · {l.sector ?? ""}</Link>
              <span className="flex items-center gap-2"><span className="zf-num text-sm text-zf-muted">{formatMoney(l.principal)} · {formatMoney(l.monthlyPayment)}/month</span><StatusBadge status={l.watchlist} /></span>
            </li>
          ))}</ul>
        )}
      </section>
      <section className="zf-card">
        <h2 className="text-lg font-semibold">Applications</h2>
        <ul className="mt-2 divide-y">{myApps.map((a) => (
          <li key={a.id} className="flex justify-between gap-3 py-2">
            <Link href={`/applications/${a.id}`} className="font-medium hover:underline">{a.id} · {a.projectName ?? a.propertyType}</Link>
            <StatusBadge status={a.status} />
          </li>
        ))}</ul>
      </section>
    </div>
  );
}
