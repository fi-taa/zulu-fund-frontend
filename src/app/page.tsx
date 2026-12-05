import type { Metadata } from "next";
import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";

/*
 * Home / landing page. Same design system as About, Features and How it works:
 * forest #063729, teal #0A4D3A, mint #D1FAE5 / #10B981, off-white #F6FAF8, line #E2EBE7.
 * Header and footer come from the global <Nav>. All figures in the mock cards are fictional.
 */

export const metadata: Metadata = {
  title: "Zulu Fund | Lending operations for development finance",
  description:
    "Applications, appraisal, decisions, staged disbursement and early warning on one connected file. Lending operations software by Zulu Tech PLC, Addis Ababa.",
};

const container = "mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8";
const eyebrow = "text-xs font-bold uppercase tracking-widest text-[#0A4D3A]";
const h2 = "font-display text-3xl font-medium leading-tight tracking-tight text-slate-900 sm:text-4xl";

const darkGrid = {
  backgroundColor: "#063729",
  backgroundImage:
    "radial-gradient(circle at 78% 18%, rgba(16,185,129,0.14) 0%, rgba(10,77,58,0.22) 38%, transparent 70%), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
  backgroundSize: "100% 100%, 48px 48px, 48px 48px",
} as const;

const LIFECYCLE = [
  ["01", "Application", "A complete file, checked against a list."],
  ["02", "Review", "Policy rules pass or fail on the file."],
  ["03", "Appraisal", "Current evidence; stale comps flagged."],
  ["04", "Decision", "Approve, ask, or decline with a note."],
  ["05", "Disbursement", "Released against verified milestones."],
  ["06", "Supervision", "Early warning with a named next action."],
] as const;

function Arrow() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/* ---------- Bento widgets ---------- */

function DecideWidget() {
  return (
    <div className="rounded-xl border border-[#E2EBE7] bg-white p-4" aria-hidden="true">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <p className="text-[11px] text-slate-400">ZT-1001 · Agro-processing</p>
          <p className="text-sm font-semibold text-slate-900">Abebe Flour Mill</p>
        </div>
        <span className="rounded-full border border-emerald-200 bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#0A4D3A]">Appraisal: Done</span>
      </div>
      <dl className="grid grid-cols-3 gap-2 pt-3 text-center">
        {[
          ["Docs", "6/6"],
          ["Rules", "Pass"],
          ["DSCR", "1.48x"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg bg-[#F6FAF8] py-2">
            <dt className="text-[10px] text-slate-400">{k}</dt>
            <dd className="text-sm font-semibold tabular-nums text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 flex gap-2">
        <span className="rounded-md bg-[#063729] px-3 py-1.5 text-[11px] font-semibold text-white">Approve</span>
        <span className="rounded-md border border-slate-200 px-3 py-1.5 text-[11px] font-semibold text-slate-600">Request info</span>
      </div>
    </div>
  );
}

function AppraiseWidget() {
  return (
    <div className="space-y-2" aria-hidden="true">
      <div className="flex items-center justify-between rounded-xl border border-[#E2EBE7] bg-white p-3 text-xs">
        <div>
          <p className="font-semibold text-slate-800">Bole warehouse plot</p>
          <p className="text-slate-400">2 months old</p>
        </div>
        <span className="rounded bg-[#ECFDF5] px-2 py-0.5 text-[10px] font-semibold text-[#0A4D3A]">Current</span>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/50 p-3 text-xs">
        <div>
          <p className="font-semibold text-slate-800">Akaki industrial lot</p>
          <p className="text-rose-600">14 months old</p>
        </div>
        <span className="rounded bg-rose-100 px-2 py-0.5 text-[10px] font-semibold text-rose-700">Stale</span>
      </div>
    </div>
  );
}

function WatchWidget() {
  return (
    <div aria-hidden="true">
      <div className="flex items-end gap-1.5">
        {[40, 52, 46, 60, 58, 72, 66, 84, 78, 92].map((h, i) => (
          <span key={i} className={"w-full rounded-sm " + (i >= 8 ? "bg-amber-300" : "bg-emerald-300/70")} style={{ height: `${h * 0.6}px` }} />
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.06] p-3 text-xs">
        <span className="h-2 w-2 shrink-0 rounded-full bg-amber-400" />
        <span className="text-emerald-50">Amber · 1 missed payment · Owner: Hana T. · Site visit Thu</span>
      </div>
    </div>
  );
}

function Bento({
  dark = false,
  kicker,
  title,
  body,
  href,
  children,
  className = "",
}: {
  dark?: boolean;
  kicker: string;
  title: string;
  body: string;
  href: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <article
      className={
        "group flex flex-col justify-between gap-8 rounded-2xl border p-7 transition-shadow sm:p-8 " +
        (dark
          ? "border-[#0A4D3A] bg-[#063729] text-white"
          : "border-[#E2EBE7] bg-[#F6FAF8] hover:shadow-[0_12px_28px_-8px_rgba(6,55,41,0.12)]") +
        " " +
        className
      }
    >
      <div className="space-y-3">
        <span className={"text-xs font-bold uppercase tracking-widest " + (dark ? "text-emerald-300" : "text-[#0A4D3A]")}>{kicker}</span>
        <h3 className={"font-display text-2xl font-medium tracking-tight " + (dark ? "text-white" : "text-slate-900")}>{title}</h3>
        <p className={"max-w-md text-sm leading-relaxed " + (dark ? "text-emerald-100/80" : "text-slate-600")}>{body}</p>
      </div>
      {children}
      <Link
        href={href}
        className={
          "inline-flex items-center gap-1.5 self-start text-sm font-semibold underline-offset-4 hover:underline " +
          (dark ? "text-emerald-300" : "text-[#0A4D3A]")
        }
      >
        Learn more <Arrow />
        <span className="sr-only">about {title.toLowerCase()}</span>
      </Link>
    </article>
  );
}

/* ---------- Page ---------- */

export default function LandingPage() {
  return (
    <div className="bg-white text-slate-900 selection:bg-[#D1FAE5] selection:text-[#063729]">
      {/* Hero */}
      <section className="overflow-hidden border-b border-[#0A4D3A]/40 text-white" style={darkGrid}>
        <div className={container + " grid grid-cols-1 items-center gap-14 pb-20 pt-28 sm:pt-32 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-36"}>
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex animate-mkt-rise items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300 motion-reduce:animate-none">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
              Zulu Fund · Lending operations
            </div>
            <h1 className="animate-mkt-rise font-display text-4xl font-medium leading-[1.06] tracking-tight [animation-delay:60ms] motion-reduce:animate-none sm:text-5xl lg:text-[58px]">
              Lending operations, decided faster and watched closer.
            </h1>
            <p className="max-w-xl animate-mkt-rise text-lg leading-relaxed text-emerald-100/85 [animation-delay:120ms] motion-reduce:animate-none">
              One platform for project finance, working capital and SME lease: complete files, evidence-gated appraisal,
              staged disbursement, and early warning with a named next action.
            </p>
            <div className="flex animate-mkt-rise flex-wrap gap-3.5 pt-2 [animation-delay:180ms] motion-reduce:animate-none">
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-white px-6 text-sm font-semibold text-[#063729] shadow-sm transition-colors hover:bg-emerald-50"
              >
                Open Zulu Fund
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-lg border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                See how it works <Arrow />
              </Link>
            </div>
            <p className="animate-mkt-fade pt-4 text-xs text-emerald-100/55 [animation-delay:260ms] motion-reduce:animate-none">
              MVP on fictional seed data. Developed by Zulu Tech PLC in Addis Ababa.
            </p>
          </div>

          <div className="relative mx-auto w-full max-w-[520px] animate-mkt-rise [animation-delay:140ms] motion-reduce:animate-none lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 bg-[#0A4D3A] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.55)]">
              <div className="relative aspect-[4/5] sm:aspect-[5/6]">
                <Image
                  src="/marketing/zulu-hero-plant.jpg"
                  alt="Grain silos at an agro-processing plant, the kind of project Zulu Fund helps lenders finance"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 520px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#063729]/95 via-[#063729]/20 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                  <div className="rounded-2xl border border-white/30 bg-white/95 p-4 text-slate-900 backdrop-blur-sm">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-display text-lg font-medium">Abebe Flour Mill</p>
                        <p className="mt-0.5 text-xs text-slate-500">ZT-1001 · Agro-processing</p>
                      </div>
                      <span className="shrink-0 rounded-full border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1 text-[11px] font-semibold text-[#0A4D3A]">
                        Ready for committee
                      </span>
                    </div>
                    <dl className="mt-3 grid grid-cols-3 gap-2 text-center text-[11px]">
                      {[
                        ["Docs", "6/6", "text-slate-900"],
                        ["Appraisal", "Current", "text-slate-900"],
                        ["Watch", "Green", "text-[#0A4D3A]"],
                      ].map(([k, v, c]) => (
                        <div key={k} className="rounded-xl bg-[#F6FAF8] py-2">
                          <dt className="text-slate-400">{k}</dt>
                          <dd className={"text-sm font-semibold " + c}>{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -left-3 top-8 hidden rounded-xl border border-[#E2EBE7] bg-white px-3.5 py-2.5 text-slate-900 shadow-[0_16px_40px_rgba(6,46,42,0.25)] sm:block lg:-left-8">
              <p className="text-[11px] font-medium text-slate-500">Comparables</p>
              <p className="text-sm font-semibold">3 current · 0 stale</p>
            </div>
            <div className="absolute -right-3 top-32 hidden rounded-xl border border-white/15 bg-[#0A4D3A] px-3.5 py-2.5 shadow-[0_16px_40px_rgba(0,0,0,0.35)] sm:block lg:-right-6">
              <p className="text-[11px] font-medium text-emerald-200/80">Disbursed</p>
              <p className="text-sm font-semibold tabular-nums text-white">2 of 3 milestones</p>
            </div>
          </div>
        </div>
      </section>

      {/* Lifecycle strip */}
      <section className="border-b border-[#E2EBE7] bg-[#F6FAF8]" aria-labelledby="lifecycle-heading">
        <div className={container + " py-14 lg:py-16"}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-2">
              <span className={eyebrow}>One file, end to end</span>
              <h2 id="lifecycle-heading" className="font-display text-2xl font-medium tracking-tight text-slate-900 sm:text-3xl">
                From application to supervision.
              </h2>
            </div>
            <Link href="/how-it-works" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A4D3A] underline-offset-4 hover:underline">
              See every step <Arrow />
            </Link>
          </div>
          <ol className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-[#E2EBE7] bg-[#E2EBE7] sm:grid-cols-3 lg:grid-cols-6">
            {LIFECYCLE.map(([n, t, d], i) => (
              <li key={n}>
                <Link
                  href={`/how-it-works#stage-${n}`}
                  className="flex h-full flex-col gap-2 bg-white p-5 transition-colors hover:bg-[#FBFDFC] focus-visible:bg-[#FBFDFC]"
                >
                  <span className="flex items-center gap-2">
                    <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#063729] text-[11px] font-semibold tabular-nums text-white">{n}</span>
                    {i < LIFECYCLE.length - 1 ? <span className="hidden h-px flex-1 bg-[#10B981]/30 lg:block" aria-hidden="true" /> : null}
                  </span>
                  <span className="pt-1 text-sm font-semibold text-slate-900">{t}</span>
                  <span className="text-xs leading-relaxed text-slate-500">{d}</span>
                </Link>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Bento: decide / appraise / watch */}
      <section className="py-20 lg:py-28" aria-labelledby="control-heading">
        <div className={container}>
          <div className="max-w-2xl space-y-4">
            <span className={eyebrow}>What it does</span>
            <h2 id="control-heading" className={h2}>Run development lending with exacting control.</h2>
            <p className="text-lg leading-relaxed text-slate-600">
              Zulu Fund keeps the file complete, the appraisal current, and the book watched, so officers act on evidence,
              not inbox noise.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-5 lg:grid-cols-12">
            <Bento
              className="lg:col-span-7"
              kicker="Decide"
              title="The whole file on one screen."
              body="Documents, sizer, product rules and appraisal together. Every approve, request and decline carries a written note, a date and a name."
              href="/features#decisions"
            >
              <DecideWidget />
            </Bento>
            <Bento
              className="lg:col-span-5"
              kicker="Appraise"
              title="Evidence that shows its age."
              body="Comparable valuations are timestamped. Anything older than six months is flagged before it reaches committee."
              href="/features#appraisal"
            >
              <AppraiseWidget />
            </Bento>
            <Bento
              dark
              className="lg:col-span-12 lg:grid lg:grid-cols-2 lg:items-center lg:gap-12"
              kicker="Watch"
              title="See trouble before a missed payment becomes a default."
              body="Missed payments and cover signals move a loan to Amber or Red, with an owner and a next action while there is still time to act."
              href="/features#risk-monitoring"
            >
              <WatchWidget />
            </Bento>
          </div>
        </div>
      </section>

      {/* Who it's for + about link */}
      <section className="border-y border-[#E2EBE7] bg-[#F6FAF8] py-16 lg:py-20" aria-labelledby="for-heading">
        <div className={container + " grid grid-cols-1 items-center gap-10 lg:grid-cols-12"}>
          <div className="space-y-4 lg:col-span-5">
            <span className={eyebrow}>Built for</span>
            <h2 id="for-heading" className="font-display text-2xl font-medium tracking-tight text-slate-900 sm:text-3xl">
              Institutions that finance projects and growing businesses.
            </h2>
            <Link href="/about" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A4D3A] underline-offset-4 hover:underline">
              About Zulu Fund <Arrow />
            </Link>
          </div>
          <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {[
              ["Development finance institutions", "Project appraisal, staged disbursement, supervision."],
              ["Banks and lending institutions", "Structured credit with a clear audit trail."],
              ["Credit and appraisal teams", "One shared file with current evidence."],
              ["SME and project financiers", "Working capital, lease and project lending."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-xl border border-[#E2EBE7] bg-white p-4">
                <p className="text-sm font-semibold text-slate-900">{t}</p>
                <p className="mt-1 text-xs leading-relaxed text-slate-500">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 lg:py-24">
        <div className={container}>
          <div
            className="flex flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl border border-[#0A4D3A]/50 px-8 py-12 text-white sm:px-12 sm:py-16 lg:flex-row lg:items-center"
            style={{
              backgroundColor: "#063729",
              backgroundImage:
                "radial-gradient(circle at 85% 50%, rgba(16,185,129,0.16) 0%, transparent 60%), linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 40px 40px, 40px 40px",
            }}
          >
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">Open the working product</h2>
              <p className="text-base leading-relaxed text-emerald-100/85 sm:text-lg">
                Sign in to applications, appraisals, the loan book and early warning, on fictional seed data.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3.5">
              <Link
                href="/login"
                className="inline-flex h-12 items-center justify-center rounded-lg bg-white px-6 text-sm font-semibold text-[#063729] shadow-sm transition-colors hover:bg-emerald-50"
              >
                Open Zulu Fund
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/25 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Talk to us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
