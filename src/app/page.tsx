import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import Reveal from "@/components/marketing/Reveal";
import Lifecycle from "./_home/Lifecycle";
import {
  AppraisalVisual,
  ApplicationsVisual,
  DecisionVisual,
  DisbursementVisual,
  HeroDashboard,
  PortfolioVisual,
  RiskDashboard,
  RiskVisual,
} from "./_home/previews";
import { container, eyebrow, h2, Icon, type IconName } from "./_home/ui";

/*
 * Home / landing page. Same palette as About, Features and How it works:
 * forest #063729, teal #0A4D3A, mint #D1FAE5 / #10B981, off-white #F6FAF8, line #E2EBE7.
 * Header and footer come from the global <Nav>. Every figure in the product
 * previews is fictional demo data and is labelled as such.
 */

export const metadata: Metadata = {
  title: "Zulu Fund | Digital lending management platform",
  description:
    "Manage loan applications, project appraisals, lending decisions, staged disbursements and risk monitoring in one connected platform. Lending management software by Zulu Tech PLC, Addis Ababa.",
};

const ZULU_TECH_URL = "https://www.zulu-tech.com";

const darkGrid = {
  backgroundColor: "#063729",
  backgroundImage:
    "radial-gradient(ellipse at 80% 10%, rgba(16,185,129,0.18) 0%, rgba(10,77,58,0.25) 35%, transparent 70%), linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
  backgroundSize: "100% 100%, 56px 56px, 56px 56px",
} as const;

const btnPrimaryDark =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[15px] font-semibold text-[#063729] shadow-sm transition hover:bg-[#D1FAE5]";
const btnGhostDark =
  "inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-white/25 px-6 text-[15px] font-semibold text-white transition hover:border-white/40 hover:bg-white/10";

function SectionHead({ kicker, title, body, id, center = false, dark = false }: { kicker: string; title: string; body?: string; id: string; center?: boolean; dark?: boolean }) {
  return (
    <Reveal className={`max-w-2xl space-y-4 ${center ? "mx-auto text-center" : ""}`}>
      <p className={dark ? "text-xs font-bold uppercase tracking-[0.16em] text-emerald-300" : eyebrow}>{kicker}</p>
      <h2 id={id} className={dark ? "font-display text-[2rem] font-medium leading-[1.1] tracking-tight text-white sm:text-[2.6rem]" : h2}>
        {title}
      </h2>
      {body ? <p className={`text-lg leading-relaxed ${dark ? "text-emerald-100/80" : "text-slate-600"}`}>{body}</p> : null}
    </Reveal>
  );
}

/* ---------- Floating hero chips ---------- */

function Chip({ icon, tone, title, sub, className }: { icon: IconName; tone: "green" | "amber" | "teal"; title: string; sub: string; className: string }) {
  const tones = {
    green: "bg-emerald-100 text-emerald-700",
    amber: "bg-amber-100 text-amber-700",
    teal: "bg-[#D1FAE5] text-[#0A4D3A]",
  } as const;
  return (
    <div
      className={`absolute hidden items-center gap-3 rounded-xl border border-[#E2EBE7] bg-white/95 px-3.5 py-2.5 text-slate-900 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.4)] backdrop-blur sm:flex ${className}`}
      aria-hidden="true"
    >
      <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tones[tone]}`}>
        <Icon name={icon} className="h-4 w-4" strokeWidth={2} />
      </span>
      <span>
        <span className="block text-[13px] font-semibold leading-tight">{title}</span>
        <span className="block text-[11px] text-slate-500">{sub}</span>
      </span>
    </div>
  );
}

/* ---------- Bento card ---------- */

function Feature({
  icon,
  title,
  body,
  href,
  children,
  className = "",
  delay = 0,
}: {
  icon: IconName;
  title: string;
  body: string;
  href: string;
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <Reveal as="article" delay={delay} className={`group relative flex flex-col overflow-hidden rounded-3xl border border-[#E2EBE7] bg-[#F6FAF8] transition duration-300 hover:-translate-y-0.5 hover:border-[#0A4D3A]/25 hover:shadow-[0_24px_50px_-24px_rgba(6,55,41,0.3)] ${className}`}>
      <div className="space-y-2.5 p-6 sm:p-7">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#063729] text-emerald-300">
          <Icon name={icon} className="h-5 w-5" />
        </span>
        <h3 className="pt-2 text-xl font-semibold tracking-tight text-slate-900">
          <Link href={href} className="text-slate-900 after:absolute after:inset-0 after:content-[''] focus-visible:outline-none">
            {title}
          </Link>
        </h3>
        <p className="max-w-md text-[15px] leading-relaxed text-slate-600">{body}</p>
      </div>
      <div className="mt-auto px-4 pb-4 sm:px-6 sm:pb-6">{children}</div>
      <span className="pointer-events-none absolute right-6 top-6 flex h-8 w-8 items-center justify-center rounded-full border border-[#E2EBE7] bg-white text-[#0A4D3A] opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100" aria-hidden="true">
        <Icon name="arrow" className="h-4 w-4" strokeWidth={2} />
      </span>
    </Reveal>
  );
}

/* ---------- Data ---------- */

const AUDIENCES: [IconName, string, string][] = [
  ["bank", "Banks and Lending Institutions", "Run credit operations from application to repayment with a clear, auditable record of every decision."],
  ["globe", "Development Finance Institutions", "Appraise projects, release funds against milestones and supervise long-term financing in one place."],
  ["team", "Credit and Appraisal Teams", "Work from one shared file with complete documents, current evidence and visible decision readiness."],
  ["store", "SME and Project Financing Organizations", "Manage different financing products, terms and grace periods without spreadsheets and email chains."],
];

const FINANCING: [IconName, string, string][] = [
  ["factory", "Project Financing", "Long-term finance for land, civil works, plant and machinery."],
  ["trend", "Investment Financing", "Fixed-asset investment for new projects and expansions."],
  ["coins", "Working Capital", "Short-term finance for raw materials, wages and running costs."],
  ["briefcase", "SME Financing", "Medium-term finance for small and medium enterprises."],
  ["truck", "Lease Financing", "Equipment procured for the project, owned at the end of the term."],
  ["bulb", "Idea Financing", "For startups with an intellectual-property certificate."],
];

const BENEFITS: [IconName, string, string][] = [
  ["layers", "Centralized Lending Operations", "Applications, appraisals, decisions, disbursements and repayments live in one connected system instead of scattered files."],
  ["eye", "Transparent Decision-Making", "Every decision is tied to verified documents, completed appraisals and a written record of who decided and why."],
  ["flow", "Structured Fund Disbursement", "Funds move only when milestones are verified, so releases follow the approved financing schedule."],
  ["pulse", "Continuous Risk Monitoring", "Repayment issues surface early, with clear risk levels and an owner for every follow-up."],
];

const RISK_POINTS: [IconName, string, string][] = [
  ["radar", "Loan watchlists", "Every active loan sits on a Green, Amber or Red watchlist."],
  ["calendar", "Missed payment tracking", "Missed and past-due instalments are recorded against the schedule."],
  ["scale", "Explainable risk scores", "Each score lists the rules that produced it, point by point."],
  ["user", "Assigned follow-up actions", "Every flagged loan gets an owner, a next step and a date."],
];

/* ---------- Page ---------- */

export default function LandingPage() {
  return (
    <div className="overflow-x-clip bg-white text-slate-900 selection:bg-[#D1FAE5] selection:text-[#063729]">
      {/* 1. Hero */}
      <section className="relative isolate overflow-hidden text-white" style={darkGrid} aria-labelledby="hero-heading">
        <div className={`${container} relative grid grid-cols-1 items-center gap-12 pb-16 pt-28 sm:pt-32 lg:grid-cols-12 lg:gap-8 lg:pb-24 lg:pt-36`}>
          <div className="lg:col-span-5">
            <p className="inline-flex animate-mkt-rise items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-emerald-300 motion-reduce:animate-none">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
              Digital lending management platform
            </p>
            <h1
              id="hero-heading"
              className="mt-6 animate-mkt-rise font-display text-[2.5rem] font-medium leading-[1.04] tracking-tight [animation-delay:60ms] motion-reduce:animate-none sm:text-6xl lg:text-[3rem] xl:text-[3.55rem]"
            >
              Smarter Lending.
              <span className="block text-[#7FE3B8]">Better Decisions.</span>
            </h1>
            <p className="mt-6 max-w-xl animate-mkt-rise text-lg leading-relaxed text-emerald-50/80 [animation-delay:120ms] motion-reduce:animate-none">
              Manage loan applications, project appraisals, lending decisions, fund disbursements, and risk monitoring
              through one connected platform.
            </p>
            <div className="mt-8 flex animate-mkt-rise flex-col gap-3 [animation-delay:180ms] motion-reduce:animate-none sm:flex-row">
              <Link href="/login" className={btnPrimaryDark}>
                Explore Zulu Fund <Icon name="arrow" className="h-4 w-4" strokeWidth={2} />
              </Link>
              <Link href="/how-it-works" className={btnGhostDark}>
                How It Works
              </Link>
            </div>
          </div>

          <div className="relative animate-mkt-rise [animation-delay:200ms] motion-reduce:animate-none lg:col-span-7 lg:-mr-10 xl:-mr-20">
            <HeroDashboard />
            <Chip
              icon="check"
              tone="green"
              title="Appraisal completed"
              sub="ZT-1001 · DSCR 1.48x"
              className="-left-4 bottom-[14%] animate-zf-float motion-reduce:animate-none lg:-left-10"
            />
            <Chip
              icon="doc-check"
              tone="teal"
              title="Documents verified"
              sub="6 of 6 received"
              className="-top-5 right-6 animate-zf-float [animation-delay:-2.5s] motion-reduce:animate-none"
            />
            <Chip
              icon="alert"
              tone="amber"
              title="Risk alert"
              sub="LN-2002 · 1 missed payment"
              className="-bottom-5 right-10 animate-zf-float [animation-delay:-5s] motion-reduce:animate-none lg:right-24"
            />
          </div>
        </div>
      </section>

      {/* 2. Platform overview */}
      <section id="platform" className="scroll-mt-20 py-20 sm:py-24 lg:py-32" aria-labelledby="platform-heading">
        <div className={container}>
          <SectionHead
            id="platform-heading"
            kicker="Platform"
            title="Everything Your Lending Team Needs. In One Place."
            body="From the first loan application to final repayment, Zulu Fund helps lending teams manage every stage through a single digital platform."
          />
          <div className="mt-12 grid grid-cols-1 gap-5 lg:mt-16 lg:grid-cols-12">
            <Feature className="lg:col-span-7" icon="file" title="Loan Applications" href="/features#applications" body="Manage applicant information, project documents, eligibility requirements, and application progress.">
              <ApplicationsVisual />
            </Feature>
            <Feature className="lg:col-span-5" delay={80} icon="scale" title="Project Appraisal" href="/features#appraisal" body="Evaluate project feasibility, financial information, collateral, and supporting evidence.">
              <AppraisalVisual />
            </Feature>
            <Feature className="lg:col-span-5" icon="gavel" title="Lending Decisions" href="/features#decisions" body="Make structured lending decisions supported by verified documents and completed appraisals.">
              <DecisionVisual />
            </Feature>
            <Feature className="lg:col-span-7" delay={80} icon="milestone" title="Staged Disbursement" href="/features#disbursement" body="Release funding based on verified project milestones and approved financing schedules.">
              <DisbursementVisual />
            </Feature>
            <Feature className="lg:col-span-7" icon="book" title="Portfolio Management" href="/features#risk-monitoring" body="Monitor active loans, repayment schedules, outstanding balances, and portfolio performance.">
              <PortfolioVisual />
            </Feature>
            <Feature className="lg:col-span-5" delay={80} icon="radar" title="Risk Monitoring" href="/features#risk-monitoring" body="Identify repayment issues, monitor risk indicators, and assign follow-up actions.">
              <RiskVisual />
            </Feature>
          </div>
        </div>
      </section>

      {/* 3. Lending lifecycle */}
      <section id="lifecycle" className="scroll-mt-20 border-y border-[#E2EBE7] bg-[#F6FAF8] py-20 sm:py-24 lg:py-28" aria-labelledby="lifecycle-heading">
        <div className={container}>
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <SectionHead
              id="lifecycle-heading"
              kicker="Lending lifecycle"
              title="From Application to Supervision."
              body="One connected workflow that keeps every lending stage organized, transparent, and traceable."
            />
            <Link href="/how-it-works" className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[#0A4D3A] underline-offset-4 hover:underline">
              See how it works <Icon name="arrow" className="h-4 w-4" strokeWidth={2} />
            </Link>
          </div>
          <Reveal className="mt-12 lg:mt-16">
            <Lifecycle />
          </Reveal>
        </div>
      </section>

      {/* 4. Risk monitoring showcase */}
      <section className="relative isolate overflow-hidden py-20 text-white sm:py-24 lg:py-32" style={darkGrid} aria-labelledby="risk-heading">
        <div className={`${container} grid grid-cols-1 items-center gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <SectionHead
              dark
              id="risk-heading"
              kicker="Risk monitoring"
              title="Identify Lending Risks Before They Escalate."
              body="Monitor repayment performance, identify at-risk loans, and give lending teams clear follow-up actions."
            />
            <ul className="mt-8 space-y-5">
              {RISK_POINTS.map(([icon, t, d], i) => (
                <Reveal as="li" key={t} delay={i * 60} className="flex gap-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-emerald-300">
                    <Icon name={icon} className="h-5 w-5" />
                  </span>
                  <span>
                    <span className="block font-semibold text-white">{t}</span>
                    <span className="block text-sm leading-relaxed text-emerald-100/70">{d}</span>
                  </span>
                </Reveal>
              ))}
            </ul>
            <p className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-emerald-100/80">
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />Green · on track</span>
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true" />Amber · watch</span>
              <span className="flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden="true" />Red · act now</span>
            </p>
          </div>
          <Reveal className="lg:col-span-8" delay={100}>
            <RiskDashboard />
            <p className="mt-4 text-xs leading-relaxed text-emerald-100/55">
              Risk scores are rule-based and calculated from payment history: missed payments, past-due instalments and
              how long a payment has been overdue. They describe current repayment status; they are not a prediction.
            </p>
          </Reveal>
        </div>
      </section>

      {/* 5. Who it's built for */}
      <section className="py-20 sm:py-24 lg:py-28" aria-labelledby="audience-heading">
        <div className={container}>
          <SectionHead
            id="audience-heading"
            kicker="Who it's for"
            title="Built for Institutions That Finance Growth."
            body="Zulu Fund is designed for organizations that assess, finance and supervise loans."
          />
          <ul className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCES.map(([icon, t, d], i) => (
              <Reveal as="li" key={t} delay={i * 60} className="group flex flex-col rounded-2xl border border-[#E2EBE7] bg-white p-6 transition duration-300 hover:-translate-y-0.5 hover:border-[#0A4D3A]/25 hover:shadow-[0_20px_40px_-24px_rgba(6,55,41,0.3)]">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#0A4D3A] transition group-hover:bg-[#063729] group-hover:text-emerald-300">
                  <Icon name={icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-base font-semibold leading-snug text-slate-900">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* 6. Financing types */}
      <section className="border-y border-[#E2EBE7] bg-[#F6FAF8] py-20 sm:py-24 lg:py-28" aria-labelledby="financing-heading">
        <div className={`${container} grid grid-cols-1 gap-12 lg:grid-cols-12`}>
          <div className="lg:col-span-5">
            <SectionHead
              id="financing-heading"
              kicker="Financing types"
              title="Flexible Technology for Different Financing Needs."
              body="Each loan product carries its own rules, so different financing types run on the same platform."
            />
            <ul className="mt-8 space-y-3">
              {[
                ["Configurable loan terms", "Rates, maximum amounts, terms, equity and loan-to-value limits per product."],
                ["Grace periods", "Interest-only periods built into the repayment schedule."],
                ["Milestone-based disbursements", "Tranches released against verified project milestones."],
              ].map(([t, d]) => (
                <li key={t} className="flex gap-3 rounded-xl border border-[#E2EBE7] bg-white p-4">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#063729] text-emerald-300">
                    <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-slate-900">{t}</span>
                    <span className="block text-sm leading-relaxed text-slate-600">{d}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7 lg:self-center">
            {FINANCING.map(([icon, t, d], i) => (
              <Reveal as="li" key={t} delay={(i % 2) * 60} className="group rounded-2xl border border-[#E2EBE7] bg-white p-5 transition duration-300 hover:-translate-y-0.5 hover:border-[#0A4D3A]/25 hover:shadow-[0_20px_40px_-24px_rgba(6,55,41,0.3)] sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#E2EBE7] bg-[#F6FAF8] text-[#0A4D3A] transition group-hover:border-[#063729] group-hover:bg-[#063729] group-hover:text-emerald-300">
                    <Icon name={icon} className="h-5 w-5" />
                  </span>
                  <h3 className="text-base font-semibold text-slate-900">{t}</h3>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{d}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* 7. Why Zulu Fund */}
      <section className="py-20 sm:py-24 lg:py-28" aria-labelledby="why-heading">
        <div className={container}>
          <SectionHead
            center
            id="why-heading"
            kicker="Why Zulu Fund"
            title="Greater Visibility. Better Control."
            body="Give leadership and lending teams the same clear view of every loan, from request to repayment."
          />
          <ul className="mt-12 grid grid-cols-1 gap-px overflow-hidden rounded-3xl border border-[#E2EBE7] bg-[#E2EBE7] sm:grid-cols-2 lg:mt-16 lg:grid-cols-4">
            {BENEFITS.map(([icon, t, d], i) => (
              <Reveal as="li" key={t} delay={i * 60} className="bg-white p-7 sm:p-8">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#063729] text-emerald-300">
                  <Icon name={icon} className="h-5 w-5" />
                </span>
                <h3 className="mt-6 text-lg font-semibold leading-snug tracking-tight text-slate-900">{t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{d}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      {/* 8. Built in Ethiopia */}
      <section className="pb-20 sm:pb-24 lg:pb-28" aria-labelledby="ethiopia-heading">
        <div className={container}>
          <Reveal className="grid grid-cols-1 items-center gap-8 rounded-3xl border border-[#E2EBE7] bg-[#F6FAF8] p-6 sm:p-10 lg:grid-cols-12 lg:gap-12 lg:p-12">
            <div className="flex items-center gap-4 lg:col-span-4">
              <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl border border-[#E2EBE7] bg-white p-3.5 shadow-sm">
                <img src="/brand/zulu-mark.svg" alt="Zulu Tech logo" width={52} height={56} className="h-full w-full object-contain" />
              </span>
              <div>
                <p className="text-lg font-semibold text-slate-900">Zulu Tech PLC</p>
                <p className="flex items-center gap-1.5 text-sm text-slate-500">
                  <Icon name="pin" className="h-4 w-4" /> Addis Ababa, Ethiopia
                </p>
              </div>
            </div>
            <div className="lg:col-span-8">
              <h2 id="ethiopia-heading" className="font-display text-2xl font-medium tracking-tight text-slate-900 sm:text-3xl">
                Built in Ethiopia. Designed for Modern Lending.
              </h2>
              <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
                Zulu Fund is developed by Zulu Tech PLC, a technology company based in Addis Ababa, Ethiopia, focused on
                building practical digital solutions for real business challenges.
              </p>
              <a
                href={ZULU_TECH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A4D3A] underline-offset-4 hover:underline"
              >
                Visit zulu-tech.com <Icon name="external" className="h-4 w-4" strokeWidth={2} />
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 9. Final CTA */}
      <section className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8 lg:pb-28" aria-labelledby="cta-heading">
        <div className="relative isolate mx-auto max-w-[1240px] overflow-hidden rounded-[2rem] text-white" style={darkGrid}>
          {/* faint interface outline behind the copy */}
          <div className="pointer-events-none absolute -right-24 top-10 hidden w-[560px] rotate-[-4deg] rounded-2xl border border-white/10 bg-white/[0.03] p-5 lg:block" aria-hidden="true">
            <div className="flex gap-1.5"><span className="h-2 w-2 rounded-full bg-white/15" /><span className="h-2 w-2 rounded-full bg-white/15" /><span className="h-2 w-2 rounded-full bg-white/15" /></div>
            <div className="mt-5 grid grid-cols-4 gap-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl border border-white/10 bg-white/[0.04]" />
              ))}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="h-28 rounded-xl border border-white/10 bg-white/[0.04]" />
              <div className="h-28 rounded-xl border border-white/10 bg-white/[0.04]" />
            </div>
            <div className="mt-3 h-20 rounded-xl border border-white/10 bg-white/[0.04]" />
          </div>
          <div className="relative px-6 py-14 sm:px-12 sm:py-20 lg:px-16 lg:py-24">
            <Reveal className="max-w-2xl">
              <h2 id="cta-heading" className="font-display text-[2rem] font-medium leading-[1.1] tracking-tight sm:text-5xl">
                Modernize Your Lending Operations with Zulu Fund.
              </h2>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-emerald-50/80">
                Experience a connected platform for managing applications, appraisals, lending decisions, disbursements,
                and portfolio monitoring.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/login" className={btnPrimaryDark}>
                  Explore Zulu Fund <Icon name="arrow" className="h-4 w-4" strokeWidth={2} />
                </Link>
                <Link href="/contact" className={btnGhostDark}>
                  Contact Our Team
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
