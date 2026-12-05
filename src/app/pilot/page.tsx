import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { MktCta, MktHero, MktShell } from "@/components/marketing/MktFrame";

export const metadata: Metadata = {
  title: "Pilot proposal | Zulu Fund",
  description: "A proposed 12-week pilot of Zulu Fund: back-test, shadow, then live assist.",
};

const WEEKS: [string, string, string][] = [
  ["Week 1: Load history", "Provide the anonymised 12–24 month repayment history and confirm what counts as a “first missed payment” in DBE's books.", "Run the early-warning rules over that history; score every loan weekly as the system would have."],
  ["Week 2: Tune the flags", "Review the first flags with Zulu: which would officers have acted on, which are noise?", "Measure lead time (days between first flag and first missed payment) and the false-positive rate; tune the rules once, in writing."],
  ["Week 3: Agree the definitions", "Confirm flag definitions, watchlist thresholds and what “at-risk” means for the pilot slice.", "Freeze the rule set for the rest of the pilot; no silent re-tuning after this week."],
  ["Week 4: Back-test checkpoint", "Sign off the back-test report with Zulu.", "Deliver the report: months covered, lead time, false positives. Success looks like: at least 12 months back-tested, lead time and false positives measured, flag definitions agreed."],
  ["Week 5: Shadow goes live", "Work normally; see Zulu Fund scores alongside the existing process.", "Scores visible, no decisions made by the system. Log every officer disagreement."],
  ["Week 6: First disagreement review", "Officers bring every case where they disagreed with a score or a flag.", "Weekly 1-hour review; written log of what changed as a result."],
  ["Week 7: Fix or defer", "Confirm which disagreement causes are real gaps and which are judgement calls.", "Fix the top causes, or explicitly defer them with a reason."],
  ["Week 8: Shadow checkpoint", "Sign off the shadow report with Zulu.", "Deliver the report: officer–system agreement rate and the top three causes of disagreement. Success looks like: officers using the scores daily without extra process steps, disagreements falling week on week."],
  ["Week 9: Live assist begins", "Run new applications through the sizer, document checklist and appraisal-freshness check.", "Daily support in the pilot branch; same-day fixes for blocking issues. The loan committee keeps full authority."],
  ["Week 10: First live files", "Officers decide with the full file on one screen; every decision carries a written note.", "Track median days to committee-ready decision against the immersion baseline."],
  ["Week 11: Watchlist discipline", "Every at-risk loan in the pilot slice gets a named next action, owner and date.", "Weekly metric review with the DBE counterpart; chase any at-risk loan missing an owner."],
  ["Week 12: Go / no-go review", "Decide with Zulu against the thresholds agreed at immersion.", "Deliver the pilot report. Success looks like: faster committee-ready decisions on live files, fresher appraisal evidence, and every at-risk loan carrying a named next action, owner and date."],
];

const PHASES = [
  ["Immersion", "4 weeks", "Shadow teams, map the process, freeze scope"],
  ["Back-test", "Weeks 1–4", "History, flags, definitions, checkpoint"],
  ["Shadow", "Weeks 5–8", "Scores live; no system decisions"],
  ["Live assist", "Weeks 9–12", "Decide on the product; go / no-go"],
] as const;

function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-[#E2EBE7] bg-white p-6 shadow-sm sm:p-8">
      <h2 className="font-display text-xl font-semibold tracking-tight text-zf-ink sm:text-2xl">{title}</h2>
      <div className="mt-4 space-y-4 text-sm leading-relaxed text-zf-muted sm:text-base">{children}</div>
    </section>
  );
}

export default function PilotPage() {
  return (
    <MktShell>
      <MktHero
        title="Pilot proposal"
        lede="A proposed immersion and 12-week pilot of Zulu Fund with the Development Bank of Ethiopia, for discussion with DBE and Kama Ethiopia Cohort 1, Track 1A."
        note="Applications close 7 January 2027."
      />

      <div className="mx-auto max-w-[1240px] space-y-8 px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {PHASES.map(([name, when, blurb]) => (
            <div key={name} className="rounded-2xl border border-zf-border bg-white px-4 py-4 shadow-[0_6px_20px_rgba(16,36,31,0.04)]">
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-zf-action">{when}</p>
              <p className="mt-1 font-display text-lg font-semibold text-zf-ink">{name}</p>
              <p className="mt-1 text-[12px] leading-relaxed text-zf-muted">{blurb}</p>
            </div>
          ))}
        </div>

        <Panel title="The three problems, in Kama order">
          <ol className="list-decimal space-y-4 pl-5">
            <li>
              <strong className="text-zf-ink">Challenge 02: Less waiting for a lending decision.</strong>{" "}
              A well-prepared file can take months to reach a committee-ready decision, with documents, appraisal evidence and product rules scattered across desks, and there is no published current turnaround time, so the real baseline is measured at immersion. Zulu Fund puts the whole file on one screen.
            </li>
            <li>
              <strong className="text-zf-ink">Challenge 03: Appraisals on current evidence.</strong>{" "}
              Valuations go stale: comparables months old, no flag, no gate. Zulu Fund values from comparable evidence, flags anything older than 6 months, and blocks a decision until the linked appraisal is Done.
            </li>
            <li>
              <strong className="text-zf-ink">Challenge 01: Trouble seen before a missed payment.</strong>{" "}
              DBE cut non-performing loans from 57.6% in 2020 to 7.8% by June 2024. One Dec 2026 report puts the ratio at 13.4%, single-source and unconfirmed, so it is not claimed here as a fact. Zulu Fund scores the book weekly and flags at-risk loans with a named next action, owner and date.
            </li>
          </ol>
          <p>
            One platform, in that dependency order. The MVP shows all three working together on one portfolio.
          </p>
        </Panel>

        <Panel title="Immersion: 4 weeks before the pilot starts">
          <ol className="list-decimal space-y-3 pl-5">
            <li><strong className="text-zf-ink">Week 1: Shadow.</strong> Work inside credit, appraisal and recovery at one or two branches plus head office; agree a named DBE counterpart in each team.</li>
            <li><strong className="text-zf-ink">Week 2: Map.</strong> Map screening → due diligence → appraisal → committee → disbursement → monitoring → rehabilitation; log where files wait.</li>
            <li><strong className="text-zf-ink">Week 3: Baselines and rules.</strong> Agree baselines for decision times, appraisal ages and watchlist practice; confirm live rates (not stale published bands); agree the data ask.</li>
            <li><strong className="text-zf-ink">Week 4: Freeze the scope.</strong> Pilot scope in writing: branch / product line, metric definitions, go / no-go thresholds for week 12.</li>
          </ol>
          <p>
            The pilot runs on <strong className="text-zf-ink">one branch or one product line</strong>. Lease is the natural slice: high volume, clear milestones, and the machinery itself as security.
          </p>
        </Panel>

        <Panel title="The 12-week pilot, week by week">
          <p>
            Three phases, back-test (weeks 1–4), live shadow (weeks 5–8), live assist (weeks 9–12), with a checkpoint at the end of each phase.
          </p>
          <div className="zf-table-wrap !mt-2 overflow-hidden rounded-zf-lg border border-zf-border">
            <table className="zf-table min-w-[640px]">
              <thead>
                <tr>
                  <th>Week</th>
                  <th>What DBE staff do</th>
                  <th>What Zulu does</th>
                </tr>
              </thead>
              <tbody>
                {WEEKS.map(([w, dbe, zulu]) => (
                  <tr key={w}>
                    <td className="whitespace-nowrap font-semibold text-zf-ink">{w}</td>
                    <td>{dbe}</td>
                    <td>{zulu}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Go / no-go at week 12, decided in advance">
          <p>
            Thresholds are proposed here and agreed with DBE at immersion; the numbers below are a starting proposal, not a commitment.
          </p>
          <ul className="list-disc space-y-3 pl-5">
            <li>
              <strong className="text-zf-ink">GO if:</strong> median days from complete application to committee-ready decision falls against the immersion baseline; at least 70% of eventual first missed payments in the back-test were flagged at least 30 days earlier, with a false-positive rate DBE accepts in writing; at least 80% of decisions in Phase C use comparables no more than 6 months old; 100% of at-risk loans in the pilot slice have a named next action, owner and date; and officers report the tool saves time rather than adding steps.
            </li>
            <li>
              <strong className="text-zf-ink">NO-GO (or extend by 4 weeks, by agreement) if:</strong> the back-test shows no usable lead time; officers override the scores in most cases for reasons the data supports; or data extraction cannot be completed inside Phase A.
            </li>
          </ul>
          <p>A no-go is a finding, not a failure: the report says what was learned and what would have to change.</p>
          <h3 className="!mt-6 font-semibold text-zf-ink">Measured against the immersion baseline</h3>
          <ul className="list-disc space-y-2 pl-5">
            <li>Median days from complete application to committee-ready decision.</li>
            <li>% of decisions using comparables no more than 6 months old.</li>
            <li>% of eventual first missed payments flagged at least 30 days earlier.</li>
            <li>% of the active book scored weekly; % of at-risk loans with a named next action, owner and date.</li>
            <li>Officer minutes per application spent chasing documents and looking up status; % of applications complete at first submission.</li>
          </ul>
        </Panel>

        <div className="grid gap-6 lg:grid-cols-2">
          <Panel title="What DBE gets">
            <ul className="list-disc space-y-2 pl-5">
              <li>Less waiting for a lending decision, with the full file on one screen.</li>
              <li>Appraisals on current evidence, with stale comparables flagged.</li>
              <li>Trouble seen before a missed payment, flagged while there is still time to act.</li>
              <li>Staged disbursement tied to verified project milestones.</li>
              <li>A complete audit trail: every decision, payment change and note, dated and named.</li>
            </ul>
          </Panel>
          <Panel title="What we would need from DBE">
            <ul className="list-disc space-y-2 pl-5">
              <li>Access to the pilot branch / sector teams for the 4-week immersion.</li>
              <li>A named DBE counterpart in credit, appraisal and recovery.</li>
              <li>Agreement on the pilot measures and the go / no-go decision point at week 12.</li>
              <li>A portfolio slice for the 12-week pilot (one branch or one product line).</li>
            </ul>
            <h3 className="!mt-5 font-semibold text-zf-ink">Data ask</h3>
            <ul className="list-disc space-y-2 pl-5">
              <li>Anonymised application, decision, appraisal and repayment history (12–24 months).</li>
              <li>Current product, rate, equity and collateral rules.</li>
              <li>Branch list and volumes.</li>
              <li>No customer PII in the first pass. DBE data stays with DBE, on-premise or sandbox. Nothing in the MVP touches real data.</li>
            </ul>
          </Panel>
        </div>

        <Panel title="What could slow us down, said up front">
          <ul className="list-disc space-y-2 pl-5">
            <li><strong className="text-zf-ink">Paper / manual records:</strong> data quality and extraction time are the biggest schedule risk.</li>
            <li><strong className="text-zf-ink">Branch variation:</strong> the pilot branch may not represent the network.</li>
            <li><strong className="text-zf-ink">Rules move:</strong> rates were raised in Jan 2025 and deregulated in Jan 2026 (Directive NBE/INT/13/2026), confirm live rates at immersion. MVP rates are illustrative only.</li>
            <li><strong className="text-zf-ink">Scope creep into core banking:</strong> a single Dec 2026 report (unconfirmed) mentions a core upgrade and online project monitoring; we integrate with that shift, we do not propose replacing it.</li>
          </ul>
        </Panel>

        <Panel title="After the pilot, commercialisation (3 months)">
          <ol className="list-decimal space-y-2 pl-5">
            <li><strong className="text-zf-ink">Month 1: Agree the rollout:</strong> branches and sectors, commercial model, hosting route (on-premise or sandbox, DBE data stays with DBE).</li>
            <li><strong className="text-zf-ink">Month 2: Train and migrate:</strong> train rollout branches; move pilot configuration onto live DBE rules.</li>
            <li><strong className="text-zf-ink">Month 3: Go live branch by branch</strong> with Zulu support on site, and prepare the Kama Demo Day presentation (reported for September 2027).</li>
          </ol>
          <p>
            If week 12 is a no-go, the same three months report findings, fix what the pilot showed was wrong, and agree whether a second, narrower pilot is worthwhile. Selection for Kama guarantees neither funding, nor a purchase contract, nor adoption.
          </p>
        </Panel>

        <section className="rounded-2xl border border-zf-action/25 bg-zf-action-soft/60 p-6 sm:p-8">
          <h2 className="font-display text-xl font-semibold tracking-tight text-zf-ink sm:text-2xl">Institutional model (proposal)</h2>
          <p className="mt-4 text-sm leading-relaxed text-zf-action-soft-ink sm:text-base">
            The pilot itself is delivered at no licence cost to DBE. Zulu Tech funds the immersion and the 12-week pilot. After a successful pilot, the commercial model is one of the following, to be agreed with DBE:
          </p>
          <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zf-action-soft-ink sm:text-base">
            <li><strong className="text-zf-ink">Annual licence</strong>, a fixed yearly fee for the platform, support and training.</li>
            <li><strong className="text-zf-ink">Per-loan fee</strong>, a small fee per loan booked through the platform.</li>
            <li><strong className="text-zf-ink">Blended</strong>, a lower annual licence plus a per-loan fee above an agreed volume.</li>
          </ul>
          <p className="mt-4 text-sm leading-relaxed text-zf-muted">
            Figures are deliberately not listed here: they depend on pilot scope, branches and volumes. This is a proposal, not a consumer price list. EIH equity investment is a separate conversation.
          </p>
        </section>

        <p className="text-center text-sm text-zf-faint">
          Prefer the product over the proposal?{" "}
          <Link href="/login" className="font-semibold text-zf-action hover:underline">
            Open Zulu Fund →
          </Link>
        </p>
      </div>

      <MktCta
        title="Talk about the pilot"
        text="Book a walkthrough, or open the product and see decide, appraise and watch."
        primaryHref="/contact"
        primaryLabel="Contact Zulu Tech"
        secondaryHref="/login"
        secondaryLabel="Open Zulu Fund →"
      />
    </MktShell>
  );
}
