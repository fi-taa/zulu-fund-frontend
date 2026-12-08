"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { getApplicationAudit, getProduct } from "@/lib/api";
import type { AuditEntry, LoanProduct } from "@/lib/types";
import { affordability, amortisingPayment, financedPrincipal, ltv } from "@/lib/loan-math";
import { freshestComparableAgeDays, hasStaleComparable, loanBookedFromApplication, priorLoansForApplication, STALE_COMPARABLE_DAYS } from "@/lib/rules";
import { applicationStages } from "@/lib/pipeline";
import { DEMO_ACTIVITY } from "@/lib/data";
import SizingWorkspace from "@/components/SizingWorkspace";
import DocumentChecklist from "@/components/DocumentChecklist";
import DecisionPanel from "@/components/DecisionPanel";
import WarningBox from "@/components/WarningBox";
import AuditTrail from "@/components/AuditTrail";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import StageRail from "@/components/StageRail";
import FileTabs from "@/components/FileTabs";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import DecisionReadiness from "@/components/DecisionReadiness";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ApplicationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { applications, appraisals, loans, products, loaded, formatMoney, addFollowUpNote, bookLoan, settings, updateApplication } = useStore();
  const [note, setNote] = useState("");
  const [nextAction, setNextAction] = useState("");
  const [bookError, setBookError] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState<string | null>(null);
  const [booking, setBooking] = useState(false);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[] | null>(null);
  const [fetchedProduct, setFetchedProduct] = useState<LoanProduct | null>(null);
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    let cancelled = false;
    void getApplicationAudit(String(params.id))
      .then((entries) => { if (!cancelled) setAuditEntries(entries); })
      .catch(() => { if (!cancelled) setAuditEntries(null); });
    return () => { cancelled = true; };
  }, [params.id]);

  useEffect(() => {
    const app = applications.find((a) => a.id === params.id);
    const pid = app?.productId;
    if (!pid || products.some((p) => p.id === pid)) { setFetchedProduct(null); return; }
    let cancelled = false;
    void getProduct(pid)
      .then((p) => { if (!cancelled) setFetchedProduct(p); })
      .catch(() => { if (!cancelled) setFetchedProduct(null); });
    return () => { cancelled = true; };
  }, [applications, params.id, products]);

  if (!loaded) return <LoadingSkeleton rows={6} />;
  const app = applications.find((a) => a.id === params.id);
  if (!app) {
    return (
      <div className="space-y-4">
        <EmptyState title="Application not found" body={`No application with ID ${params.id}.`} />
        <Link href="/applications" className="font-semibold hover:underline">← Back to the officer queue</Link>
      </div>
    );
  }

  const appraisal = appraisals.find((a) => a.id === app.appraisalId);
  const linkedProduct = app.productId
    ? products.find((p) => p.id === app.productId) ?? fetchedProduct ?? null
    : null;
  const appraisalDone = appraisal?.status === "Done";
  const bookedLoan = loanBookedFromApplication(loans, app);
  const priorLoans = priorLoansForApplication(loans, app);
  const principal = financedPrincipal(app.requestedAmount, app.downPayment);
  const payment = amortisingPayment(principal, app.annualRatePct, app.termYears, app.graceYears ?? 0);
  const ltvPct = ltv(principal, app.propertyValue);
  const affordPct = affordability(payment, app.monthlyIncome);
  const stages = applicationStages(app, appraisal, loans);
  const saleDates = appraisal?.comparables.map((c) => c.saleDate) ?? [];
  const freshestDays = freshestComparableAgeDays(saleDates);
  const staleComps = hasStaleComparable(saleDates);
  const docsDone = app.documents.filter((d) => d.complete).length;

  const ruleMaxLtv = linkedProduct?.maxLtvPct ?? settings.maxLtvPct;
  const ruleMaxTerm = linkedProduct?.maxTermYears ?? settings.maxTermYears;
  const ruleMinIncome = linkedProduct?.minMonthlyIncome ?? settings.minMonthlyIncome;
  const rules = [
    { label: `Loan-to-value ≤ ${ruleMaxLtv}%${linkedProduct ? " (product)" : ""}`, value: `${ltvPct.toFixed(1)}%`, pass: ltvPct <= ruleMaxLtv },
    { label: `Term ≤ ${ruleMaxTerm} years${linkedProduct ? " (product)" : ""}`, value: `${app.termYears} years`, pass: app.termYears <= ruleMaxTerm },
    { label: `Monthly income ≥ ${formatMoney(ruleMinIncome)}${linkedProduct ? " (product)" : ""}`, value: formatMoney(app.monthlyIncome), pass: app.monthlyIncome >= ruleMinIncome },
    { label: `Payment ≤ ${settings.maxAffordabilityPct}% of income`, value: `${affordPct.toFixed(1)}%`, pass: affordPct <= settings.maxAffordabilityPct },
    { label: "All required documents complete", value: `${app.documents.filter((d) => d.complete).length}/${app.documents.length}`, pass: app.documents.every((d) => !d.required || d.complete) },
    { label: "Appraisal Done", value: appraisal ? appraisal.status : "No appraisal yet", pass: appraisalDone },
  ];

  const auditTrail = [
    { date: app.createdAt, text: `Application created — ${formatMoney(app.requestedAmount)} requested for ${app.projectName ?? app.propertyType}.`, kind: "Application" },
    ...(appraisal
      ? [{ date: appraisal.valuationDate, text: `Appraisal ${appraisal.id} valued at ${formatMoney(appraisal.estimatedValue)} (${appraisal.status}, ${appraisal.confidence} confidence).`, kind: "Appraisal" }]
      : []),
    ...app.notes.map((n) => ({ date: n.createdAt, text: `Note (${n.author}): ${n.text}${n.nextAction ? ` Next: ${n.nextAction}` : ""}`, kind: "Note" })),
    ...(app.decision
      ? [{ date: app.decision.decidedAt, text: `Decision: ${app.decision.outcome} by ${app.decision.decidedBy} — “${app.decision.note}”`, kind: "Decision" }]
      : []),
    ...(bookedLoan
      ? [{ date: bookedLoan.startDate, text: `Loan booked — ${bookedLoan.id}, ${formatMoney(bookedLoan.principal)} at ${bookedLoan.annualRatePct}% over ${bookedLoan.termYears} years.`, kind: "Booking" }]
      : []),
    ...DEMO_ACTIVITY.filter((a) => a.target.startsWith(`${app.id} —`)).map((a) => ({
      date: a.createdAt,
      text: `${a.actor} ${a.action} — ${a.target}`,
      kind: "Activity",
    })),
  ]
    .filter((e, i, arr) => arr.findIndex((x) => x.date === e.date && x.text === e.text) === i)
    .sort((a, b) => a.date.localeCompare(b.date));

  const book = async () => {
    setBookError(null);
    setBooking(true);
    const r = await bookLoan(app.id);
    setBooking(false);
    if (!r.ok) { setBookError(r.error ?? "Could not book the loan."); return; }
    router.push("/loan-book");
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "docs", label: "Documents", badge: `${docsDone}/${app.documents.length}` },
    { id: "sizer", label: "Sizing" },
    { id: "appraisal", label: "Appraisal", badge: appraisalDone ? "Done" : appraisal ? appraisal.status : "—" },
    { id: "decision", label: "Decision" },
    { id: "timeline", label: "Timeline" },
  ];

  let primaryLabel = "";
  let primaryDisabled = false;
  let primaryHref: string | null = null;
  let primaryAction: (() => void) | null = null;
  if (app.decision?.outcome === "Approved" && !bookedLoan) {
    primaryLabel = booking ? "Booking…" : "Book loan";
    primaryDisabled = booking;
    primaryAction = () => void book();
  } else if (!app.decision && appraisalDone) {
    primaryLabel = "Go to decision";
    primaryAction = () => setTab("decision");
  } else if (!appraisalDone) {
    primaryLabel = "Open appraisal";
    primaryHref = appraisal ? `/appraisals/${appraisal.id}` : "/appraisals/new";
  }

  return (
    <div className="space-y-4">
      <Link href="/applications" className="text-sm font-semibold hover:underline">← Back to the officer queue</Link>

      <header className="sticky top-0 z-20 -mx-1 space-y-3 rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf-md">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="zf-h1 truncate">{app.applicantName} <span className="text-zf-muted">· {app.id}</span></h1>
            <p className="zf-lede">{app.projectName ?? app.propertyType} · {app.sector ?? ""} · {app.location}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {!app.decision && (
              <Button asChild size="sm" variant="secondary">
                <Link href={`/applications/${app.id}/edit`}>Edit</Link>
              </Button>
            )}
            <StatusBadge status={app.status} />
            {primaryHref && (
              <Button asChild size="sm">
                <Link href={primaryHref}>{primaryLabel}</Link>
              </Button>
            )}
            {!primaryHref && primaryAction && (
              <Button type="button" size="sm" disabled={primaryDisabled} onClick={primaryAction}>{primaryLabel}</Button>
            )}
          </div>
        </div>
        <dl className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Financed", formatMoney(principal)],
            [(app.graceYears ?? 0) > 0 ? "Payment (after grace)" : "Monthly payment", formatMoney(payment)],
            ["LTV", `${ltvPct.toFixed(1)}%`],
            ["Appraisal evidence", freshestDays == null ? "No comparables" : staleComps ? `Stale · newest ${freshestDays}d` : `Fresh · newest ${freshestDays}d`],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-zf-raised px-3 py-2">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-zf-muted">{k}</dt>
              <dd className="zf-num mt-0.5 font-semibold text-zf-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex flex-wrap gap-2 text-xs font-semibold">
          <span className={`rounded-full px-2.5 py-1 ${app.status === "Ready to decide" || app.decision ? "bg-zf-action-soft text-zf-action-soft-ink" : "bg-zf-raised text-zf-muted"}`}>#2 Decision path</span>
          <span className={`rounded-full px-2.5 py-1 ${appraisalDone && !staleComps ? "bg-zf-action-soft text-zf-action-soft-ink" : "bg-zf-warn-soft text-zf-warn-ink"}`}>#3 Appraisal {appraisalDone ? (staleComps ? "stale evidence" : "fresh") : "pending"}</span>
          {priorLoans.some((l) => l.watchlist !== "Green") && (
            <span className="rounded-full bg-zf-danger-soft px-2.5 py-1 text-zf-danger-ink">#1 Prior loan at risk</span>
          )}
        </div>
      </header>

      <StageRail stages={stages} />

      {priorLoans.map((l) => (
        <p key={l.id} className="rounded-md border border-zf-action/25 bg-zf-action-soft p-3 text-sm text-zf-action-soft-ink">
          Repeat borrower: already repaying{" "}
          <Link href={`/loans/${l.id}`} className="font-semibold underline">{l.id}</Link>
          {" "}({l.watchlist} watchlist) — review follow-ups before deciding.
        </p>
      ))}
      {bookedLoan && (
        <p className="rounded-md border border-zf-action/25 bg-zf-action-soft p-3 text-sm text-zf-action-soft-ink">
          Booked from this application: <Link href={`/loans/${bookedLoan.id}`} className="font-semibold underline">{bookedLoan.id}</Link>
        </p>
      )}
      {bookError && <p className="text-sm text-zf-danger-ink" role="alert">{bookError}</p>}

      <FileTabs tabs={tabs} active={tab} onChange={setTab} />

      <div role="tabpanel" aria-labelledby={`tab-${tab}`} className="space-y-5">
        {tab === "overview" && (
          <>
            <DecisionReadiness
              application={app}
              appraisal={appraisal}
              rulesPass={rules.every((r) => r.pass)}
              onGoDecision={() => setTab("decision")}
            />
            <section className="zf-card">
              <h2 className="text-lg font-semibold">Project</h2>
              <dl className="mt-2 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ["Sector", app.sector ?? "—"],
                  ["Grace period", `${app.graceYears ?? 0} year(s) interest-only`],
                  ["Collateral", app.collateral ?? "—"],
                  ["Equity / down payment", `${formatMoney(app.downPayment)} (${app.propertyValue ? Math.round((app.downPayment / app.propertyValue) * 100) : 0}% of project cost)`],
                  ["Phone", app.phone],
                  ["Email", app.email],
                  ["Monthly income", formatMoney(app.monthlyIncome)],
                  ["Requested", formatMoney(app.requestedAmount)],
                  ["Property value", formatMoney(app.propertyValue)],
                  ["Term / rate", `${app.termYears} years · ${app.annualRatePct}%`],
                ].map(([k, v]) => (
                  <div key={k}><dt className="text-xs font-semibold uppercase tracking-wide text-zf-muted">{k}</dt><dd className="font-semibold zf-num">{v}</dd></div>
                ))}
              </dl>
              {app.productId && (
                <p className="mt-3 text-sm">
                  Loan product:{" "}
                  {linkedProduct ? (
                    <Link href={`/products/${linkedProduct.id}`} className="font-semibold underline">{linkedProduct.name}</Link>
                  ) : app.productId}
                </p>
              )}
              {app.milestones && app.milestones.length > 0 && (
                <ol className="mt-3 flex flex-wrap gap-2">
                  {app.milestones.map((m, i) => (
                    <li key={m} className="rounded-full bg-zf-action-soft px-3 py-1 text-sm text-zf-action-soft-ink">{i + 1}. {m}</li>
                  ))}
                </ol>
              )}
            </section>
            <section className="zf-card">
              <h2 className="text-lg font-semibold">Product rules</h2>
              <p className="text-sm text-zf-muted">A failed rule does not block a decision by itself — explain it in the decision note.</p>
              <ul className="mt-3 space-y-2">
                {rules.map((r) => (
                  <li key={r.label} className="flex items-center justify-between gap-3 text-sm">
                    <span>{r.label}</span>
                    <span className="flex items-center gap-2">
                      <span className="text-zf-muted">{r.value}</span>
                      <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${r.pass ? "bg-zf-ok-soft text-zf-ok-ink" : "bg-zf-danger-soft text-zf-danger-ink"}`}>
                        {r.pass ? "Pass" : "Fail"}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </section>
            <WarningBox warnings={app.warnings ?? []} />
          </>
        )}

        {tab === "docs" && <DocumentChecklist application={app} />}

        {tab === "sizer" && (
          <div className="space-y-3">
            {app.decision && (
              <p className="rounded-zf border border-zf-border bg-zf-raised px-3 py-2 text-[13px] text-zf-muted">
                This file is decided — options are read-only. Open a new application to size another product.
              </p>
            )}
            {sizeError && <p className="text-sm text-zf-danger-ink" role="alert">{sizeError}</p>}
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
          <section className="zf-card space-y-3">
            <h2 className="text-lg font-semibold">Appraisal evidence</h2>
            {!appraisal ? (
              <EmptyState title="No appraisal yet" body="Create an appraisal so the decision gate can open." />
            ) : (
              <>
                <p className="text-sm text-zf-ink">
                  <strong>{appraisal.id}</strong> · {formatMoney(appraisal.estimatedValue)} · {appraisal.status} · confidence {appraisal.confidence}
                </p>
                {freshestDays != null && (
                  <p className={`rounded-md p-3 text-sm ${staleComps ? "bg-zf-warn-soft text-zf-warn-ink" : "bg-zf-action-soft text-zf-action-soft-ink"}`} role="status">
                    {staleComps
                      ? `Stale evidence: at least one comparable is older than ${STALE_COMPARABLE_DAYS} days. Newest sale is ${freshestDays} days old.`
                      : `Current evidence: newest comparable is ${freshestDays} days old (threshold ${STALE_COMPARABLE_DAYS} days).`}
                  </p>
                )}
                <ul className="divide-y text-sm">
                  {appraisal.comparables.map((c) => {
                    const age = freshestComparableAgeDays([c.saleDate]) ?? 0;
                    const stale = hasStaleComparable([c.saleDate]);
                    return (
                      <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                        <span>{c.address} · {c.saleDate}</span>
                        <span className="flex items-center gap-2">
                          <span className="zf-num">{formatMoney(c.price)}</span>
                          <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${stale ? "bg-zf-warn-soft text-zf-warn-ink" : "bg-zf-ok-soft text-zf-ok-ink"}`}>
                            {stale ? `Stale · ${age}d` : `${age}d`}
                          </span>
                        </span>
                      </li>
                    );
                  })}
                </ul>
                <Link href={`/appraisals/${appraisal.id}`} className="inline-block text-sm font-semibold underline">Open full appraisal →</Link>
              </>
            )}
            {!appraisal && (
              <Button asChild>
                <Link href="/appraisals/new">Create appraisal</Link>
              </Button>
            )}
          </section>
        )}

        {tab === "decision" && (
          <>
            <WarningBox warnings={app.warnings ?? []} />
            <DecisionPanel
              application={app}
              appraisalDone={appraisalDone}
              freshestComparableDays={freshestDays}
              hasStaleComparable={staleComps}
            />
            {app.decision?.outcome === "Approved" && !bookedLoan && (
              <section className="zf-card border-zf-action/25 bg-zf-action-soft">
                <h2 className="text-lg font-semibold text-zf-action-soft-ink">Approved — ready to book</h2>
                <p className="text-sm text-zf-action">Booking creates the loan and payment schedule. Principal is the financed amount (requested minus down payment).</p>
                <Button disabled={booking} onClick={() => void book()} className="mt-3">
                  {booking ? "Booking…" : "Book loan in the loan book"}
                </Button>
              </section>
            )}
            <section className="zf-card">
              <h2 className="text-lg font-semibold">Follow-up notes</h2>
              {app.notes.length === 0 ? (
                <p className="mt-2 text-sm text-zf-muted">No notes yet.</p>
              ) : (
                <ul className="mt-2 space-y-2 text-sm text-zf-ink">
                  {app.notes.map((n) => (
                    <li key={n.id} className="rounded-lg bg-zf-raised p-3">
                      <span className="text-xs text-zf-muted">{n.createdAt} · {n.author}</span>
                      <p>{n.text}</p>
                      {n.nextAction && <p className="text-zf-muted">Next: {n.nextAction}</p>}
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                <Input value={note} onChange={(e) => setNote(e.target.value)} placeholder="Follow-up note" aria-label="Follow-up note" className="min-w-56 flex-1" />
                <Input value={nextAction} onChange={(e) => setNextAction(e.target.value)} placeholder="Next action" aria-label="Next action" className="min-w-48 flex-1" />
                <Button
                  disabled={note.trim().length < 3}
                  onClick={() => void (async () => {
                    setNoteError(null);
                    const r = await addFollowUpNote("application", app.id, note, nextAction);
                    if (!r.ok) { setNoteError(r.error ?? "Could not save the note."); return; }
                    setNote(""); setNextAction("");
                  })()}
                >
                  Add note
                </Button>
              </div>
              {noteError && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{noteError}</p>}
            </section>
          </>
        )}

        {tab === "timeline" && (
          <>
            <AuditTrail
              entries={auditEntries}
              fallback={auditTrail}
              subtitle={
                app.decision
                  ? `Decided ${app.decision.decidedAt} — the decision, its note and who made it are in the trail.`
                  : "No decision yet. Everything below is the evidence a decision will rest on."
              }
            />
            <p className="text-xs text-zf-muted">
              Also logged in the <Link href="/activity" className="font-semibold underline">activity log</Link>.
              {app.decision ? " Decisions cannot be edited here — a new decision needs a new application in this MVP." : ""}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
