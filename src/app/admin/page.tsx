"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatCard from "@/components/StatCard";
import StatusBadge from "@/components/StatusBadge";

export default function AdminDashboard() {
  const { applications, loans, appraisals, users, alerts, formatMoney, loaded } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const portfolio = loans.reduce((s, l) => s + l.principal, 0);
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Admin dashboard</h1>
          <p className="zf-lede">The whole fund at a glance — portfolio, people, and what needs attention. MVP role view.</p>
        </div>
      </header>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Portfolio" value={formatMoney(portfolio)} note={`${loans.length} loans`} href="/loan-book" />
        <StatCard title="Applications" value={applications.length} note={`${applications.filter((a) => a.status !== "Decided").length} waiting`} href="/applications" />
        <StatCard title="Appraisals" value={appraisals.length} note={`${appraisals.filter((a) => a.status !== "Done").length} pending`} href="/appraisals" />
        <StatCard title="Users" value={users.length} note="MVP users & roles" href="/users" />
      </div>
      <section className="zf-card">
        <h2 className="font-semibold">Open alerts</h2>
        <ul className="mt-2 space-y-2 text-sm">
          {alerts.filter((a) => !a.acknowledged).map((a) => (
            <li key={a.id} className="flex justify-between gap-3"><span>{a.borrowerName} — {a.message}</span><StatusBadge status={a.severity} tone={a.severity === "High" ? "bad" : a.severity === "Medium" ? "warn" : "neutral"} /></li>
          ))}
          {alerts.filter((a) => !a.acknowledged).length === 0 && <li className="text-slate-500">No open alerts.</li>}
        </ul>
        <Link href="/alerts" className="mt-3 inline-block text-sm font-semibold hover:underline">All alerts →</Link>
      </section>
      <section className="zf-card">
        <h2 className="font-semibold">Admin tasks</h2>
        <ul className="mt-2 space-y-1 text-sm">
          <li><Link href="/settings" className="hover:underline">Review lending settings (LTV, term, income, rates)</Link></li>
          <li><Link href="/users" className="hover:underline">Manage users and roles</Link></li>
          <li><Link href="/reports" className="hover:underline">Read the monthly and quarterly reports</Link></li>
          <li><Link href="/activity" className="hover:underline">Check the activity log</Link></li>
        </ul>
      </section>
    </div>
  );
}
