"use client";

import { useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import DistributionBars from "@/components/DistributionBars";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { financedPrincipal, ltv } from "@/lib/loan-math";
import type { Application, Appraisal, Loan } from "@/lib/types";
import { loanFileHref } from "@/lib/file-href";

/**
 * Credit-desk triage, inspired by Meridian OS (deal-first),
 * JJAM severity ladders, Orbit command-center heartbeat, Incursa dense queues.
 * Not a KPI-card wall.
 */

type Surface = "work" | "book";
type BandId = "critical" | "decide" | "blocked" | "appraise";

interface TriageRow {
  id: string;
  band: BandId;
  title: string;
  fileId: string;
  reason: string;
  href: string;
  actionLabel: string;
  badge?: string;
  amount?: number;
  waitDays?: number;
}

const BAND_CAP = 14;

const BANDS: {
  id: BandId;
  label: string;
  question: string;
  tint: string;
  head: string;
}[] = [
  {
    id: "critical",
    label: "Critical",
    question: "Name the next action on Red loans",
    tint: "bg-[color-mix(in_srgb,var(--zf-danger-soft)_45%,var(--zf-surface))]",
    head: "text-zf-danger-ink",
  },
  {
    id: "decide",
    label: "Decide",
    question: "Appraisal Done · docs complete, commit",
    tint: "bg-[color-mix(in_srgb,var(--zf-action-soft)_40%,var(--zf-surface))]",
    head: "text-zf-action-soft-ink",
  },
  {
    id: "blocked",
    label: "Blocked",
    question: "Missing evidence holding the file",
    tint: "bg-[color-mix(in_srgb,var(--zf-warn-soft)_50%,var(--zf-surface))]",
    head: "text-zf-warn-ink",
  },
  {
    id: "appraise",
    label: "Appraise",
    question: "Valuation still open",
    tint: "bg-zf-raised",
    head: "text-zf-ink",
  },
];

function latestNextAction(notes: { nextAction: string }[]): string | null {
  const note = notes[notes.length - 1];
  return note?.nextAction?.trim() || null;
}

function daysWaiting(iso: string): number {
  const start = Date.parse(iso);
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.floor((Date.now() - start) / 86_400_000));
}

function compactCount(n: number): string {
  if (n < 1000) return String(n);
  if (n < 10_000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${Math.round(n / 1000)}k`;
}

interface DeskModel {
  rows: TriageRow[];
  counts: Record<BandId, number>;
  waiting: number;
  ready: number;
  missingDocs: number;
  appraisalsPending: number;
  atRisk: number;
  overdueWatch: number;
  amberWatch: number;
  missedCount: number;
  missedAmount: number;
  dueCount: number;
  dueAmount: number;
  monthlyInflow: number;
  portfolio: number;
  avgLtv: number;
  statusCounts: Record<string, number>;
  watchPrincipal: Record<"Green" | "Amber" | "Red", { count: number; principal: number }>;
  oldestWaitingDays: number;
  focus: TriageRow | null;
}

function buildDesk(
  applications: Application[],
  appraisals: Appraisal[],
  loans: Loan[],
): DeskModel {
  const statusCounts: Record<string, number> = {
    New: 0,
    "Missing docs": 0,
    "Ready to decide": 0,
    Decided: 0,
  };
  const rows: TriageRow[] = [];
  const counts: Record<BandId, number> = {
    critical: 0,
    decide: 0,
    blocked: 0,
    appraise: 0,
  };

  let waiting = 0;
  let ready = 0;
  let missingDocs = 0;
  let ltvSum = 0;
  let oldestWaitingDays = 0;

  for (const a of applications) {
    statusCounts[a.status] = (statusCounts[a.status] ?? 0) + 1;
    ltvSum += ltv(financedPrincipal(a.requestedAmount, a.downPayment), a.propertyValue);
    if (a.status === "Decided") continue;
    waiting += 1;
    const wait = daysWaiting(a.createdAt);
    if (wait > oldestWaitingDays) oldestWaitingDays = wait;

    if (a.status === "Ready to decide") {
      ready += 1;
      counts.decide += 1;
      rows.push({
        id: `decide-${a.id}`,
        band: "decide",
        title: a.applicantName,
        fileId: a.id,
        reason: latestNextAction(a.notes) ?? `Ready · ${wait}d in queue`,
        href: `/applications/${a.id}`,
        actionLabel: "Decide",
        badge: a.status,
        amount: a.requestedAmount,
        waitDays: wait,
      });
    } else if (a.status === "Missing docs" || a.status === "New") {
      if (a.status === "Missing docs") missingDocs += 1;
      const gaps = a.documents.filter((d) => d.required && !d.complete).length;
      counts.blocked += 1;
      rows.push({
        id: `docs-${a.id}`,
        band: "blocked",
        title: a.applicantName,
        fileId: a.id,
        reason:
          latestNextAction(a.notes) ??
          (gaps > 0 ? `${gaps} required docs open · ${wait}d` : `${a.status} · ${wait}d`),
        href: `/applications/${a.id}`,
        actionLabel: "Chase",
        badge: a.status,
        amount: a.requestedAmount,
        waitDays: wait,
      });
    }
  }

  const appById = new Map(applications.map((a) => [a.id, a]));
  let appraisalsPending = 0;
  for (const ap of appraisals) {
    if (ap.status === "Done") continue;
    appraisalsPending += 1;
    counts.appraise += 1;
    const app = appById.get(ap.applicationId);
    rows.push({
      id: `ap-${ap.id}`,
      band: "appraise",
      title: app?.applicantName ?? ap.applicationId,
      fileId: ap.id,
      reason: ap.status === "In progress" ? "Finish valuation → mark Done" : "Not started",
      href: `/appraisals/${ap.id}`,
      actionLabel: "Value",
      badge: ap.status,
      amount: ap.estimatedValue,
    });
  }

  let atRisk = 0;
  let overdueWatch = 0;
  let amberWatch = 0;
  let missedCount = 0;
  let missedAmount = 0;
  let dueCount = 0;
  let dueAmount = 0;
  let monthlyInflow = 0;
  let portfolio = 0;
  const watchPrincipal = {
    Green: { count: 0, principal: 0 },
    Amber: { count: 0, principal: 0 },
    Red: { count: 0, principal: 0 },
  };

  for (const l of loans) {
    portfolio += l.principal;
    monthlyInflow += l.monthlyPayment;
    watchPrincipal[l.watchlist].count += 1;
    watchPrincipal[l.watchlist].principal += l.principal;
    for (const p of l.payments) {
      if (p.status === "Missed") {
        missedCount += 1;
        missedAmount += p.amount;
      } else if (p.status === "Due") {
        dueCount += 1;
        dueAmount += p.amount;
      }
    }
    if (l.watchlist === "Green") continue;
    atRisk += 1;
    if (l.watchlist === "Red") {
      overdueWatch += 1;
      counts.critical += 1;
      rows.push({
        id: `red-${l.id}`,
        band: "critical",
        title: l.borrowerName,
        fileId: l.id,
        reason: latestNextAction(l.notes) ?? l.watchReasons[0] ?? "Name the next action",
        href: loanFileHref(l, "watch"),
        actionLabel: "Act",
        badge: l.watchlist,
        amount: l.principal,
      });
    } else {
      amberWatch += 1;
      // Amber sits under critical pressure but below Red; keep in critical band as lower urgency
      counts.critical += 1;
      rows.push({
        id: `amber-${l.id}`,
        band: "critical",
        title: l.borrowerName,
        fileId: l.id,
        reason: latestNextAction(l.notes) ?? l.watchReasons[0] ?? "Watch: delayed payment",
        href: loanFileHref(l, "watch"),
        actionLabel: "Review",
        badge: l.watchlist,
        amount: l.principal,
      });
    }
  }

  const bandOrder: Record<BandId, number> = {
    critical: 0,
    decide: 1,
    blocked: 2,
    appraise: 3,
  };

  rows.sort((a, b) => {
    const bo = bandOrder[a.band] - bandOrder[b.band];
    if (bo !== 0) return bo;
    if (a.band === "critical") {
      const ar = a.badge === "Red" ? 0 : 1;
      const br = b.badge === "Red" ? 0 : 1;
      if (ar !== br) return ar - br;
    }
    return (b.waitDays ?? 0) - (a.waitDays ?? 0) || a.title.localeCompare(b.title);
  });

  const focus = rows.find((r) => r.band === "critical" && r.badge === "Red")
    ?? rows.find((r) => r.band === "decide")
    ?? rows[0]
    ?? null;

  return {
    rows,
    counts,
    waiting,
    ready,
    missingDocs,
    appraisalsPending,
    atRisk,
    overdueWatch,
    amberWatch,
    missedCount,
    missedAmount,
    dueCount,
    dueAmount,
    monthlyInflow,
    portfolio,
    avgLtv: applications.length > 0 ? ltvSum / applications.length : 0,
    statusCounts,
    watchPrincipal,
    oldestWaitingDays,
    focus,
  };
}

function Heartbeat({
  items,
}: {
  items: { label: string; value: string; tone?: string; onClick?: () => void }[];
}) {
  return (
    <div className="flex flex-wrap items-center gap-x-1 gap-y-1 border-y border-zf-border px-1 py-1.5 text-[13px]">
      {items.map((item, i) => (
        <span key={item.label} className="contents">
          {i > 0 ? <span className="px-1.5 text-zf-border-strong" aria-hidden>·</span> : null}
          {item.onClick ? (
            <button
              type="button"
              onClick={item.onClick}
              className={`rounded-sm px-1.5 py-0.5 font-medium transition-colors hover:bg-zf-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-action ${item.tone ?? "text-zf-ink"}`}
            >
              <span className="zf-num tabular-nums">{item.value}</span>
              <span className="ml-1 font-normal text-zf-muted">{item.label}</span>
            </button>
          ) : (
            <span className={`px-1.5 py-0.5 ${item.tone ?? "text-zf-ink"}`}>
              <span className="zf-num font-medium tabular-nums">{item.value}</span>
              <span className="ml-1 text-zf-muted">{item.label}</span>
            </span>
          )}
        </span>
      ))}
    </div>
  );
}

function Rail({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="border border-zf-border bg-zf-surface">
      <div className="flex items-center justify-between gap-2 border-b border-zf-border px-3 py-2">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.05em] text-zf-muted">{title}</h2>
        {action}
      </div>
      <div className="p-3">{children}</div>
    </section>
  );
}

export default function Dashboard() {
  const { applications, appraisals, loans, disbursedEtb, loaded, formatMoney, user } = useStore();
  const [surface, setSurface] = useState<Surface>("work");
  const [query, setQuery] = useState("");
  const [bandFilter, setBandFilter] = useState<BandId | "all">("all");

  const todayLabel = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: "short",
        month: "short",
        day: "numeric",
      }),
    [],
  );

  const desk = useMemo(
    () => (loaded ? buildDesk(applications, appraisals, loans) : null),
    [loaded, applications, appraisals, loans],
  );

  const filtered = useMemo(() => {
    if (!desk) return [];
    const q = query.trim().toLowerCase();
    return desk.rows.filter((r) => {
      if (bandFilter !== "all" && r.band !== bandFilter) return false;
      if (!q) return true;
      return (
        r.title.toLowerCase().includes(q) ||
        r.fileId.toLowerCase().includes(q) ||
        r.reason.toLowerCase().includes(q)
      );
    });
  }, [desk, query, bandFilter]);

  if (!loaded || !desk) return <LoadingSkeleton rows={7} label="Opening the credit desk" />;

  const officer = user?.name?.split(" ")[0] ?? "Officer";
  const {
    counts,
    overdueWatch,
    amberWatch,
    ready,
    missingDocs,
    appraisalsPending,
    atRisk,
    waiting,
    missedCount,
    missedAmount,
    dueCount,
    dueAmount,
    monthlyInflow,
    portfolio,
    avgLtv,
    statusCounts,
    watchPrincipal,
    oldestWaitingDays,
    focus,
  } = desk;

  const byBand = (id: BandId) => filtered.filter((r) => r.band === id);
  const totalOpen = counts.critical + counts.decide + counts.blocked + counts.appraise;

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold tracking-tight text-zf-ink">
            {officer}&apos;s desk
          </h1>
          <p className="mt-1 text-[13px] text-zf-muted">
            {todayLabel}
            <span className="text-zf-faint"> · </span>
            {compactCount(applications.length)} files
            <span className="text-zf-faint"> · </span>
            oldest {oldestWaitingDays}d
            <span className="text-zf-faint"> · </span>
            {compactCount(totalOpen)} need you
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Dashboard surface"
            size="sm"
            value={surface}
            onChange={setSurface}
            options={[
              { value: "work", label: "Triage" },
              { value: "book", label: "Book" },
            ]}
          />
          <Button asChild size="sm">
            <Link href="/applications/new">New application</Link>
          </Button>
        </div>
      </header>

      {surface === "work" ? (
        <>
          <Heartbeat
            items={[
              {
                label: "critical",
                value: compactCount(counts.critical),
                tone: counts.critical ? "text-zf-danger-ink" : undefined,
                onClick: () => setBandFilter(bandFilter === "critical" ? "all" : "critical"),
              },
              {
                label: "decide",
                value: compactCount(counts.decide),
                tone: counts.decide ? "text-zf-action-soft-ink" : undefined,
                onClick: () => setBandFilter(bandFilter === "decide" ? "all" : "decide"),
              },
              {
                label: "blocked",
                value: compactCount(counts.blocked),
                tone: counts.blocked ? "text-zf-warn-ink" : undefined,
                onClick: () => setBandFilter(bandFilter === "blocked" ? "all" : "blocked"),
              },
              {
                label: "appraise",
                value: compactCount(counts.appraise),
                onClick: () => setBandFilter(bandFilter === "appraise" ? "all" : "appraise"),
              },
              {
                label: "booked",
                value: formatMoney(portfolio),
              },
            ]}
          />

          <div className="flex flex-wrap items-center gap-2">
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter triage by name or file…"
              aria-label="Filter triage"
              className="h-9 max-w-md"
            />
            {bandFilter !== "all" ? (
              <Button size="sm" variant="secondary" onClick={() => setBandFilter("all")}>
                Clear band filter
              </Button>
            ) : null}
            <p className="text-[12px] text-zf-muted">
              Showing {compactCount(filtered.length)}
              {bandFilter !== "all" ? ` · ${BANDS.find((b) => b.id === bandFilter)?.label}` : ""}
            </p>
          </div>

          <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_17.5rem] lg:items-start">
            <div
              data-tour="desk"
              className="overflow-hidden border border-zf-border bg-zf-surface"
            >
              {totalOpen === 0 ? (
                <div className="flex h-[220px] flex-col items-center justify-center px-4 text-center">
                  <p className="text-[15px] font-medium text-zf-ink">Desk is clear</p>
                  <p className="mt-1 text-[13px] text-zf-muted">Nothing to decide, chase, value, or watch.</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex h-[180px] flex-col items-center justify-center px-4 text-center">
                  <p className="text-[14px] font-medium text-zf-ink">No matches</p>
                  <p className="mt-1 text-[13px] text-zf-muted">Widen the filter or clear the band.</p>
                </div>
              ) : (
                BANDS.map((band) => {
                  const allInBand = byBand(band.id);
                  if (allInBand.length === 0) return null;
                  const visible = allInBand.slice(0, BAND_CAP);
                  const more = allInBand.length - visible.length;
                  return (
                    <section key={band.id} aria-label={band.label} className="border-t border-zf-border first:border-t-0">
                      <header
                        className={`flex flex-wrap items-baseline justify-between gap-2 border-b border-zf-border px-3 py-2 ${band.tint} ${band.head}`}
                      >
                        <div>
                          <h2 className="text-[12px] font-semibold uppercase tracking-[0.06em]">
                            {band.label}
                            <span className="ml-2 tabular-nums opacity-80">{compactCount(counts[band.id])}</span>
                          </h2>
                          <p className="mt-0.5 text-[12px] font-normal opacity-80">{band.question}</p>
                        </div>
                      </header>
                      <ul>
                        {visible.map((row) => (
                          <li key={row.id} className="border-t border-zf-border first:border-t-0">
                            <div className="flex items-center gap-2 px-3 py-2.5 transition-colors hover:bg-zf-raised">
                              <Link href={row.href} className="min-w-0 flex-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-action">
                                <span className="flex flex-wrap items-baseline gap-x-2">
                                  <span className="truncate text-[14px] font-semibold text-zf-ink">{row.title}</span>
                                  <span className="text-[11px] tabular-nums text-zf-faint">{row.fileId}</span>
                                  {row.waitDays != null && row.waitDays > 0 ? (
                                    <span className="text-[11px] text-zf-muted">{row.waitDays}d</span>
                                  ) : null}
                                </span>
                                <span className="mt-0.5 block truncate text-[12px] text-zf-muted">{row.reason}</span>
                              </Link>
                              {row.amount != null ? (
                                <span className="zf-num hidden shrink-0 text-[12px] font-semibold tabular-nums text-zf-ink sm:block">
                                  {formatMoney(row.amount)}
                                </span>
                              ) : null}
                              {row.badge ? <StatusBadge status={row.badge} /> : null}
                              <Button asChild size="sm" variant="secondary" className="h-8 shrink-0">
                                <Link href={row.href}>{row.actionLabel}</Link>
                              </Button>
                            </div>
                          </li>
                        ))}
                      </ul>
                      {more > 0 ? (
                        <p className="border-t border-zf-border bg-zf-raised px-3 py-2 text-center text-[12px] text-zf-muted">
                          +{compactCount(more)} more in {band.label.toLowerCase()} ·{" "}
                          <button
                            type="button"
                            className="font-medium text-zf-action hover:underline"
                            onClick={() => setBandFilter(band.id)}
                          >
                            focus this band
                          </button>
                        </p>
                      ) : null}
                    </section>
                  );
                })
              )}
            </div>

            <aside className="flex flex-col gap-3 lg:sticky lg:top-3">
              <Rail title="This shift">
                {focus ? (
                  <div className="space-y-2">
                    <p className="text-[11px] font-medium uppercase tracking-[0.04em] text-zf-muted">
                      Start with
                    </p>
                    <p className="text-[15px] font-semibold leading-snug text-zf-ink">{focus.title}</p>
                    <p className="text-[12px] text-zf-muted">{focus.reason}</p>
                    <Button asChild size="sm" className="mt-1 w-full">
                      <Link href={focus.href}>{focus.actionLabel} · {focus.fileId}</Link>
                    </Button>
                  </div>
                ) : (
                  <p className="text-[13px] text-zf-muted">Nothing queued. Take a breath.</p>
                )}
              </Rail>

              <Rail
                title="Book health"
                action={
                  <Link href="/early-warning" className="text-[11px] font-medium text-zf-action hover:underline">
                    Warning
                  </Link>
                }
              >
                <ul className="space-y-2">
                  {(
                    [
                      ["Red", watchPrincipal.Red, "text-zf-danger-ink", "bg-zf-danger"],
                      ["Amber", watchPrincipal.Amber, "text-zf-warn-ink", "bg-zf-warn"],
                      ["Green", watchPrincipal.Green, "text-zf-ok-ink", "bg-zf-ok"],
                    ] as const
                  ).map(([label, bucket, ink, bar]) => {
                    const share =
                      portfolio > 0 ? Math.max(bucket.principal > 0 ? 3 : 0, (bucket.principal / portfolio) * 100) : 0;
                    return (
                      <li key={label}>
                        <div className="flex justify-between gap-2 text-[12px]">
                          <span className={`font-semibold ${ink}`}>{label}</span>
                          <span className="zf-num text-zf-muted">
                            {compactCount(bucket.count)}
                          </span>
                        </div>
                        <div className="mt-1 h-1 overflow-hidden rounded-full bg-zf-raised">
                          <div className={`h-full rounded-full ${bar}`} style={{ width: `${share}%` }} />
                        </div>
                      </li>
                    );
                  })}
                </ul>
                <p className="mt-2 text-[11px] text-zf-faint">
                  {compactCount(overdueWatch)} red · {compactCount(amberWatch)} amber
                </p>
              </Rail>

              <Rail title="Cash">
                <dl className="space-y-2 text-[12px]">
                  <div className="flex justify-between gap-2">
                    <dt className="text-zf-muted">Due</dt>
                    <dd className="zf-num font-semibold text-zf-ink">
                      {formatMoney(dueAmount)}
                      <span className="ml-1 font-normal text-zf-faint">{compactCount(dueCount)}</span>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zf-muted">Missed</dt>
                    <dd className="zf-num font-semibold text-zf-danger-ink">
                      {formatMoney(missedAmount)}
                      <span className="ml-1 font-normal text-zf-faint">{compactCount(missedCount)}</span>
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-zf-muted">/ mo</dt>
                    <dd className="zf-num font-semibold text-zf-ink">{formatMoney(monthlyInflow)}</dd>
                  </div>
                </dl>
                <Button asChild size="sm" variant="secondary" className="mt-3 h-8 w-full">
                  <Link href="/payments">Payments</Link>
                </Button>
              </Rail>
            </aside>
          </div>
        </>
      ) : (
        <div className="space-y-3">
          <Heartbeat
            items={[
              { label: "waiting", value: compactCount(waiting) },
              { label: "ready", value: compactCount(ready) },
              { label: "at risk", value: compactCount(atRisk), tone: "text-zf-danger-ink" },
              { label: "avg LTV", value: `${avgLtv.toFixed(1)}%` },
              { label: "disbursed", value: formatMoney(disbursedEtb) },
            ]}
          />
          <div className="grid gap-3 lg:grid-cols-2">
            <DistributionBars
              title="Applications by status"
              note={`${compactCount(applications.length)} applications · ${compactCount(appraisalsPending)} appraisals open · ${compactCount(missingDocs)} missing docs`}
              rows={(["New", "Missing docs", "Ready to decide", "Decided"] as const).map((s) => ({
                label: s,
                value: statusCounts[s] ?? 0,
                display: compactCount(statusCounts[s] ?? 0),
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
              note={`${formatMoney(monthlyInflow)} scheduled / month`}
              rows={(["Green", "Amber", "Red"] as const).map((w) => ({
                label: w,
                value: watchPrincipal[w].principal,
                display: `${compactCount(watchPrincipal[w].count)} · ${formatMoney(watchPrincipal[w].principal)}`,
                color: w === "Green" ? "bg-zf-ok" : w === "Amber" ? "bg-zf-warn" : "bg-zf-danger",
              }))}
            />
          </div>
        </div>
      )}
    </div>
  );
}
