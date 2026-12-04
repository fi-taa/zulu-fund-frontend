import Link from "next/link";
import { Button } from "@/components/ui/button";

const STEPS = [
  ["1 · Application", "A promoter submits a project file: feasibility study, business plan, financial projections, registration, tax clearance and collateral. Zulu Fund records it as an application with a sector, a project name and milestones."],
  ["2 · Preliminary review", "Credit analysts check the file against product policy and priorities, and verify the information. Missing documents are chased from the checklist."],
  ["3 · Appraisal & due diligence", "Site visits, independent checks of the financial model, promoter background, and environmental & social assessment. The project is valued from comparable evidence; stale comparables are flagged."],
  ["4 · Decision", "Sizer, product rules, appraisal and documents on one screen. Approve, ask for more info, or decline — always with a written note. A decision is blocked until the appraisal is Done."],
  ["5 · Disbursement in stages", "On approval, the loan is booked and disbursed in stages against verified milestones — not all at once."],
  ["6 · Supervision & early warning", "Payments, income signals and collateral cover are watched continuously. Alerts carry a named next action while there is still time to act."],
] as const;

export default function HowItWorksPage() {
  return (
    <div className="space-y-10">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-zf-ink sm:text-5xl">How it works</h1>
        <p className="mt-4 text-base leading-relaxed text-zf-muted sm:text-lg">
          Application → appraisal → decision → staged disbursement → supervision. Each step is visible, checkable and on the same file.
        </p>
      </header>

      <ol className="divide-y divide-zf-border border-y border-zf-border">
        {STEPS.map(([t, d]) => (
          <li key={t} className="grid gap-2 py-6 sm:grid-cols-[16rem_1fr] sm:gap-8">
            <h2 className="font-display text-lg font-semibold text-zf-ink">{t}</h2>
            <p className="text-sm leading-relaxed text-zf-muted sm:text-base">{d}</p>
          </li>
        ))}
      </ol>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/login">Open Zulu Fund →</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/features">Features →</Link>
        </Button>
      </div>
    </div>
  );
}
