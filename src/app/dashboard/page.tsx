"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import DistributionBars from "@/components/DistributionBars";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { financedPrincipal, ltv } from "@/lib/loan-math";
import type { Application, Appraisal, Loan } from "@/lib/types";

type DeskKind = "decide" | "docs" | "appraise" | "watch";

interface DeskItem {
  id: string;
  kind: DeskKind;
  priority: number;
  title: string;
  meta: string;
  href: string;
  badge?: string;
}

const KIND_DOT: Record<DeskKind, string> = {
  decide: "bg-zf-action",
  docs: "bg-zf-warn",
  appraise: "bg-zf-border-strong",
  watch: "bg-zf-danger",
};

const KIND_LABEL: Record<DeskKind, string> = {
  decide: "Decide",
  docs: "Docs",
  appraise: "Appraise",
  watch: "Watch",
};

function latestNextAction(notes: { nextAction: string }[]): string | null {
  const note = notes[notes.length - 1];
  return note?.nextAction?.trim() || null;
}

function daysWaiting(iso: string): number {
  const start = Date.parse(iso);
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.floor((Date.now() - start) / 86_400_000));
}

function buildDesk(
  applications: Application[],
  appraisals: Appraisal[],
  loans: Loan[],
): DeskItem[] {
  // ponytail: budget per lane so 12k books don't build 12k desk rows; counts use filters below
  const items: DeskItem[] = [];
  let watchBudget = 60;
  let decideBudget = 40;
  let docsBudget = 40;
  let apBudget = 40;

  for (const loan of loans) {
    if (loan.watchlist === "Green") continue;
    if (watchBudget-- <= 0) continue;
    const action = latestNextAction(loan.notes) ?? loan.watchReasons[0] ?? "Name the next action";
    items.push({
      id: `watch-${loan.id}`,
      kind: "watch",
      priority: loan.watchlist === "Red" ? 0 : 2,
      title: `${loan.borrowerName} · ${loan.id}`,
      meta: action,
      href: `/loans/${loan.id}`,
      badge: loan.watchlist,
    });
  }

  for (const app of applications) {
    if (app.status === "Ready to decide") {
      if (decideBudget-- <= 0) continue;
      items.push({
        id: `decide-${app.id}`,
        kind: "decide",
        priority: 1,
        title: `${app.applicantName} · ${app.id}`,
        meta: latestNextAction(app.notes) ?? "Appraisal Done · docs complete",
        href: `/applications/${app.id}`,
        badge: app.status,
      });
    } else if (app.status === "Missing docs" || app.status === "New") {
      if (docsBudget-- <= 0) continue;
      const missing = app.documents.filter((d) => d.required && !d.complete).length;
      items.push({
        id: `docs-${app.id}`,
        kind: "docs",
        priority: 4 + daysWaiting(app.createdAt) * 0.01,
        title: `${app.applicantName} · ${app.id}`,
        meta:
          latestNextAction(app.notes) ??
          (missing > 0 ? `${missing} required document${missing === 1 ? "" : "s"} open` : app.status),
        href: `/applications/${app.id}`,
        badge: app.status,
      });
    }
  }

  const appById = new Map(applications.map((a) => [a.id, a]));
  for (const ap of appraisals) {
    if (ap.status === "Done") continue;
    if (apBudget-- <= 0) continue;
    const app = appById.get(ap.applicationId);
    items.push({
      id: `ap-${ap.id}`,
      kind: "appraise",
      priority: ap.status === "In progress" ? 3 : 3.5,
      title: `${app?.applicantName ?? ap.applicationId} · ${ap.id}`,
      meta: ap.status === "In progress" ? "Finish valuation and mark Done" : "Not started — open the file",
      href: `/appraisals/${ap.id}`,
      badge: ap.status,
    });
  }

  return items.sort((a, b) => a.priority - b.priority || a.title.localeCompare(b.title));
}

function Panel({
  title,
  action,
  children,
  flush = false,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
  flush?: boolean;
}) {
  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
      <div className="flex items-center justify-between gap-2 border-b border-zf-border px-3 py-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">{title}</h2>
        {action}
      </div>
      <div className={flush ? "min-h-0 flex-1" : "min-h-0 flex-1 p-3"}>{children}</div>
    </section>
  );
}

const ROW =
  "group flex w-full items-center gap-2.5 border-b border-zf-border px-3 py-2.5 text-left last:border-0 transition-colors duration-150 hover:bg-zf-action-soft/50 focus-visible:bg-zf-action-soft/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zf-action";

export default function Dashboard() {
  const { applications, appraisals, loans, disbursedEtb, loaded, formatMoney } = useStore();
  const [view, setView] = useState<"desk" | "book">("desk");

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        month: "short",
        day: "numeric",
      }),
    [],
  );

  const desk = useMemo(
    () => (loaded ? buildDesk(applications, appraisals, loans) : []),
    [loaded, applications, appraisals, loans],
  );

  if (!loaded) return <LoadingSkeleton rows={5} />;

  const waiting = applications.filter((a) => a.status !== "Decided");
  const ready = applications.filter((a) => a.status === "Ready to decide");
  const missingDocs = applications.filter((a) => a.status === "Missing docs");
  const appraisalsPending = appraisals.filter((a) => a.status !== "Done");
  const atRisk = loans.filter((l) => l.watchlist !== "Green");
  const redFirst = [...atRisk].sort(
    (a, b) => (a.watchlist === "Red" ? -1 : 1) - (b.watchlist === "Red" ? -1 : 1),
  );
  const missed = loans.flatMap((l) => l.payments).filter((p) => p.status === "Missed");
  const missedAmount = missed.reduce((s, p) => s + p.amount, 0);
  const dueNow = loans.flatMap((l) => l.payments).filter((p) => p.status === "Due");
  const dueAmount = dueNow.reduce((s, p) => s + p.amount, 0);
  const monthlyInflow = loans.reduce((s, l) => s + l.monthlyPayment, 0);
  const portfolio = loans.reduce((s, l) => s + l.principal, 0);
  const avgLtv =
    applications.length > 0
      ? applications.reduce(
          (s, a) => s + ltv(financedPrincipal(a.requestedAmount, a.downPayment), a.propertyValue),
          0,
        ) / applications.length
      : 0;
  const oldest = [...waiting].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  const overdueWatch = atRisk.filter((l) => l.watchlist === "Red").length;

  const funnel = [
    { label: "Waiting", value: waiting.length, href: "/applications" },
    { label: "Ready", value: ready.length, href: "/applications" },
    { label: "Appraise", value: appraisalsPending.length, href: "/appraisals" },
    { label: "At risk", value: atRisk.length, href: "/early-warning" },
  ];

  return (
    <div className="space-y-3">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[22px] font-semibold tracking-tight text-zf-ink">Today</h1>
          <p className="mt-0.5 text-[12px] text-zf-muted">{todayLabel}</p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex rounded-zf border border-zf-border bg-zf-surface p-0.5" role="tablist" aria-label="Dashboard view">
            {(
              [
                ["desk", "Desk"],
                ["book", "Book"],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={view === id}
                onClick={() => setView(id)}
                className={`h-8 rounded-[calc(var(--zf-radius)-2px)] px-2.5 text-[12px] font-medium transition-colors duration-150 ${
                  view === id
                    ? "bg-zf-action-soft text-zf-action-soft-ink"
                    : "text-zf-muted hover:text-zf-ink"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
          <Button asChild size="sm" className="h-8">
            <Link href="/applications/new">New application</Link>
          </Button>
        </div>
      </header>

      <div className="flex flex-wrap items-stretch gap-2">
        <section className="min-w-[16rem] flex-1 overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
          <div className="flex h-full flex-wrap items-center gap-x-5 gap-y-1 px-3 py-2.5">
            {funnel.map((stage) => (
              <Link key={stage.label} href={stage.href} className="flex items-baseline gap-1.5 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-action">
                <span className="text-[10px] font-medium uppercase tracking-[0.04em] text-zf-muted">{stage.label}</span>
                <span className="zf-num text-[16px] font-semibold leading-none text-zf-ink">{stage.value}</span>
              </Link>
            ))}
          </div>
        </section>
        <section className="w-full rounded-zf-lg border border-zf-border bg-zf-action-soft/50 px-3 py-2 sm:w-auto">
          <p className="text-[10px] font-medium uppercase tracking-[0.04em] text-zf-action-soft-ink/80">Booked principal</p>
          <p className="zf-num mt-0.5 text-[16px] font-semibold leading-none text-zf-ink">{formatMoney(portfolio)}</p>
          <p className="mt-0.5 text-[11px] text-zf-muted">{loans.length} loans · {formatMoney(monthlyInflow)}/mo</p>
        </section>
      </div>

      {view === "desk" ? (
        <>
          <div className="grid gap-2 lg:grid-cols-5">
            <div className="lg:col-span-3" data-tour="desk">
              <Panel
                flush
                title="Your desk"
                action={
                  <div className="flex items-center gap-1.5">
                    {desk.length > 0 ? (
                      <span className="rounded-full bg-zf-raised px-2 py-0.5 text-[10px] font-semibold tabular-nums text-zf-ink">
                        {desk.length} open
                      </span>
                    ) : null}
                    {overdueWatch > 0 ? (
                      <span className="rounded-full bg-zf-danger-soft px-2 py-0.5 text-[10px] font-semibold tabular-nums text-zf-danger-ink">
                        {overdueWatch} red
                      </span>
                    ) : null}
                  </div>
                }
              >
                <div className="max-h-[min(420px,55vh)] overflow-y-auto overscroll-contain">
                  {desk.length === 0 ? (
                    <div className="flex h-[160px] flex-col items-center justify-center px-3 text-center">
                      <p className="text-[13px] font-medium text-zf-ink">You’re clear</p>
                      <p className="mt-1 text-[12px] text-zf-muted">Nothing waiting to decide, appraise, or watch.</p>
                    </div>
                  ) : (
                    <ul>
                      {desk.slice(0, 80).map((item) => (
                        <li key={item.id}>
                          <Link href={item.href} className={ROW}>
                            <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${KIND_DOT[item.kind]}`} aria-hidden />
                            <span className="w-14 shrink-0 text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">
                              {KIND_LABEL[item.kind]}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-medium text-zf-ink group-hover:text-zf-action">
                                {item.title}
                              </span>
                              <span className="mt-0.5 block truncate text-[11px] text-zf-muted">{item.meta}</span>
                            </span>
                            {item.badge ? <StatusBadge status={item.badge} /> : null}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Panel>
            </div>

            <div className="flex flex-col gap-2 lg:col-span-2">
              <Panel
                flush
                title="Watchlist"
                action={
                  <Link href="/early-warning" className="text-[11px] font-medium text-zf-action hover:underline">
                    Early warning
                  </Link>
                }
              >
                {redFirst.length === 0 ? (
                  <div className="flex h-[120px] flex-col items-center justify-center px-3 text-center">
                    <p className="text-[13px] font-medium text-zf-ink">Book is Green</p>
                    <p className="mt-1 text-[12px] text-zf-muted">No Amber or Red loans.</p>
                  </div>
                ) : (
                  <ul>
                    {redFirst.map((l) => {
                      const action = latestNextAction(l.notes) ?? l.watchReasons[0] ?? "Name the next action";
                      return (
                        <li key={l.id}>
                          <Link href={`/loans/${l.id}`} className={ROW}>
                            <span
                              className={`h-1.5 w-1.5 shrink-0 rounded-full ${l.watchlist === "Red" ? "bg-zf-danger" : "bg-zf-warn"}`}
                              aria-hidden
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[13px] font-medium text-zf-ink group-hover:text-zf-action">
                                {l.borrowerName} · {l.id}
                              </span>
                              <span className="mt-0.5 block truncate text-[11px] text-zf-muted">{action}</span>
                            </span>
                            <StatusBadge status={l.watchlist} />
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </Panel>

              <Panel
                flush
                title="Oldest waiting"
                action={
                  <Link href="/applications" className="text-[11px] font-medium text-zf-action hover:underline">
                    Queue
                  </Link>
                }
              >
                {oldest.length === 0 ? (
                  <div className="flex h-[100px] flex-col items-center justify-center px-3 text-center">
                    <p className="text-[13px] font-medium text-zf-ink">Nothing waiting</p>
                    <p className="mt-1 text-[12px] text-zf-muted">Every application has a decision.</p>
                  </div>
                ) : (
                  <ul>
                    {oldest.slice(0, 5).map((a) => (
                      <li key={a.id}>
                        <Link href={`/applications/${a.id}`} className={ROW}>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-medium text-zf-ink group-hover:text-zf-action">
                              {a.applicantName} · {a.id}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-zf-muted">
                              {formatMoney(a.requestedAmount)} · {daysWaiting(a.createdAt)}d in queue
                            </span>
                          </span>
                          <StatusBadge status={a.status} />
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Panel>
            </div>
          </div>

          <dl className="grid gap-px overflow-hidden rounded-zf-lg border border-zf-border bg-zf-border shadow-zf sm:grid-cols-2 lg:grid-cols-4" aria-label="Money in motion">
            {[
              ["Due now", `${formatMoney(dueAmount)} · ${dueNow.length}`],
              ["Missed", `${formatMoney(missedAmount)} · ${missed.length}`],
              ["Monthly schedule", `${formatMoney(monthlyInflow)}/mo`],
              ["Disbursed", formatMoney(disbursedEtb)],
            ].map(([k, v]) => (
              <div key={k} className="bg-zf-surface px-3 py-2.5">
                <dt className="text-[10px] font-semibold uppercase tracking-[0.04em] text-zf-muted">{k}</dt>
                <dd className="zf-num mt-1 text-[13px] font-semibold text-zf-ink">{v}</dd>
              </div>
            ))}
          </dl>

          {(ready.length > 0 || missingDocs.length > 0) && (
            <p className="text-[12px] text-zf-muted">
              {ready.length > 0 ? (
                <>
                  <Link href={`/applications/${ready[0].id}`} className="font-medium text-zf-action hover:underline">
                    {ready[0].applicantName}
                  </Link>{" "}
                  is ready to decide
                  {missingDocs.length > 0 ? " · " : "."}
                </>
              ) : null}
              {missingDocs.length > 0 ? (
                <>
                  {missingDocs.length} file{missingDocs.length === 1 ? "" : "s"} still missing documents.
                </>
              ) : null}
            </p>
          )}
        </>
      ) : (
        <div className="grid gap-2 lg:grid-cols-2">
          <DistributionBars
            title="Applications by status"
            note={`${applications.length} applications · average LTV ${avgLtv.toFixed(1)}%`}
            rows={(["New", "Missing docs", "Ready to decide", "Decided"] as const).map((s) => ({
              label: s,
              value: applications.filter((a) => a.status === s).length,
              display: String(applications.filter((a) => a.status === s).length),
              color:
                s === "Ready to decide"
                  ? "bg-zf-action"
                  : s === "Missing docs"
                    ? "bg-zf-warn"
                    : s === "Decided"
                      ? "bg-zf-border-strong"
                      : "bg-zf-action",
            }))}
          />
          <DistributionBars
            title="Loan book by watchlist"
            note={`Booked principal ${formatMoney(portfolio)} · ${formatMoney(monthlyInflow)}/month scheduled`}
            rows={(["Green", "Amber", "Red"] as const).map((w) => ({
              label: w,
              value: loans.filter((l) => l.watchlist === w).reduce((s, l) => s + l.principal, 0),
              display: `${loans.filter((l) => l.watchlist === w).length} loans · ${formatMoney(
                loans.filter((l) => l.watchlist === w).reduce((s, l) => s + l.principal, 0),
              )}`,
              color: w === "Green" ? "bg-zf-ok" : w === "Amber" ? "bg-zf-warn" : "bg-zf-danger",
            }))}
          />
        </div>
      )}
    </div>
  );
}
