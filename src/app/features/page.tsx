import Link from "next/link";
import { MktCta, MktHero, MktShell } from "@/components/marketing/MktFrame";

const GROUPS = [
  [
    "Decide",
    "One screen for the whole file",
    [
      ["One-screen file", "Documents, sizer, appraisal and product rules together — no chasing paper across desks."],
      ["Product rules, live", "Max LTV, max term, minimum income, affordability and appraisal status — pass/fail on the application."],
      ["Written decisions", "Every Approve / Request more info / Decline carries a note, a date and a name."],
    ],
  ],
  [
    "Appraise",
    "Evidence that shows its age",
    [
      ["Comparable sales", "Valuations from comparable project sites and plants, with distance and date shown."],
      ["Stale flags", "Any comparable older than 6 months is flagged stale."],
      ["Decision gate", "A decision is blocked until the linked appraisal is Done."],
    ],
  ],
  [
    "Watch",
    "Act before a missed payment",
    [
      ["Watchlist", "Green / Amber / Red, re-derived from missed payments: 1 missed → Amber, 2+ → Red."],
      ["Risk scores", "A score per loan with the reasons behind it, from the Zulu Fund server."],
      ["Named next actions", "Every at-risk loan carries a follow-up note and a named next action."],
    ],
  ],
  [
    "Development lending",
    "Built for project finance — not retail mortgages",
    [
      ["Loan types", "Project / investment, working capital, SME, lease and idea financing — configurable rates, terms and grace."],
      ["Grace periods", "Interest-only while a project is built, then amortising over the remaining term."],
      ["Staged disbursement", "Disburse against verified milestones — not all at once."],
      ["Sectors", "Commercial agriculture, agro-processing, manufacturing, mining, SMEs."],
    ],
  ],
] as const;

export default function FeaturesPage() {
  return (
    <MktShell>
      <MktHero
        title="Features"
        lede="Everything in Zulu Fund, grouped by what the product does: decide, appraise, and watch the book."
      />

      <div className="mx-auto max-w-6xl space-y-16 px-4 py-14 sm:px-6 sm:py-20">
        {GROUPS.map(([group, blurb, items]) => (
          <section key={group}>
            <div className="max-w-2xl">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-zf-action">{group}</p>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-zf-ink sm:text-3xl">{blurb}</h2>
            </div>
            <div className="mt-8 divide-y divide-zf-border border-y border-zf-border bg-white/70">
              {items.map(([t, d]) => (
                <article key={t} className="grid gap-2 px-1 py-5 sm:grid-cols-[14rem_1fr] sm:gap-10 sm:px-2">
                  <h3 className="font-semibold text-zf-ink">{t}</h3>
                  <p className="text-sm leading-relaxed text-zf-muted sm:text-base">{d}</p>
                </article>
              ))}
            </div>
          </section>
        ))}

        <p className="text-sm text-zf-faint">
          Prefer the narrative flow?{" "}
          <Link href="/how-it-works" className="font-semibold text-zf-action hover:underline">
            How it works →
          </Link>
        </p>
      </div>

      <MktCta secondaryHref="/how-it-works" secondaryLabel="How it works →" />
    </MktShell>
  );
}
