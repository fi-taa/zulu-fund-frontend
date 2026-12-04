import { MktCta, MktHero, MktShell } from "@/components/marketing/MktFrame";

const STEPS = [
  ["01", "Application", "A promoter submits a project file: feasibility, projections, registration, tax clearance and collateral. Zulu Fund records sector, project name and milestones."],
  ["02", "Preliminary review", "Credit analysts check the file against product policy. Missing documents are chased from the checklist."],
  ["03", "Appraisal & due diligence", "Site visits, financial model checks, promoter background, and ESIA. Valued from comparable evidence — stale comps flagged."],
  ["04", "Decision", "Sizer, rules, appraisal and documents on one screen. Approve, ask for more info, or decline — with a written note. Blocked until appraisal is Done."],
  ["05", "Staged disbursement", "On approval the loan is booked and disbursed against verified milestones — not all at once."],
  ["06", "Supervision & early warning", "Payments and cover signals are watched continuously. Alerts carry a named next action while there is still time to act."],
] as const;

export default function HowItWorksPage() {
  return (
    <MktShell>
      <MktHero
        title="How it works"
        lede="Application → appraisal → decision → staged disbursement → supervision. Each step is visible, checkable, and on the same file."
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <ol className="space-y-0">
          {STEPS.map(([n, t, d]) => (
            <li
              key={t}
              className="grid gap-4 border-b border-zf-border py-8 first:pt-0 last:border-b-0 sm:grid-cols-[5rem_12rem_1fr] sm:gap-8 sm:py-10"
            >
              <span className="font-display text-3xl font-semibold tabular-nums text-zf-action/35">{n}</span>
              <h2 className="font-display text-xl font-semibold text-zf-ink sm:text-lg">{t}</h2>
              <p className="max-w-prose text-sm leading-relaxed text-zf-muted sm:text-base">{d}</p>
            </li>
          ))}
        </ol>
      </div>

      <MktCta secondaryHref="/features" secondaryLabel="Features →" />
    </MktShell>
  );
}
