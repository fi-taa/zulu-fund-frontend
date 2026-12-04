import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const PILLARS = [
  {
    title: "Decide",
    text: "Documents, sizer, appraisal and product rules on one screen — a written decision without chasing paper.",
    icon: "file" as const,
  },
  {
    title: "Appraise",
    text: "Comparable sales with age shown. Anything older than six months is flagged before it reaches committee.",
    icon: "home" as const,
  },
  {
    title: "Watch",
    text: "Missed payments and cover signals raise Amber/Red with a named next action while there is still time.",
    icon: "pulse" as const,
  },
] as const;

const PRECISION = [
  {
    tone: "dark" as const,
    title: "See the book before a miss",
    text: "Watchlist colour re-derived from missed payments — with an owner and a next action on every at-risk loan.",
    widget: "bars" as const,
  },
  {
    tone: "light" as const,
    title: "Gate the decision on evidence",
    text: "Approvals stay blocked until the linked appraisal is Done and comparables are current.",
    widget: "gate" as const,
  },
  {
    tone: "light" as const,
    title: "Keep the whole file together",
    text: "Sizer, rules, documents and notes travel with the application — one continuous record.",
    widget: "file" as const,
  },
] as const;

function PillarIcon({ kind }: { kind: "file" | "home" | "pulse" }) {
  const common = { viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.75, "aria-hidden": true as const };
  if (kind === "file") {
    return (
      <svg {...common} className="h-5 w-5">
        <path d="M7 3.5h7.5L19 8v12.5H7z" strokeLinejoin="round" />
        <path d="M14.5 3.5V8H19" strokeLinejoin="round" />
        <path d="M9.5 12h5M9.5 15.5h5" strokeLinecap="round" />
      </svg>
    );
  }
  if (kind === "home") {
    return (
      <svg {...common} className="h-5 w-5">
        <path d="M4 11.5 12 5l8 6.5V20H4z" strokeLinejoin="round" />
        <path d="M10 20v-5h4v5" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg {...common} className="h-5 w-5">
      <path d="M3 12h3.5l2-5 3.5 10 2.5-5H21" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function BarsWidget() {
  return (
    <div className="mt-8 flex items-end gap-2" aria-hidden="true">
      {[40, 64, 48, 88, 56, 72, 96].map((h, i) => (
        <span
          key={i}
          className="w-3 rounded-sm bg-[#9fd9c8]"
          style={{ height: `${h * 0.55}px` }}
        />
      ))}
      <span className="ml-auto text-xs font-semibold text-[#9fd9c8]">Watch · Amber / Red</span>
    </div>
  );
}

function GateWidget() {
  return (
    <div className="mt-8 rounded-2xl border border-zf-border bg-zf-raised p-4" aria-hidden="true">
      <div className="flex items-center justify-between text-sm">
        <span className="text-zf-muted">Appraisal</span>
        <span className="font-semibold text-zf-ok-ink">Done</span>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-zf-border">
        <div className="h-full w-[92%] rounded-full bg-zf-action" />
      </div>
      <p className="mt-2 text-xs font-semibold text-zf-action">Decision gate open</p>
    </div>
  );
}

function FileWidget() {
  return (
    <div className="relative mt-8" aria-hidden="true">
      <div className="rounded-2xl border border-zf-border bg-white p-4 shadow-[0_12px_30px_rgba(16,36,31,0.08)]">
        <p className="text-xs font-semibold text-zf-faint">Application</p>
        <p className="mt-1 font-display text-lg font-semibold text-zf-ink">Abebe Flour Mill</p>
        <div className="mt-3 flex gap-3 text-xs">
          <span className="rounded-zf bg-zf-ok-soft px-2 py-1 font-semibold text-zf-ok-ink">Docs 6/6</span>
          <span className="rounded-zf bg-zf-action-soft px-2 py-1 font-semibold text-zf-action-soft-ink">Rules pass</span>
        </div>
      </div>
      <div className="absolute -bottom-3 -right-2 rounded-xl border border-zf-border bg-zf-surface px-3 py-2 text-xs shadow-[0_8px_20px_rgba(16,36,31,0.1)]">
        <p className="text-zf-faint">Next action</p>
        <p className="font-semibold text-zf-warn-ink">Committee note</p>
      </div>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="bg-[#f4f7f6]">
      <section className="relative isolate overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_20%_0%,#0f6b61_0%,#062e2a_45%,#041f1c_100%)]" />
          <div
            className="absolute inset-0 opacity-[0.12]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.22) 1px, transparent 1px)",
              backgroundSize: "4.25rem 4.25rem",
            }}
          />
        </div>

        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-28 sm:px-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10 lg:pb-20 lg:pt-32">
          <div className="max-w-xl text-white">
            <p className="font-display animate-mkt-rise text-[clamp(2.75rem,7vw,4.75rem)] font-semibold leading-[0.94] tracking-[-0.03em]">
              Zulu Fund
            </p>
            <h1 className="mt-6 animate-mkt-rise text-[clamp(1.5rem,3vw,2.15rem)] font-semibold leading-snug tracking-tight text-white [animation-delay:80ms]">
              Lending operations, decided faster — and watched closer.
            </h1>
            <p className="mt-4 max-w-[32rem] animate-mkt-rise text-base leading-relaxed text-teal-50/90 [animation-delay:140ms] sm:text-[1.05rem]">
              One working product for project finance, working capital and SME lease: complete files, evidence-gated appraisal, and early warning with named next actions.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3 animate-mkt-rise [animation-delay:220ms]">
              <Button asChild size="md" className="h-12 rounded-full bg-[#d8f2e8] px-7 text-zf-action-soft-ink hover:bg-white">
                <Link href="/login">Open Zulu Fund</Link>
              </Button>
              <Link
                href="/how-it-works"
                className="inline-flex h-12 items-center gap-2.5 rounded-full border border-white/35 bg-black/20 px-5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-black/30"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15" aria-hidden="true">
                  <span className="ml-0.5 border-y-[5px] border-l-[8px] border-y-transparent border-l-white" />
                </span>
                See how it works
              </Link>
            </div>
            <div className="mt-12 animate-mkt-fade [animation-delay:320ms]">
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-teal-100/55">In the product</p>
              <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-2 text-sm font-medium text-teal-50/75">
                <li>One-screen files</li>
                <li>Appraisal gate</li>
                <li>Loan sizer</li>
                <li>Early warning</li>
              </ul>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md animate-mkt-rise lg:max-w-none [animation-delay:160ms]">
            <div className="relative overflow-hidden rounded-[1.75rem] border border-white/15 bg-[#0a3d38] shadow-[0_30px_80px_rgba(0,0,0,0.35)]">
              <div className="relative aspect-[4/5] sm:aspect-[5/6]">
                <Image
                  src="/marketing/zulu-hero-plant.jpg"
                  alt=""
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 28rem"
                  className="object-cover object-center opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#062e2a]/90 via-[#062e2a]/25 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                  <div className="rounded-2xl border border-white/20 bg-white/95 p-4 backdrop-blur-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg font-semibold text-zf-ink">Abebe Flour Mill</p>
                        <p className="mt-0.5 text-xs text-zf-muted">ZT-1001 · Agro-processing</p>
                      </div>
                      <span className="shrink-0 rounded-full bg-zf-action-soft px-2.5 py-1 text-[11px] font-semibold text-zf-action-soft-ink">
                        Ready
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                      <div className="rounded-xl bg-zf-raised py-2">
                        <p className="text-zf-faint">Docs</p>
                        <p className="font-display text-sm font-semibold text-zf-ink">6/6</p>
                      </div>
                      <div className="rounded-xl bg-zf-raised py-2">
                        <p className="text-zf-faint">Appraisal</p>
                        <p className="font-display text-sm font-semibold text-zf-ink">Fresh</p>
                      </div>
                      <div className="rounded-xl bg-zf-raised py-2">
                        <p className="text-zf-faint">Watch</p>
                        <p className="font-display text-sm font-semibold text-zf-ok-ink">Green</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -left-2 top-8 rounded-2xl border border-zf-border bg-white px-3.5 py-2.5 shadow-[0_16px_40px_rgba(6,46,42,0.2)] sm:-left-6">
              <p className="font-display text-xl font-semibold tabular-nums text-zf-ink">Fresh</p>
              <p className="text-[11px] font-medium text-zf-muted">Comparables · 3 sales</p>
            </div>
            <div className="absolute -right-1 top-28 rounded-2xl bg-zf-action px-3.5 py-2.5 text-zf-action-ink shadow-[0_16px_40px_rgba(6,46,42,0.35)] sm:-right-4">
              <p className="text-[11px] font-medium text-teal-100/80">Watchlist</p>
              <p className="font-display text-lg font-semibold">Green</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-b border-zf-border bg-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3 md:gap-8 md:py-16">
          {PILLARS.map((p) => (
            <article key={p.title} className="text-center md:text-left">
              <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-zf-action-soft text-zf-action md:mx-0">
                <PillarIcon kind={p.icon} />
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold text-zf-ink">{p.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-zf-muted">{p.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-zf-ink sm:text-[2.6rem] sm:leading-[1.15]">
            Run development lending with exacting control
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zf-muted">
            The product keeps the file complete, the appraisal current, and the book watched — so officers act on evidence, not inbox noise.
          </p>
        </div>

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PRECISION.map((card) => (
            <article
              key={card.title}
              className={
                card.tone === "dark"
                  ? "flex flex-col rounded-[1.5rem] bg-[#0b2f2b] p-7 text-white sm:p-8"
                  : "flex flex-col rounded-[1.5rem] border border-zf-border bg-white p-7 shadow-[0_10px_30px_rgba(16,36,31,0.05)] sm:p-8"
              }
            >
              <h3 className={`font-display text-xl font-semibold tracking-tight sm:text-[1.35rem] ${card.tone === "dark" ? "text-white" : "text-zf-ink"}`}>
                {card.title}
              </h3>
              <p className={`mt-3 text-sm leading-relaxed ${card.tone === "dark" ? "text-teal-50/85" : "text-zf-muted"}`}>
                {card.text}
              </p>
              {card.widget === "bars" && <BarsWidget />}
              {card.widget === "gate" && <GateWidget />}
              {card.widget === "file" && <FileWidget />}
            </article>
          ))}
        </div>
      </section>

      <section className="px-4 pb-16 sm:px-6 sm:pb-24">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-zf-action px-6 py-14 text-zf-action-ink sm:px-12 sm:py-16">
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.14]"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)",
              backgroundSize: "3.5rem 2.25rem",
            }}
            aria-hidden="true"
          />
          <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
            <div className="max-w-xl">
              <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Open the working product
              </h2>
              <p className="mt-4 text-base leading-relaxed text-teal-50/90">
                Sign in to applications, appraisals, the loan book and early warning — on fictional seed data.
              </p>
            </div>
            <Button asChild className="h-12 rounded-full bg-[#d8f2e8] px-7 text-zf-action-soft-ink hover:bg-white">
              <Link href="/login">Open Zulu Fund →</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
