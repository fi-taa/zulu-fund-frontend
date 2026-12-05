"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import MetricStrip from "@/components/MetricStrip";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function AdminDashboard() {
  const { applications, loans, appraisals, users, alerts, formatMoney, loaded } = useStore();
  if (!loaded) return <LoadingSkeleton rows={4} label="Loading admin" />;

  const portfolio = loans.reduce((s, l) => s + l.principal, 0);
  const waiting = applications.filter((a) => a.status !== "Decided").length;
  const pendingAp = appraisals.filter((a) => a.status !== "Done").length;
  const openAlerts = alerts.filter((a) => !a.acknowledged);

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Admin</h1>
          <p className="zf-lede">Fund snapshot — portfolio, people, and what needs attention.</p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Portfolio", value: formatMoney(portfolio), href: "/loan-book" },
          { label: "Waiting", value: waiting, href: "/applications" },
          { label: "Appraise", value: pendingAp, href: "/appraisals" },
          { label: "Users", value: users.length, href: "/users" },
        ]}
      />

      <div className="grid gap-3 lg:grid-cols-2">
        <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
          <div className="flex items-center justify-between border-b border-zf-border px-3 py-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Open alerts</h2>
            <Link href="/alerts" className="text-[11px] font-medium text-zf-action hover:underline">
              All alerts
            </Link>
          </div>
          {openAlerts.length === 0 ? (
            <p className="px-3 py-6 text-center text-[12px] text-zf-muted">No open alerts.</p>
          ) : (
            <ul>
              {openAlerts.map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 border-b border-zf-border px-3 py-2.5 last:border-0">
                  <span className="min-w-0 truncate text-[13px] text-zf-ink">
                    {a.borrowerName} — {a.message}
                  </span>
                  <StatusBadge
                    status={a.severity}
                    tone={a.severity === "High" ? "bad" : a.severity === "Medium" ? "warn" : "neutral"}
                  />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
          <div className="border-b border-zf-border px-3 py-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Admin tasks</h2>
          </div>
          <ul className="divide-y divide-zf-border text-[13px]">
            {[
              ["/settings", "Lending settings (LTV, term, income, rates)"],
              ["/users", "Users and roles"],
              ["/reports", "Monthly and quarterly reports"],
              ["/activity", "Activity log"],
            ].map(([href, label]) => (
              <li key={href}>
                <Link href={href} className="block px-3 py-2.5 text-zf-ink hover:bg-zf-action-soft/40 hover:text-zf-action">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
