import Link from "next/link";
import { Button } from "@/components/ui/button";

const WEEKS: [string, string, string][] = [
  ["Week 1 — Load history", "Provide the anonymised 12–24 month repayment history and confirm what counts as a “first missed payment” in DBE's books.", "Run the early-warning rules over that history; score every loan weekly as the system would have."],
  ["Week 2 — Tune the flags", "Review the first flags with Zulu: which would officers have acted on, which are noise?", "Measure lead time (days between first flag and first missed payment) and the false-positive rate; tune the rules once, in writing."],
  ["Week 3 — Agree the definitions", "Confirm flag definitions, watchlist thresholds and what “at-risk” means for the pilot slice.", "Freeze the rule set for the rest of the pilot; no silent re-tuning after this week."],
  ["Week 4 — Back-test checkpoint", "Sign off the back-test report with Zulu.", "Deliver the report: months covered, lead time, false positives. Success looks like: at least 12 months back-tested, lead time and false positives measured, flag definitions agreed."],
  ["Week 5 — Shadow goes live", "Work normally; see Zulu Fund scores alongside the existing process.", "Scores visible, no decisions made by the system. Log every officer disagreement."],
  ["Week 6 — First disagreement review", "Officers bring every case where they disagreed with a score or a flag.", "Weekly 1-hour review; written log of what changed as a result."],
  ["Week 7 — Fix or defer", "Confirm which disagreement causes are real gaps and which are judgement calls.", "Fix the top causes, or explicitly defer them with a reason."],
  ["Week 8 — Shadow checkpoint", "Sign off the shadow report with Zulu.", "Deliver the report: officer–system agreement rate and the top three causes of disagreement. Success looks like: officers using the scores daily without extra process steps, disagreements falling week on week."],
  ["Week 9 — Live assist begins", "Run new applications through the sizer, document checklist and appraisal-freshness check.", "Daily support in the pilot branch; same-day fixes for blocking issues. The loan committee keeps full authority."],
  ["Week 10 — First live files", "Officers decide with the full file on one screen; every decision carries a written note.", "Track median days to committee-ready decision against the immersion baseline."],
  ["Week 11 — Watchlist discipline", "Every at-risk loan in the pilot slice gets a named next action, owner and date.", "Weekly metric review with the DBE counterpart; chase any at-risk loan missing an owner."],
  ["Week 12 — Go / no-go review", "Decide with Zulu against the thresholds agreed at immersion.", "Deliver the pilot report. Success looks like: faster committee-ready decisions on live files, fresher appraisal evidence, and every at-risk loan carrying a named next action, owner and date."],
];

export default function PilotPage() {
  return (
    <div className="space-y-8">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-zf-ink sm:text-5xl">
          Piloting Zulu Fund with the Development Bank of Ethiopia
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zf-muted sm:text-lg">
          Zulu Tech PLC is applying to Kama Ethiopia Cohort 1, Track 1A —
          Respond to a Challenge — for the Development Bank of Ethiopia.
          Applications close 7 January 2027. There is no consumer pricing
          here — DBE is an institution, not a retail customer. What follows
          is a proposed pilot: the problems in Kama order, what happens week
          by week, what DBE gets, and what we would need from DBE to run it.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-zf-faint">
          This is a proposal for discussion with DBE and Kama. Nothing here
          is a DBE endorsement, and no DBE staff, quote or logo appears on
          this site. All people, projects and amounts in the MVP are fictional.
        </p>
      </header>

      <section className="zf-card">
        <h2 className="text-xl font-semibold tracking-tight">The three problems, in Kama order</h2>
        <ol className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">
          <li><strong className="text-slate-900">Challenge 02 — Less waiting for a lending decision.</strong> “How can we cut the waiting in a lending decision without weakening the appraisal?” A well-prepared file can take months to reach a committee-ready decision, with documents, appraisal evidence and product rules scattered across desks — and there is no published current turnaround time, so the real baseline is measured at immersion, not assumed here. Zulu Fund puts the whole file on one screen, with the sizer, the document checklist and the product rules checked live.</li>
          <li><strong className="text-slate-900">Challenge 03 — Appraisals on current evidence.</strong> “How can every appraisal use today&apos;s data, and a machine value we can defend?” Valuations go stale: comparables months old, no flag, no gate. Zulu Fund values from comparable evidence, flags anything older than 6 months, and blocks a decision until the linked appraisal is Done.</li>
          <li><strong className="text-slate-900">Challenge 01 — Trouble seen before a missed payment.</strong> “How can we see a loan heading for trouble while there is still time to help the borrower?” DBE cut non-performing loans from 57.6% in 2020 to 7.8% by June 2024. One Dec 2026 report puts the ratio at 13.4% — that figure is single-source and unconfirmed, so it is not claimed here as a fact. Zulu Fund scores the book weekly and flags at-risk loans with a named next action, owner and date — while there is still time to act.</li>
        </ol>
        <p className="mt-4 text-sm leading-relaxed text-slate-500">
          One platform, in that dependency order: less waiting for a lending
          decision, appraisals on current evidence, and trouble seen before a
          missed payment. The MVP shows all three working
          together on one portfolio.
        </p>
      </section>

      <section className="zf-card">
        <h2 className="text-xl font-semibold tracking-tight">Immersion — 4 weeks, before the pilot starts</h2>
        <ol className="mt-4 space-y-4 text-sm leading-relaxed text-slate-600">
          <li><strong className="text-slate-900">Week 1 — Shadow.</strong> Zulu works inside DBE&apos;s credit, appraisal and recovery teams at one or two branches plus head office: shadow officers and appraisers, sit in on live files, and agree a named DBE counterpart in each team.</li>
          <li><strong className="text-slate-900">Week 2 — Map.</strong> Map the real process end to end (screening → due diligence → appraisal → committee → disbursement → monitoring → rehabilitation) and log where files actually wait.</li>
          <li><strong className="text-slate-900">Week 3 — Baselines and rules.</strong> Agree baselines for decision times, appraisal ages and watchlist practice; confirm the live rates, equity and collateral rules — nothing quoted from published rate bands, which are stale since lending rates were deregulated in Jan 2026; agree the data ask and access route.</li>
          <li><strong className="text-slate-900">Week 4 — Freeze the scope.</strong> Pilot scope agreed in writing with DBE: branch / product line, metric definitions, and the go / no-go thresholds for week 12. Output: a workflow map, agreed baselines, and a signed-off pilot scope. Build on synthetic data first, anonymised data second.</li>
        </ol>
        <p className="mt-4 text-sm leading-relaxed text-slate-600">
          The pilot runs on <strong className="text-slate-900">one branch or one product line</strong>.
          Lease is the natural slice: high volume, clear milestones, and the
          machinery itself as security.
        </p>
      </section>

      <section className="zf-card">
        <h2 className="text-xl font-semibold tracking-tight">The 12-week pilot, week by week</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Three phases — back-test (weeks 1–4), live shadow (weeks 5–8),
          live assist (weeks 9–12) — with a checkpoint at the end of each phase.
        </p>
        <div className="zf-table-wrap mt-5">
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
                  <td className="font-semibold whitespace-nowrap text-slate-900">{w}</td>
                  <td>{dbe}</td>
                  <td>{zulu}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="zf-card">
        <h2 className="text-xl font-semibold tracking-tight">Go / no-go at week 12 — decided in advance, not on the day</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          Thresholds are proposed here and agreed with DBE at immersion;
          the numbers below are a starting proposal, not a commitment.
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          <li><strong className="text-slate-900">GO if:</strong> median days from complete application to committee-ready decision falls against the immersion baseline; at least 70% of eventual first missed payments in the back-test were flagged at least 30 days earlier, with a false-positive rate DBE accepts in writing; at least 80% of decisions in Phase C use comparables no more than 6 months old; 100% of at-risk loans in the pilot slice have a named next action, owner and date; and officers report the tool saves time rather than adding steps.</li>
          <li><strong className="text-slate-900">NO-GO (or extend by 4 weeks, by agreement) if:</strong> the back-test shows no usable lead time; officers override the scores in most cases for reasons the data supports; or data extraction cannot be completed inside Phase A.</li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          A no-go is a finding, not a failure: the report says what was
          learned and what would have to change.
        </p>
        <h3 className="mt-5 font-semibold">Measured against the immersion baseline</h3>
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          <li>Median days from complete application to committee-ready decision.</li>
          <li>% of decisions using comparables no more than 6 months old.</li>
          <li>% of eventual first missed payments flagged at least 30 days earlier.</li>
          <li>% of the active book scored weekly; % of at-risk loans with a named next action, owner and date.</li>
          <li>Officer minutes per application spent chasing documents and looking up status; % of applications complete at first submission.</li>
        </ul>
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="zf-card">
          <h2 className="text-xl font-semibold tracking-tight">What DBE gets</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>Less waiting for a lending decision, with the full file on one screen.</li>
            <li>Appraisals on current evidence, with stale comparables flagged.</li>
            <li>Trouble seen before a missed payment — flagged while there is still time to act, before it becomes a non-performing loan.</li>
            <li>Staged disbursement tied to verified project milestones.</li>
            <li>A complete audit trail: every decision, payment change and note, dated and named.</li>
          </ul>
        </div>
        <div className="zf-card">
          <h2 className="text-xl font-semibold tracking-tight">What we would need from DBE</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>Access to the pilot branch / sector teams for the 4-week immersion.</li>
            <li>A named DBE counterpart in credit, appraisal and recovery.</li>
            <li>Agreement on the pilot measures and the go / no-go decision point at week 12.</li>
            <li>A portfolio slice for the 12-week pilot (one branch or one product line).</li>
          </ul>
          <h3 className="mt-5 font-semibold">Data ask</h3>
          <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
            <li>Anonymised application, decision, appraisal and repayment history (12–24 months).</li>
            <li>Current product, rate, equity and collateral rules.</li>
            <li>Branch list and volumes.</li>
            <li>No customer PII in the first pass. DBE data stays with DBE — on-premise or sandbox deployment. Nothing in the MVP touches real data.</li>
          </ul>
        </div>
      </section>

      <section className="zf-card">
        <h2 className="text-xl font-semibold tracking-tight">What could slow us down — said up front</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          <li><strong>Paper / manual records:</strong> data quality and extraction time are the biggest schedule risk.</li>
          <li><strong>Branch variation:</strong> the pilot branch may not represent the network.</li>
          <li><strong>Rules move:</strong> rates were raised in Jan 2025 and deregulated in Jan 2026 (Directive NBE/INT/13/2026) — so we confirm live rates at immersion and design for change. MVP rates are illustrative only and are never quoted as DBE rates.</li>
          <li><strong>Scope creep into core banking:</strong> DBE is reported — in a single Dec 2026 report, unconfirmed — to be upgrading its core system and introducing online project monitoring; we integrate with that shift, we do not propose replacing it.</li>
        </ul>
      </section>

      <section className="zf-card">
        <h2 className="text-xl font-semibold tracking-tight">After the pilot — commercialisation (3 months)</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-slate-600">
          <li><strong className="text-slate-900">Month 1 — Agree the rollout:</strong> which branches and sectors, in what order; the commercial model below; and the data-migration and hosting route (on-premise or sandbox — DBE data stays with DBE).</li>
          <li><strong className="text-slate-900">Month 2 — Train and migrate:</strong> train the rollout branches&apos; officers, appraisers and recovery staff, and move the pilot configuration (product rules, rate tables, flag thresholds) onto live DBE rules.</li>
          <li><strong className="text-slate-900">Month 3 — Go live branch by branch</strong> with Zulu support on site, and prepare the Kama Demo Day presentation (reported for September 2027).</li>
        </ol>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          If the week-12 review is a no-go, the same three months are used
          to report findings to DBE and Kama, fix what the pilot showed was
          wrong, and agree whether a second, narrower pilot is worthwhile.
          Selection for Kama guarantees neither funding, nor a purchase
          contract, nor adoption.
        </p>
      </section>

      <section className="rounded-2xl border border-teal-200 bg-teal-50 p-6 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
        <h2 className="text-xl font-semibold tracking-tight">Institutional model (proposal)</h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-700">
          The pilot itself is delivered at no licence cost to DBE — Zulu Tech funds
          the immersion and the 12-week pilot. After a successful pilot, the
          commercial model is one of the following, to be agreed with DBE:
        </p>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
          <li><strong>Annual licence</strong> — a fixed yearly fee for the platform, support and training.</li>
          <li><strong>Per-loan fee</strong> — a small fee per loan booked through the platform.</li>
          <li><strong>Blended</strong> — a lower annual licence plus a per-loan fee above an agreed volume.</li>
        </ul>
        <p className="mt-3 text-sm leading-relaxed text-slate-500">
          Figures are deliberately not listed here: they depend on pilot scope,
          branches and volumes, and are agreed with DBE after the pilot.
          This is a proposal, not a consumer price list. EIH equity investment
          is a separate conversation, not the pilot&apos;s funding.
        </p>
      </section>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/contact">Talk to us about the pilot</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/dashboard">See the MVP →</Link>
        </Button>
      </div>
    </div>
  );
}
