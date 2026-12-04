import { MktCta, MktHero, MktShell } from "@/components/marketing/MktFrame";

const BELIEFS = [
  "A lending decision should be traceable: documents, appraisal evidence, product rules and the written reason, in one place.",
  "A valuation should show its age: evidence older than 6 months is flagged, not hidden.",
  "Trouble should surface early: a missed payment is a signal to act, not a line in a year-end report.",
  "Development finance should follow verified progress: disbursement against milestones.",
] as const;

export default function AboutPage() {
  return (
    <MktShell>
      <MktHero
        title="About Zulu Fund"
        lede="A lending-operations product from Zulu Tech PLC — built for development finance workflows: project appraisal, staged disbursement, and early warning on the loan book."
        note="MVP seed data is fictional. Nothing here is a live bank claim or a DBE endorsement."
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-16">
          <section>
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zf-ink sm:text-3xl">
              What the product is for
            </h2>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-zf-muted">
              Development lending is project-based and high-stakes: officers appraise feasibility, check environmental and social impact, disburse against milestones, and supervise through implementation. Zulu Fund puts that cycle on one working platform — not a retail mortgage tool.
            </p>
            <p className="mt-4 max-w-prose text-base leading-relaxed text-zf-muted">
              Built by <strong className="font-semibold text-zf-ink">Zulu Tech PLC</strong> in Addis Ababa for credit officers and lending-committee staff running project finance, working capital and SME lease.
            </p>
          </section>

          <section className="rounded-[1.5rem] border border-zf-border bg-white p-7 shadow-[0_10px_30px_rgba(16,36,31,0.05)] sm:p-8">
            <h2 className="font-display text-xl font-semibold tracking-tight text-zf-ink">What we believe</h2>
            <ul className="mt-5 space-y-4">
              {BELIEFS.map((b) => (
                <li key={b} className="flex gap-3 text-sm leading-relaxed text-zf-muted">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-zf-action" aria-hidden />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      <MktCta secondaryHref="/contact" secondaryLabel="Contact us →" />
    </MktShell>
  );
}
