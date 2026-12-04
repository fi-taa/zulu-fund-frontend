import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AboutPage() {
  return (
    <div className="space-y-10">
      <header className="max-w-3xl">
        <h1 className="font-display text-4xl font-semibold tracking-tight text-zf-ink sm:text-5xl">About Zulu Fund</h1>
        <p className="mt-4 text-base leading-relaxed text-zf-muted sm:text-lg">
          Zulu Fund is a lending-operations product from <strong className="font-semibold text-zf-ink">Zulu Tech PLC</strong>, built for development finance workflows — project appraisal, staged disbursement and early warning on the loan book.
        </p>
      </header>

      <section className="max-w-3xl space-y-4">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-zf-ink">What the product is for</h2>
        <p className="text-sm leading-relaxed text-zf-muted sm:text-base">
          Development lending is project-based and high-stakes: officers appraise feasibility, check environmental and social impact, disburse against milestones, and supervise through implementation. Zulu Fund puts that cycle on one working platform — not a retail mortgage tool.
        </p>
      </section>

      <section className="max-w-3xl">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-zf-ink">What we believe</h2>
        <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-relaxed text-zf-muted sm:text-base">
          <li>A lending decision should be traceable: documents, appraisal evidence, product rules and the written reason, in one place.</li>
          <li>A valuation should show its age: evidence older than 6 months is flagged, not hidden.</li>
          <li>Trouble should surface early: a missed payment is a signal to act, not a line in a year-end report.</li>
          <li>Development finance should follow verified progress: disbursement against milestones.</li>
        </ul>
      </section>

      <p className="max-w-3xl text-sm leading-relaxed text-zf-faint">
        MVP seed data is fictional — people, projects and amounts in the product are samples for demonstration.
      </p>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/login">Open Zulu Fund →</Link>
        </Button>
        <Button asChild variant="secondary">
          <Link href="/contact">Contact us →</Link>
        </Button>
      </div>
    </div>
  );
}
