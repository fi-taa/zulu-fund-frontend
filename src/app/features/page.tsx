import Link from "next/link";
import { Button } from "@/components/ui/button";

const GROUPS = [
  ["Decide on one screen", [
    ["One-screen file", "Documents, sizer, appraisal and product rules together — no chasing paper across desks."],
    ["Product rules, checked live", "Max LTV, max term, minimum income, affordability and appraisal status, pass/fail on the application."],
    ["Written decisions", "Every Approve / Request more info / Decline carries a note, a date and a name."],
  ]],
  ["Appraise on current evidence", [
    ["Comparable sales", "Valuations built from comparable project sites and plants, with distance and date shown."],
    ["Stale flags", "Any comparable older than 6 months is flagged stale."],
    ["Decision gate", "A decision is blocked until the linked appraisal is Done."],
  ]],
  ["Act before a missed payment", [
    ["Watchlist", "Green / Amber / Red, re-derived from missed payments: 1 missed → Amber, 2+ → Red."],
    ["Risk scores", "A score per loan with the reasons behind it, from the Zulu Fund server."],
    ["Follow-ups with owners", "Every at-risk loan has a follow-up note and a named next action."],
  ]],
  ["Built for development lending", [
    ["Loan types", "Project / investment loans, working capital, SME loans, lease financing and idea financing — with configurable rates, terms and grace."],
    ["Grace periods", "Interest-only while a project is built, then amortising over the remaining term."],
    ["Staged disbursement", "Loans disburse against project milestones, with the current stage shown on every loan."],
    ["Sectors", "Commercial agriculture, agro-processing, manufacturing, mining, SMEs."],
  ]],
] as const;

export default function FeaturesPage() {
  return (
    <div className="space-y-14">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-zf-ink sm:text-5xl">Features</h1>
        <p className="mt-4 text-base leading-relaxed text-zf-muted sm:text-lg">
          Everything in Zulu Fund, grouped by what the product does: decide, appraise, and watch the book.
        </p>
      </header>

      {GROUPS.map(([group, items]) => (
        <section key={group}>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-zf-ink sm:text-3xl">{group}</h2>
          <div className="mt-6 divide-y divide-zf-border border-y border-zf-border">
            {items.map(([t, d]) => (
              <article key={t} className="grid gap-2 py-5 sm:grid-cols-[14rem_1fr] sm:gap-8">
                <h3 className="font-semibold text-zf-ink">{t}</h3>
                <p className="text-sm leading-relaxed text-zf-muted sm:text-base">{d}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/login">Open Zulu Fund →</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/how-it-works">How it works →</Link>
        </Button>
      </div>
    </div>
  );
}
