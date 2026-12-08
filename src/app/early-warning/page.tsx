"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import DistributionBars from "@/components/DistributionBars";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { getFollowUps, getRiskScores, getScoringRules, type FollowUp } from "@/lib/api";
import type { RiskScore, ScoringRules } from "@/lib/types";
import { localRiskScore } from "@/lib/rules";
import { loanFileHref } from "@/lib/file-href";

const FALLBACK_RULES: ScoringRules = {
  version: "2026-12-cycle1 (calculated in your browser)",
  rules: [
    { rule: "Missed payments", detail: "+30 points per missed payment, capped at 60", pointsPerUnit: 30, cap: 60 },
    { rule: "Payment past its due date but not yet marked missed", detail: "+15 points if any instalment with status Due has a due date before today", pointsPerUnit: 15, cap: 15 },
    { rule: "Age of the oldest missed payment", detail: "+5 points per 30 days since the oldest missed due date, capped at 15", pointsPerUnit: 5, cap: 15 },
  ],
  levels: [
    { level: "High", minScore: 60 },
    { level: "Medium", minScore: 30 },
    { level: "Low", minScore: 0 },
  ],
  maxScore: 100,
};

const LEVEL_TONE: Record<string, "good" | "warn" | "bad"> = { High: "bad", Medium: "warn", Low: "good" };

export default function EarlyWarningPage() {
  const { loans, alerts, loaded, formatMoney } = useStore();
  const [scores, setScores] = useState<RiskScore[] | null>(null);
  const [rules, setRules] = useState<ScoringRules | null>(null);
  const [followUps, setFollowUps] = useState<FollowUp[] | null>(null);
  useEffect(() => {
    let cancelled = false;
    void getRiskScores().then((s) => { if (!cancelled) setScores(s); }).catch(() => undefined);
    void getScoringRules().then((r) => { if (!cancelled) setRules(r); }).catch(() => undefined);
    void getFollowUps().then((f) => { if (!cancelled) setFollowUps(f); }).catch(() => undefined);
    return () => { cancelled = true; };
  }, []);
  if (!loaded) return <LoadingSkeleton rows={5} />;
  const atRisk = [...loans.filter((l) => l.watchlist !== "Green")].sort((a, b) =>
    a.watchlist === "Red" && b.watchlist !== "Red" ? -1 : b.watchlist === "Red" && a.watchlist !== "Red" ? 1 : 0,
  );
  const shownScores: RiskScore[] = scores ?? loans.map((l) => ({
    ...localRiskScore(l),
    scoringVersion: "2026-12-cycle1 (calculated in your browser)",
  }));
  const shownRules = rules ?? FALLBACK_RULES;
  const scoreByLoan = new Map(shownScores.map((s) => [s.loanId, s]));
  const openAlerts = alerts.filter((a) => !a.acknowledged);

  const ownershipRows = atRisk.map((l) => {
    const latestNote = [...l.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    const latestFollowUp = [...(followUps ?? [])]
      .filter((f) => f.loanId === l.id && f.nextAction)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
    const nextAction = latestFollowUp?.nextAction || latestNote?.nextAction || "";
    const owner = latestFollowUp?.author || latestNote?.author || "";
    const asOf = latestFollowUp?.createdAt || latestNote?.createdAt || "";
    return { loan: l, nextAction, owner, asOf, score: scoreByLoan.get(l.id) };
  });
  const unowned = ownershipRows.filter((r) => !r.nextAction).length;

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Early warning</h1>
          <p className="zf-lede">Every Amber/Red loan needs a named next action, owner, and date.</p>
        </div>
        <Link href="/alerts" className="text-[12px] font-semibold text-zf-action hover:underline">
          Open alerts →
        </Link>
      </header>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 rounded-zf-lg border border-zf-border bg-zf-surface px-3 py-2.5 shadow-zf">
        <span className="flex items-baseline gap-1.5">
          <span className="text-[10px] font-medium uppercase tracking-[0.04em] text-zf-muted">At risk</span>
          <span className="zf-num text-[16px] font-semibold text-zf-ink">{atRisk.length}</span>
        </span>
        <span className="flex items-baseline gap-1.5">
          <span className="text-[10px] font-medium uppercase tracking-[0.04em] text-zf-muted">Unowned</span>
          <span className={`zf-num text-[16px] font-semibold ${unowned ? "text-zf-warn-ink" : "text-zf-ok-ink"}`}>{unowned}</span>
        </span>
        <span className="flex items-baseline gap-1.5">
          <span className="text-[10px] font-medium uppercase tracking-[0.04em] text-zf-muted">Open alerts</span>
          <span className="zf-num text-[16px] font-semibold text-zf-ink">{openAlerts.length}</span>
        </span>
      </div>

      <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
        <div className="border-b border-zf-border px-3 py-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">Ownership board</h2>
        </div>
        {ownershipRows.length === 0 ? (
          <div className="p-3"><EmptyState title="No loans at risk" body="Every loan is Green." /></div>
        ) : (
          <div className="zf-table-wrap">
            <table className="zf-table min-w-[720px]">
              <thead>
                <tr>
                  <th>Loan</th>
                  <th>Watch</th>
                  <th>Risk</th>
                  <th>Next action</th>
                  <th>Owner</th>
                  <th>As of</th>
                </tr>
              </thead>
              <tbody>
                {ownershipRows.map(({ loan: l, nextAction, owner, asOf, score }) => (
                  <tr key={l.id} className={!nextAction ? "bg-zf-warn-soft/70" : undefined}>
                    <td>
                      <Link href={loanFileHref(l, "watch")} className="font-semibold hover:underline">{l.borrowerName}</Link>
                      <div className="text-xs text-zf-muted">{l.id} · {formatMoney(l.principal)}</div>
                    </td>
                    <td><StatusBadge status={l.watchlist} /></td>
                    <td className="zf-num">{score ? `${score.riskScore}/100` : "—"}</td>
                    <td className={nextAction ? "text-zf-ink" : "font-semibold text-zf-warn-ink"}>
                      {nextAction || "Missing — add on the loan file"}
                    </td>
                    <td>{owner || "—"}</td>
                    <td>{asOf || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="zf-card">
        <h2 className="font-semibold">How the watchlist works</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zf-muted">
          <li><strong>Green</strong> — payments on time, no warnings.</li>
          <li><strong>Amber</strong> — one missed payment, or a warning such as an income drop.</li>
          <li><strong>Red</strong> — two or more missed payments, or appraisal value below the loan balance.</li>
          <li>Income drops are entered manually as follow-up notes — the system cannot know a promoter&apos;s income fell unless someone records it.</li>
        </ul>
      </section>
      <DistributionBars
        title="Risk scores across the book"
        note={`Scoring ${shownRules.version} · ${scores ? "from the Zulu Fund server" : "calculated in your browser from the same rules (Zulu Fund server not reachable)"} · highest first`}
        rows={[...shownScores].sort((a, b) => b.riskScore - a.riskScore).map((s) => ({
          label: `${s.borrowerName} · ${s.loanId}`,
          value: s.riskScore,
          display: `${s.riskScore}/100 — ${s.level}`,
          color: s.level === "High" ? "bg-zf-danger" : s.level === "Medium" ? "bg-zf-warn" : "bg-zf-ok",
        }))}
      />

      <section className="zf-card">
        <h2 className="font-semibold">How the risk score is built (max {shownRules.maxScore})</h2>
        <ul className="mt-2 space-y-1 text-sm text-zf-muted">
          {shownRules.rules.map((r) => (
            <li key={r.rule}><strong>{r.rule}</strong> — {r.detail}</li>
          ))}
          <li><strong>Levels</strong> — {shownRules.levels.map((l) => `${l.level} ${l.minScore}+`).join(" · ")}.</li>
        </ul>
      </section>

      {atRisk.length > 0 && (
        <div className="space-y-4">
          {atRisk.map((l) => {
            const score = scoreByLoan.get(l.id);
            const missedPayments = l.payments.filter((p) => p.status === "Missed");
            const missedAmount = missedPayments.reduce((s, p) => s + p.amount, 0);
            const latestNote = [...l.notes].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
            const latestFollowUp = [...(followUps ?? [])]
              .filter((f) => f.loanId === l.id && f.nextAction)
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
            const nextAction = latestFollowUp?.nextAction || latestNote?.nextAction || "";
            return (
            <article key={l.id} className={`zf-card ${l.watchlist === "Red" ? "border-l-4 border-l-zf-danger" : "border-l-4 border-l-zf-warn"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link href={loanFileHref(l, "watch")} className="min-w-0 text-lg font-semibold hover:underline">{l.borrowerName} · {l.id}</Link>
                <span className="flex shrink-0 items-center gap-2">
                  {score && <StatusBadge status={`${score.riskScore}/100 ${score.level}`} tone={LEVEL_TONE[score.level]} />}
                  <StatusBadge status={l.watchlist} />
                </span>
              </div>
              <p className="text-sm text-zf-muted">{l.sector ?? ""} · {formatMoney(l.principal)} · {formatMoney(l.monthlyPayment)}/month{(l.graceYears ?? 0) > 0 ? " (after grace)" : ""}{l.disbursementStage ? ` · ${l.disbursementStage}` : ""}</p>
              <p className="mt-1 text-sm text-zf-ink">
                {missedPayments.length} missed payment{missedPayments.length === 1 ? "" : "s"} · {formatMoney(missedAmount)} missed
                {score ? ` · ${score.missedCount} missed · ${score.pastDueCount} past due` : ""}
              </p>
              {score && (
                <ul className="mt-2 space-y-1 text-sm text-zf-ink">
                  {score.components.map((c) => (
                    <li key={c.rule} className="flex justify-between gap-3">
                      <span>{c.rule} <span className="text-zf-muted">(value: {c.value})</span></span>
                      <span className="zf-num font-semibold">+{c.points} pts</span>
                    </li>
                  ))}
                </ul>
              )}
              <ul className="mt-2 list-disc pl-5 text-sm text-zf-danger-ink">{l.watchReasons.map((r) => <li key={r}>{r}</li>)}</ul>
              {nextAction ? (
                <p className="mt-2 rounded-md bg-zf-warn-soft p-2 text-sm text-zf-warn-ink"><strong>Next action:</strong> {nextAction}</p>
              ) : (
                <p className="mt-2 rounded-md bg-zf-warn-soft p-2 text-sm text-zf-warn-ink"><strong>Next action:</strong> none recorded — add a follow-up note on the loan.</p>
              )}
              {l.notes.length > 0 && (
                <ul className="mt-2 space-y-1 text-sm text-zf-muted">{l.notes.map((n) => (
                  <li key={n.id}><strong>{n.createdAt}:</strong> {n.text} {n.nextAction && <em>— Next: {n.nextAction}</em>}</li>
                ))}</ul>
              )}
              <Link href={loanFileHref(l, "watch")} className="mt-3 inline-block text-sm font-semibold hover:underline">Open file →</Link>
            </article>
            );
          })}
        </div>
      )}
      <section className="zf-card">
        <h2 className="font-semibold">Open alerts ({openAlerts.length})</h2>
        {openAlerts.length === 0 ? (
          <p className="mt-2 text-sm text-zf-muted">No open alerts — everything is acknowledged.</p>
        ) : (
          <ul className="mt-2 space-y-2 text-sm">{openAlerts.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-2"><span>{a.borrowerName} — {a.message}</span><StatusBadge status={a.severity} tone={a.severity === "High" ? "bad" : a.severity === "Medium" ? "warn" : "neutral"} /></li>
          ))}</ul>
        )}
        <Link href="/alerts" className="mt-3 inline-block text-sm font-semibold hover:underline">All alerts →</Link>
      </section>
    </div>
  );
}
