"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import { getApplicationAudit, getProduct } from "@/lib/api";
import type { AuditEntry, LoanProduct } from "@/lib/types";
import { affordability, amortisingPayment, financedPrincipal, ltv } from "@/lib/loan-math";
import {
  freshestComparableAgeDays,
  hasStaleComparable,
  loanBookedFromApplication,
  priorLoansForApplication,
  STALE_COMPARABLE_DAYS,
} from "@/lib/rules";
import { applicationStages } from "@/lib/pipeline";
import { DEMO_ACTIVITY } from "@/lib/data";
import SizingWorkspace from "@/components/SizingWorkspace";
import DocumentChecklist from "@/components/DocumentChecklist";
import DecisionPanel from "@/components/DecisionPanel";
import WarningBox from "@/components/WarningBox";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import StageRail from "@/components/StageRail";
import FileTabs from "@/components/FileTabs";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import DecisionReadiness from "@/components/DecisionReadiness";
import LoanServicingPanels from "@/components/LoanServicingPanels";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFileTab, withTab } from "@/lib/use-file-tab";

const APP_TAB_IDS = [
  "overview",
  "docs",
  "sizer",
  "appraisal",
  "decision",
  "trail",
  "repay",
  "watch",
  "milestones",
] as const;
const LEGACY_TAB: Record<string, (typeof APP_TAB_IDS)[number]> = {
  timeline: "trail",
  schedule: "repay",
  payments: "repay",
  notes: "trail",
  audit: "trail",
};

type TrailFilter = "all" | "notes" | "system";

interface TrailItem {
  id: string;
  date: string;
  kind: string;
  text: string;
  nextAction?: string;
  source: "notes" | "system";
}

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const {
    applications,
    user,
    appraisals,
    loans,
    products,
    loaded,
    formatMoney,
    addFollowUpNote,
    bookLoan,
    settings,
    updateApplication,
  } = useStore();
  const [note, setNote] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [bookError, setBookError] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[] | null>(null);
  const [fetchedProduct, setFetchedProduct] = useState<LoanProduct | null>(null);
  const [tab, setTab] = useFileTab(APP_TAB_IDS);
  const [trailFilter, setTrailFilter] = useState<TrailFilter>("all");

  useEffect(() => {
    const raw = searchParams.get("tab");
    if (raw && LEGACY_TAB[raw]) setTab(LEGACY_TAB[raw]);
  }, [searchParams, setTab]);

  useEffect(() => {
    let cancelled = false;
    void getApplicationAudit(String(params.id))
      .then((entries) => {
        if (!cancelled) setAuditEntries(entries);
      })
      .catch(() => {
        if (!cancelled) setAuditEntries(null);
      });
    return () => {
      cancelled = true;
    };
  }, [params.id, user?.id, user?.role, tab]);

  useEffect(() => {
    const found = applications.find((a) => a.id === params.id);
    const pid = found?.productId;
    if (!pid || products.some((p) => p.id === pid)) {
      setFetchedProduct(null);
      return;
    }
    let cancelled = false;
    void getProduct(pid)
      .then((p) => {
        if (!cancelled) setFetchedProduct(p);
      })
      .catch(() => {
        if (!cancelled) setFetchedProduct(null);
      });
    return () => {
      cancelled = true;
    };
  }, [applications, params.id, products]);

  if (!loaded) return <LoadingSkeleton rows={6} />;
  const app = applications.find((a) => a.id === params.id);
  if (!app) {
    return (
      <div className="space-y-4">
        <EmptyState title="Application not found" body={`No application with ID ${params.id}.`} />
        <Link href="/applications" className="font-semibold hover:underline">
          ← Back to the officer queue
        </Link>
      </div>
    );
  }

  const appraisal = appraisals.find((a) => a.id === app.appraisalId);
  const linkedProduct = app.productId
    ? (products.find((p) => p.id === app.productId) ?? fetchedProduct ?? null)
    : null;
  const appraisalDone = appraisal?.status === "Done";
  const bookedLoan = loanBookedFromApplication(loans, app);
  const priorLoans = priorLoansForApplication(loans, app);
  // Continuous file: demo may attach a prior facility to this applicationId
  // (top-up). Servicing tabs still need a loan to host — prefer booking, else prior.
  const facility = bookedLoan ?? priorLoans[0];
  const principal = financedPrincipal(app.requestedAmount, app.downPayment);
  const payment = amortisingPayment(principal, app.annualRatePct, app.termYears, app.graceYears ?? 0);
  const ltvPct = ltv(principal, app.propertyValue);
  const affordPct = affordability(payment, app.monthlyIncome);
  const stages = applicationStages(app, appraisal, loans);
  const saleDates = appraisal?.comparables.map((c) => c.saleDate) ?? [];
  const freshestDays = freshestComparableAgeDays(saleDates);
  const staleComps = hasStaleComparable(saleDates);
  const docsDone = app.documents.filter((d) => d.complete).length;
  const docsOk = app.documents.every((d) => !d.required || d.complete);
  const rulesPassCount = (() => {
    const ruleMaxLtv = linkedProduct?.maxLtvPct ?? settings.maxLtvPct;
    const ruleMaxTerm = linkedProduct?.maxTermYears ?? settings.maxTermYears;
    const ruleMinIncome = linkedProduct?.minMonthlyIncome ?? settings.minMonthlyIncome;
    return [
      ltvPct <= ruleMaxLtv,
      app.termYears <= ruleMaxTerm,
      app.monthlyIncome >= ruleMinIncome,
      affordPct <= settings.maxAffordabilityPct,
      docsOk,
      appraisalDone,
    ].filter(Boolean).length;
  })();

  const ruleMaxLtv = linkedProduct?.maxLtvPct ?? settings.maxLtvPct;
  const ruleMaxTerm = linkedProduct?.maxTermYears ?? settings.maxTermYears;
  const ruleMinIncome = linkedProduct?.minMonthlyIncome ?? settings.minMonthlyIncome;
  const rules = [
    {
      label: `LTV ≤ ${ruleMaxLtv}%`,
      value: `${ltvPct.toFixed(1)}%`,
      pass: ltvPct <= ruleMaxLtv,
    },
    {
      label: `Term ≤ ${ruleMaxTerm}y`,
      value: `${app.termYears}y`,
      pass: app.termYears <= ruleMaxTerm,
    },
    {
      label: `Income ≥ min`,
      value: formatMoney(app.monthlyIncome),
      pass: app.monthlyIncome >= ruleMinIncome,
    },
    {
      label: `Afford ≤ ${settings.maxAffordabilityPct}%`,
      value: `${affordPct.toFixed(1)}%`,
      pass: affordPct <= settings.maxAffordabilityPct,
    },
    {
      label: "Documents",
      value: `${docsDone}/${app.documents.length}`,
      pass: docsOk,
    },
    {
      label: "Appraisal",
      value: appraisal ? appraisal.status : "None",
      pass: appraisalDone,
    },
  ];

  const localTrail = [
    {
      date: app.createdAt,
      text: `Application created — ${formatMoney(app.requestedAmount)} for ${app.projectName ?? app.propertyType}.`,
      kind: "Application",
    },
    ...(appraisal
      ? [
          {
            date: appraisal.valuationDate,
            text: `Appraisal ${appraisal.id} · ${formatMoney(appraisal.estimatedValue)} · ${appraisal.status}`,
            kind: "Appraisal",
          },
        ]
      : []),
    ...(app.decision
      ? [
          {
            date: app.decision.decidedAt,
            text: `Decision: ${app.decision.outcome} by ${app.decision.decidedBy} — “${app.decision.note}”`,
            kind: "Decision",
          },
        ]
      : []),
    ...(bookedLoan
      ? [
          {
            date: bookedLoan.startDate,
            text: `Loan booked — ${bookedLoan.id}, ${formatMoney(bookedLoan.principal)}`,
            kind: "Booking",
          },
        ]
      : []),
    ...DEMO_ACTIVITY.filter((a) => a.target.startsWith(`${app.id} —`)).map((a) => ({
      date: a.createdAt,
      text: `${a.actor} ${a.action} — ${a.target}`,
      kind: "Activity",
    })),
  ];

  const trailNotes: TrailItem[] = app.notes.map((n) => ({
    id: `n-${n.id}`,
    date: n.createdAt,
    kind: "Note",
    text: n.text,
    nextAction: n.nextAction || undefined,
    source: "notes",
  }));
  const trailSystem: TrailItem[] =
    auditEntries?.filter(e => user?.role === "Officer" || !e.action.startsWith("Document ")).map((e) => ({
      id: `a-${e.id}`,
      date: e.createdAt,
      kind: e.action,
      text: `${e.actor} — ${e.entityType} ${e.entityId}${e.note ? `: ${e.note}` : ""}`,
      source: "system" as const,
    })) ??
    localTrail.map((t, i) => ({
      id: `l-${t.date}-${i}`,
      date: t.date,
      kind: t.kind,
      text: t.text,
      source: "system" as const,
    }));
  const trailItems = [...trailNotes, ...trailSystem].sort((a, b) => b.date.localeCompare(a.date));
  const filteredTrail =
    trailFilter === "all" ? trailItems : trailItems.filter((t) => t.source === trailFilter);

  const openNext = app.notes.find((n) => n.nextAction)?.nextAction;

  const missedPayments = facility
    ? facility.payments.filter((p) => p.status === "Missed").length
    : 0;
  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "docs", label: "Docs", badge: `${docsDone}/${app.documents.length}` },
    { id: "sizer", label: "Sizing" },
    {
      id: "appraisal",
      label: "Appraisal",
      badge: appraisalDone ? "Done" : appraisal ? appraisal.status : "—",
    },
    { id: "decision", label: "Decision" },
    ...(facility
      ? [
          {
            id: "repay",
            label: "Repay",
            badge: missedPayments > 0 ? String(missedPayments) : undefined,
          },
          { id: "watch", label: "Watch", badge: facility.watchlist },
          { id: "milestones", label: "Milestones" },
        ]
      : []),
    { id: "trail", label: "Trail", badge: String(app.notes.length) },
  ];

  let primaryLabel = "";
  let primaryDisabled = false;
  let primaryHref: string | null = null;
  let primaryAction: (() => void) | null = null;
  if (app.decision?.outcome === "Approved" && !bookedLoan) {
    primaryLabel = booking ? "Booking…" : "Book loan";
    primaryDisabled = booking;
    primaryAction = () => void book();
  } else if (!app.decision && appraisalDone && docsOk) {
    primaryLabel = "Go to decision";
    primaryAction = () => setTab("decision");
  } else if (!app.decision && !docsOk) {
    primaryLabel = "Complete docs";
    primaryAction = () => setTab("docs");
  } else if (!appraisalDone) {
    primaryLabel = "Open appraisal";
    primaryHref = appraisal ? `/appraisals/${appraisal.id}` : "/appraisals/new";
  } else if (!app.decision) {
    primaryLabel = "Go to decision";
    primaryAction = () => setTab("decision");
  }

  const appId = app.id;

  const book = async () => {
    setBookError(null);
    setBooking(true);
    const r = await bookLoan(appId);
    setBooking(false);
    if (!r.ok) {
      setBookError(r.error ?? "Could not book the loan.");
      return;
    }
    router.push(withTab(`/applications/${appId}`, "repay"));
  };

  async function saveNote() {
    setNoteError(null);
    setSavingNote(true);
    const r = await addFollowUpNote("application", appId, note, nextAction);
    setSavingNote(false);
    if (!r.ok) {
      setNoteError(r.error ?? "Could not save the note.");
      return;
    }
    setNote("");
    setNextAction("");
  }

  const evidenceLabel =
    freshestDays == null
      ? "No comps"
      : staleComps
        ? `Stale · ${freshestDays}d`
        : `Fresh · ${freshestDays}d`;

  return (
    <div className="space-y-3">
      <Link href="/applications" className="text-sm font-semibold hover:underline">
        ← Back to the officer queue
      </Link>

      <header className="sticky top-0 z-20 space-y-2 rounded-zf border border-zf-border bg-zf-surface/95 px-3 py-2.5 shadow-sm backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate text-[18px] font-bold leading-tight text-zf-ink">
              {app.applicantName} <span className="font-semibold text-zf-muted">· {app.id}</span>
            </h1>
            <p className="text-[12px] text-zf-muted">
              {app.projectName ?? app.propertyType}
              {app.sector ? ` · ${app.sector}` : ""}
              {app.location ? ` · ${app.location}` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!app.decision && (
              <Button asChild size="sm" variant="secondary">
                <Link href={withTab(`/applications/${app.id}/edit`, tab)}>Edit</Link>
              </Button>
            )}
            <StatusBadge status={app.status} />
            {primaryHref && (
              <Button asChild size="sm">
                <Link href={primaryHref}>{primaryLabel}</Link>
              </Button>
            )}
            {!primaryHref && primaryAction && (
              <Button type="button" size="sm" disabled={primaryDisabled} onClick={primaryAction}>
                {primaryLabel}
              </Button>
            )}
            <Button type="button" size="sm" variant="secondary" onClick={() => setTab("trail")}>
              Add follow-up
            </Button>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
          {[
            ["Financed", formatMoney(principal)],
            [(app.graceYears ?? 0) > 0 ? "Payment (post-grace)" : "Monthly", formatMoney(payment)],
            ["LTV", `${ltvPct.toFixed(1)}%`],
            ["Evidence", evidenceLabel],
          ].map(([k, v]) => (
            <div key={k} className="rounded-md bg-zf-raised px-2 py-1.5">
              <dt className="text-[10px] font-bold uppercase tracking-wider text-zf-muted">{k}</dt>
              <dd className="zf-num text-[13px] font-semibold text-zf-ink">{v}</dd>
            </div>
          ))}
        </dl>

        {(openNext || priorLoans.some((l) => l.watchlist !== "Green") || facility) && (
          <div className="space-y-1">
            {openNext && (
              <p className="rounded-md bg-zf-action-soft px-2.5 py-1.5 text-[12px] text-zf-action-soft-ink">
                <strong>Next:</strong> {openNext}
              </p>
            )}
            {priorLoans.map((l) => (
              <p
                key={l.id}
                className="rounded-md bg-zf-warn-soft px-2.5 py-1.5 text-[12px] text-zf-warn-ink"
              >
                Prior facility {l.id} · {l.watchlist} —{" "}
                <button type="button" className="font-semibold underline" onClick={() => setTab("watch")}>
                  Watch
                </button>
                {" / "}
                <button type="button" className="font-semibold underline" onClick={() => setTab("repay")}>
                  Repay
                </button>
              </p>
            ))}
            {bookedLoan && (
              <p className="rounded-md bg-zf-action-soft px-2.5 py-1.5 text-[12px] text-zf-action-soft-ink">
                Booked as {bookedLoan.id} — use{" "}
                <button
                  type="button"
                  className="font-semibold underline"
                  onClick={() => setTab("repay")}
                >
                  Repay
                </button>
                {" / "}
                <button
                  type="button"
                  className="font-semibold underline"
                  onClick={() => setTab("watch")}
                >
                  Watch
                </button>
              </p>
            )}
          </div>
        )}
      </header>

      <StageRail stages={stages} />
      {bookError && (
        <p className="text-sm text-zf-danger-ink" role="alert">
          {bookError}
        </p>
      )}

      <FileTabs tabs={tabs} active={tab} onChange={setTab} />

      <div role="tabpanel" aria-labelledby={`tab-${tab}`} className="space-y-3">
        {tab === "overview" && (
          <div className="space-y-3">
            <section className="rounded-zf border border-zf-border bg-zf-surface p-3">
              <h2 className="text-[13px] font-semibold text-zf-ink">Now</h2>
              <p className="mt-1 text-[14px] text-zf-ink">
                {app.decision ? (
                  <>
                    Decided <strong>{app.decision.outcome}</strong> · {app.decision.decidedAt}
                  </>
                ) : (
                  <>
                    Rules {rulesPassCount}/6 · Docs {docsDone}/{app.documents.length} · Appraisal{" "}
                    {appraisalDone ? (staleComps ? "stale" : "fresh") : "pending"}
                  </>
                )}
              </p>
              <p className="mt-1 text-[12px] text-zf-muted">
                {formatMoney(principal)} financed · {app.annualRatePct}% · {app.termYears}y
                {(app.graceYears ?? 0) > 0 ? ` · ${app.graceYears}y grace` : ""}
                {linkedProduct ? ` · ${linkedProduct.name}` : ""}
              </p>
            </section>

            {!app.decision && (
              <DecisionReadiness
                application={app}
                appraisal={appraisal}
                rulesPass={rules.every((r) => r.pass)}
                onGoDecision={() => setTab("decision")}
              />
            )}

            <section className="rounded-zf border border-zf-border bg-zf-surface p-3">
              <h2 className="text-[13px] font-semibold text-zf-ink">Project</h2>
              <dl className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  ["Sector", app.sector ?? "—"],
                  ["Grace", `${app.graceYears ?? 0}y`],
                  ["Collateral", app.collateral ?? "—"],
                  ["Down", formatMoney(app.downPayment)],
                  ["Ask", formatMoney(app.requestedAmount)],
                  ["Property", formatMoney(app.propertyValue)],
                  ["Income", formatMoney(app.monthlyIncome)],
                  ["Phone", app.phone],
                  ["Email", app.email],
                ].map(([k, v]) => (
                  <div key={k}>
                    <dt className="text-[10px] font-semibold uppercase tracking-wide text-zf-muted">{k}</dt>
                    <dd className="zf-num text-[13px] font-semibold text-zf-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              {linkedProduct && (
                <p className="mt-2 text-[12px]">
                  Product{" "}
                  <Link href={`/products/${linkedProduct.id}`} className="font-semibold text-zf-action hover:underline">
                    {linkedProduct.name}
                  </Link>
                </p>
              )}
              {app.milestones && app.milestones.length > 0 && (
                <ol className="mt-2 flex flex-wrap gap-1.5">
                  {app.milestones.map((m, i) => (
                    <li
                      key={m}
                      className="rounded-full bg-zf-action-soft px-2 py-0.5 text-[11px] font-semibold text-zf-action-soft-ink"
                    >
                      {i + 1}. {m}
                    </li>
                  ))}
                </ol>
              )}
            </section>

            <section className="rounded-zf border border-zf-border bg-zf-surface p-3">
              <h2 className="text-[13px] font-semibold text-zf-ink">Rules</h2>
              <p className="text-[11px] text-zf-muted">Advisory — explain fails in the decision note.</p>
              <table className="zf-table mt-2 min-w-0 text-[12px]">
                <thead>
                  <tr>
                    <th>Check</th>
                    <th>Value</th>
                    <th className="text-right">Result</th>
                  </tr>
                </thead>
                <tbody>
                  {rules.map((r) => (
                    <tr key={r.label}>
                      <td>{r.label}</td>
                      <td className="zf-num text-zf-muted">{r.value}</td>
                      <td className="text-right">
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            r.pass ? "bg-zf-ok-soft text-zf-ok-ink" : "bg-zf-danger-soft text-zf-danger-ink"
                          }`}
                        >
                          {r.pass ? "Pass" : "Fail"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
            <WarningBox warnings={app.warnings ?? []} />
          </div>
        )}

        {tab === "docs" && <DocumentChecklist application={app} />}

        {tab === "sizer" && (
          <div className="space-y-2">
            {app.decision && (
              <p className="rounded-zf border border-zf-border bg-zf-raised px-3 py-2 text-[12px] text-zf-muted">
                Decided file — options are read-only.
              </p>
            )}
            {sizeError && (
              <p className="text-sm text-zf-danger-ink" role="alert">
                {sizeError}
              </p>
            )}
            <SizingWorkspace
              amount={app.requestedAmount}
              down={app.downPayment}
              propertyValue={app.propertyValue}
              monthlyIncome={app.monthlyIncome}
              rate={app.annualRatePct}
              termYears={app.termYears}
              graceYears={app.graceYears ?? 0}
              productId={app.productId}
              onSelectOption={
                app.decision
                  ? undefined
                  : async (payload) => {
                      setSizeError(null);
                      const r = await updateApplication(app.id, {
                        productId: payload.productId,
                        requestedAmount: payload.requestedAmount,
                        downPayment: payload.downPayment,
                        annualRatePct: payload.annualRatePct,
                        termYears: payload.termYears,
                        graceYears: payload.graceYears,
                        propertyValue: payload.propertyValue,
                        monthlyIncome: payload.monthlyIncome,
                      });
                      if (!r.ok) setSizeError(r.error ?? "Could not save the selected option.");
                    }
              }
            />
          </div>
        )}

        {tab === "appraisal" && (
          <section className="rounded-zf border border-zf-border bg-zf-surface p-3 space-y-2">
            <h2 className="text-[13px] font-semibold text-zf-ink">Appraisal</h2>
            {!appraisal ? (
              <>
                <EmptyState title="No appraisal yet" body="Create an appraisal so the decision gate can open." />
                <Button asChild size="sm">
                  <Link href="/appraisals/new">Create appraisal</Link>
                </Button>
              </>
            ) : (
              <>
                <p className="text-[13px] text-zf-ink">
                  <strong>{appraisal.id}</strong> · {formatMoney(appraisal.estimatedValue)} ·{" "}
                  {appraisal.status} · {appraisal.confidence}
                </p>
                {freshestDays != null && (
                  <p
                    className={`rounded-md px-2.5 py-1.5 text-[12px] ${
                      staleComps ? "bg-zf-warn-soft text-zf-warn-ink" : "bg-zf-action-soft text-zf-action-soft-ink"
                    }`}
                    role="status"
                  >
                    {staleComps
                      ? `Stale comps (threshold ${STALE_COMPARABLE_DAYS}d) · newest ${freshestDays}d`
                      : `Fresh · newest comparable ${freshestDays}d`}
                  </p>
                )}
                <ul className="divide-y divide-zf-border text-[12px]">
                  {appraisal.comparables.map((c) => {
                    const age = freshestComparableAgeDays([c.saleDate]) ?? 0;
                    const stale = hasStaleComparable([c.saleDate]);
                    return (
                      <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-1.5">
                        <span>
                          {c.address} · {c.saleDate}
                        </span>
                        <span className="flex items-center gap-2">
                          <span className="zf-num font-semibold">{formatMoney(c.price)}</span>
                          <span
                            className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                              stale ? "bg-zf-warn-soft text-zf-warn-ink" : "bg-zf-ok-soft text-zf-ok-ink"
                            }`}
                          >
                            {stale ? `Stale · ${age}d` : `${age}d`}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Link
                  href={`/appraisals/${appraisal.id}`}
                  className="inline-block text-[12px] font-semibold text-zf-action hover:underline"
                >
                  Open full appraisal →
                </Link>
              </>
            )}
          </section>
        )}

        {tab === "decision" && (
          <div className="space-y-3">
            <WarningBox warnings={app.warnings ?? []} />
            <DecisionPanel
              application={app}
              appraisalDone={appraisalDone}
              freshestComparableDays={freshestDays}
              hasStaleComparable={staleComps}
            />
            {app.decision?.outcome === "Approved" && !bookedLoan && (
              <section className="rounded-zf border border-zf-action/25 bg-zf-action-soft p-3">
                <h2 className="text-[14px] font-semibold text-zf-action-soft-ink">Approved — ready to book</h2>
                <p className="mt-1 text-[12px] text-zf-action">
                  Books the loan and payment schedule. Principal = requested − down.
                </p>
                <Button disabled={booking} onClick={() => void book()} className="mt-2" size="sm">
                  {booking ? "Booking…" : "Book loan"}
                </Button>
              </section>
            )}
            {bookedLoan && (
              <p className="text-[12px] text-zf-muted">
                Already booked as {bookedLoan.id}. Open{" "}
                <button type="button" className="font-semibold text-zf-action underline" onClick={() => setTab("repay")}>
                  Repay
                </button>
                .
              </p>
            )}
          </div>
        )}

        {tab === "repay" && facility && <LoanServicingPanels loan={facility} panel="repay" />}
        {tab === "watch" && facility && <LoanServicingPanels loan={facility} panel="watch" />}
        {tab === "milestones" && facility && (
          <LoanServicingPanels loan={facility} panel="milestones" />
        )}

        {tab === "trail" && (
          <section className="rounded-zf border border-zf-border bg-zf-surface p-3">
            <h2 className="text-[13px] font-semibold text-zf-ink">Trail</h2>
            <div className="mt-2 flex flex-wrap gap-2">
              <Input
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Follow-up note"
                aria-label="Follow-up note"
                className="min-w-[180px] flex-1"
              />
              <Input
                value={nextAction}
                onChange={(e) => setNextAction(e.target.value)}
                placeholder="Next action"
                aria-label="Next action"
                className="min-w-[140px] flex-1"
              />
              <Button
                type="button"
                size="sm"
                disabled={note.trim().length < 3 || savingNote}
                onClick={() => void saveNote()}
              >
                {savingNote ? "Saving…" : "Add"}
              </Button>
            </div>
            {noteError && (
              <p className="mt-1 text-[12px] text-zf-danger-ink" role="alert">
                {noteError}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-1" role="tablist" aria-label="Trail filter">
              {(
                [
                  ["all", "All"],
                  ["notes", "Notes"],
                  ["system", "System"],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={trailFilter === id}
                  onClick={() => setTrailFilter(id)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring ${
                    trailFilter === id
                      ? "bg-zf-action-soft text-zf-action-soft-ink"
                      : "bg-zf-raised text-zf-muted hover:text-zf-ink"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {filteredTrail.length === 0 ? (
              <p className="mt-3 text-[13px] text-zf-muted">Nothing in this filter yet.</p>
            ) : (
              <ol className="mt-3 space-y-2">
                {filteredTrail.map((t) => (
                  <li key={t.id} className="rounded-md bg-zf-raised px-2.5 py-2 text-[13px]">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] text-zf-muted">
                      <span className="rounded-full bg-zf-surface px-2 py-0.5 font-bold text-zf-ink">
                        {t.kind}
                      </span>
                      <span>{t.date}</span>
                    </div>
                    <p className="mt-1 text-zf-ink">{t.text}</p>
                    {t.nextAction && (
                      <p className="mt-0.5 text-[12px] text-zf-muted">Next: {t.nextAction}</p>
                    )}
                  </li>
                ))}
              </ol>
            )}
            {auditEntries === null && (
              <p className="mt-2 text-[11px] text-zf-faint">
                Server audit unavailable — system events rebuilt from this file.
              </p>
            )}
            <p className="mt-2 text-[11px] text-zf-muted">
              Also in the{" "}
              <Link href="/activity" className="font-semibold underline">
                activity log
              </Link>
              .
            </p>
          </section>
        )}
      </div>
    </div>
  );
}
