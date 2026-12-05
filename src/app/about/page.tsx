import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

/*
 * About, redesigned to match the Features and How it works pages.
 * Header and footer come from the global <Nav> (transparent over the dark hero).
 * Palette: forest #063729, teal #0A4D3A, mint #D1FAE5 / #10B981, off-white #F6FAF8, line #E2EBE7.
 * No invented customers, partners, team members or figures: the hero visual uses labelled sample data.
 */

export const metadata: Metadata = {
  title: "About Zulu Fund | Lending operations software by Zulu Tech PLC",
  description:
    "Zulu Fund brings lending operations, project assessments, financing decisions and risk monitoring together in one platform. Developed by Zulu Tech PLC in Addis Ababa, Ethiopia.",
};

const ZULU_TECH_URL = "https://www.zulu-tech.com";

const darkGrid = {
  backgroundColor: "#063729",
  backgroundImage:
    "radial-gradient(circle at 78% 20%, rgba(16,185,129,0.13) 0%, rgba(10,77,58,0.22) 38%, transparent 70%), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
  backgroundSize: "100% 100%, 48px 48px, 48px 48px",
} as const;

const container = "mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8";
const eyebrowLight = "text-xs font-bold uppercase tracking-widest text-[#0A4D3A]";
const h2 = "font-display text-3xl font-medium leading-tight tracking-tight text-slate-900 sm:text-4xl";

/* ---------- Icons (stroke, 24px grid) ---------- */

function Icon({ children, className = "h-5 w-5" }: { children: ReactNode; className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

const icons = {
  institution: (
    <Icon>
      <path d="M3 10l9-6 9 6" />
      <path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" />
      <path d="M3 21h18" />
    </Icon>
  ),
  bank: (
    <Icon>
      <rect x="3" y="6" width="18" height="13" rx="2" />
      <path d="M3 10h18" />
      <path d="M7 15h4" />
    </Icon>
  ),
  team: (
    <Icon>
      <path d="M9 11a3 3 0 100-6 3 3 0 000 6z" />
      <path d="M3 20a6 6 0 0112 0" />
      <path d="M16 11a2.5 2.5 0 100-5" />
      <path d="M18 20a5 5 0 00-2.5-4.3" />
    </Icon>
  ),
  project: (
    <Icon>
      <path d="M4 21V9l5-3v15" />
      <path d="M9 21V4l7 4v13" />
      <path d="M16 21v-9l4 2v7" />
      <path d="M2 21h20" />
    </Icon>
  ),
  eye: (
    <Icon className="h-6 w-6">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </Icon>
  ),
  evidence: (
    <Icon className="h-6 w-6">
      <path d="M14 3H7a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V8z" />
      <path d="M14 3v5h5" />
      <path d="M9 14l2 2 4-4" />
    </Icon>
  ),
  milestone: (
    <Icon className="h-6 w-6">
      <path d="M5 21V4" />
      <path d="M5 4h11l-2 4 2 4H5" />
      <path d="M3 21h6" />
    </Icon>
  ),
  shield: (
    <Icon className="h-6 w-6">
      <path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z" />
      <path d="M12 8v4" />
      <path d="M12 16h.01" />
    </Icon>
  ),
  x: (
    <Icon className="h-3.5 w-3.5">
      <path d="M6 6l12 12M18 6L6 18" />
    </Icon>
  ),
  check: (
    <Icon className="h-3.5 w-3.5">
      <path d="M5 13l4 4L19 7" />
    </Icon>
  ),
  pin: (
    <Icon className="h-4 w-4">
      <path d="M12 21s-7-6.2-7-12a7 7 0 0114 0c0 5.8-7 12-7 12z" />
      <circle cx="12" cy="9" r="2.5" />
    </Icon>
  ),
  arrow: (
    <Icon className="h-4 w-4">
      <path d="M7 17L17 7M9 7h8v8" />
    </Icon>
  ),
};

/* ---------- Hero visual: institutions ↔ platform ↔ businesses & projects ---------- */

function Node({ icon, title, sub, className }: { icon: ReactNode; title: string; sub: string; className: string }) {
  return (
    <div
      className={
        "flex items-center gap-3 rounded-xl border border-white/15 bg-white/[0.07] px-3.5 py-3 backdrop-blur-sm " + className
      }
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-emerald-200">{icon}</span>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="text-[11px] text-emerald-100/65">{sub}</p>
      </div>
    </div>
  );
}

function HeroVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" role="img" aria-label="Illustration: Zulu Fund connects lenders with the businesses and projects they finance, on one shared file.">
      {/* connector lines (desktop composition) */}
      <svg className="absolute inset-0 hidden h-full w-full sm:block" viewBox="0 0 560 440" preserveAspectRatio="none" aria-hidden="true">
        <g stroke="rgba(167,243,208,0.35)" strokeWidth="1.25" fill="none" strokeDasharray="4 5">
          <path d="M150 78 C 220 78, 220 175, 280 190" />
          <path d="M150 362 C 220 362, 220 265, 280 250" />
          <path d="M410 78 C 350 78, 340 175, 300 190" />
          <path d="M410 362 C 350 362, 340 265, 300 250" />
        </g>
        <circle cx="280" cy="190" r="3" fill="#10B981" />
        <circle cx="280" cy="250" r="3" fill="#10B981" />
      </svg>

      <div className="relative grid grid-cols-1 gap-3 sm:block sm:h-[440px]">
        <Node icon={icons.institution} title="Lending institution" sub="Policy, committee, capital" className="sm:absolute sm:left-0 sm:top-12 sm:w-[220px]" />
        <Node icon={icons.bank} title="Credit team" sub="Appraisal and review" className="sm:absolute sm:right-0 sm:top-12 sm:w-[220px]" />

        {/* platform card */}
        <div className="rounded-2xl border border-white/20 bg-white p-4 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.45)] sm:absolute sm:left-1/2 sm:top-1/2 sm:w-[300px] sm:-translate-x-1/2 sm:-translate-y-1/2">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <img src="/brand/zulu-mark.svg" alt="" className="h-5 w-5" />
              <span className="text-xs font-semibold text-slate-900">Zulu Fund · One file</span>
            </div>
            <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-800">Sample data</span>
          </div>
          <ol className="mt-3 space-y-2" aria-hidden="true">
            {[
              ["Application", "Received", "done"],
              ["Appraisal", "Evidence current", "done"],
              ["Decision", "Written note", "done"],
              ["Disbursement", "Milestone 2 of 3", "now"],
              ["Monitoring", "On watch", "next"],
            ].map(([step, note, state]) => (
              <li key={step} className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-2.5">
                  <span
                    className={
                      "h-2 w-2 rounded-full " +
                      (state === "done" ? "bg-[#10B981]" : state === "now" ? "bg-[#063729] ring-4 ring-[#D1FAE5]" : "bg-slate-300")
                    }
                  />
                  <span className={"text-xs font-medium " + (state === "next" ? "text-slate-400" : "text-slate-800")}>{step}</span>
                </span>
                <span className="text-[11px] text-slate-500">{note}</span>
              </li>
            ))}
          </ol>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
            <div className="h-full w-[70%] rounded-full bg-[#063729]" />
          </div>
        </div>

        <Node icon={icons.team} title="Business or promoter" sub="Documents and repayments" className="sm:absolute sm:bottom-12 sm:left-0 sm:w-[220px]" />
        <Node icon={icons.project} title="Project site" sub="Verified milestones" className="sm:absolute sm:bottom-12 sm:right-0 sm:w-[220px]" />
      </div>
    </div>
  );
}

/* ---------- Content ---------- */

const CHALLENGES = [
  "Fragmented lending processes",
  "Scattered project documents",
  "Lengthy application and appraisal workflows",
  "Limited visibility into lending decisions",
  "Difficult tracking of project-based disbursements",
  "Late identification of repayment problems",
];

const CONNECTED = [
  ["One file per application", "Documents, assessments and decisions stay together."],
  ["A clear record of every decision", "Who decided, when, and the written reason."],
  ["Disbursement tied to progress", "Each release linked to a verified milestone."],
  ["Early signals on repayment", "Problems surface while there is still time to act."],
];

const AUDIENCE = [
  [icons.institution, "Development finance institutions", "Run project appraisal, staged disbursement and supervision for development lending on one platform."],
  [icons.bank, "Banks and lending institutions", "Bring structure and a clear audit trail to commercial and project credit, from intake to repayment."],
  [icons.team, "Credit and appraisal teams", "Work from one shared file with current evidence, so reviews and committee decisions move faster."],
  [icons.project, "SME and project financing organizations", "Support working capital, lease and project financing with milestone-based funding and monitoring."],
] as const;

const PRINCIPLES = [
  [icons.eye, "Transparency", "Every lending decision should be supported by accessible documents, assessment evidence, and clear written reasons."],
  [icons.evidence, "Reliable evidence", "Financial assessments should be supported by relevant, up-to-date information. Outdated valuation evidence should be clearly identified."],
  [icons.milestone, "Responsible financing", "Funding should follow verified project progress and approved disbursement milestones."],
  [icons.shield, "Proactive risk management", "Repayment problems and financial risks should be identified and addressed before they escalate."],
] as const;

/* ---------- Addis Ababa line skyline (abstract, decorative) ---------- */

function Skyline() {
  return (
    <svg viewBox="0 0 600 220" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id="sky-fade" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#A7F3D0" stopOpacity="0.55" />
          <stop offset="1" stopColor="#A7F3D0" stopOpacity="0.12" />
        </linearGradient>
      </defs>
      {/* hills */}
      <path d="M0 150 C 90 110, 170 120, 250 135 S 430 95, 600 128" stroke="rgba(167,243,208,0.18)" strokeWidth="1.5" fill="none" />
      <g stroke="url(#sky-fade)" strokeWidth="1.5" fill="none">
        <path d="M0 200 H600" />
        <path d="M24 200V150h40v50" />
        <path d="M76 200V120h28v80M90 120v-14" />
        <path d="M116 200V160h54v40" />
        <path d="M182 200V96h36v104M190 110h20M190 126h20M190 142h20M190 158h20M190 174h20" />
        <path d="M230 200V136l20-16 20 16v64" />
        <path d="M284 200V70h44v130M306 70V44M296 88h20M296 106h20M296 124h20M296 142h20M296 160h20M296 178h20" />
        <path d="M342 200V112c0-12 30-12 30 0v88" />
        <path d="M386 200V128h50v72" />
        <path d="M448 200V88l18-10 18 10v112M456 104h20M456 122h20M456 140h20M456 158h20" />
        <path d="M498 200V146h34v54" />
        <path d="M544 200V118h32v82M560 118v-10" />
      </g>
      <circle cx="306" cy="40" r="3" fill="#10B981" />
    </svg>
  );
}

/* ---------- Page ---------- */

export default function AboutPage() {
  return (
    <div className="bg-white text-slate-900 selection:bg-[#D1FAE5] selection:text-[#063729]">
      {/* 1. Hero */}
      <section className="overflow-hidden border-b border-[#0A4D3A]/40 text-white" style={darkGrid}>
        <div className={container + " grid grid-cols-1 items-center gap-14 pb-20 pt-28 sm:pt-32 lg:grid-cols-12 lg:gap-10 lg:pb-24 lg:pt-36"}>
          <div className="animate-mkt-rise space-y-6 motion-reduce:animate-none lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
              About Zulu Fund
            </div>
            <h1 className="font-display text-4xl font-medium leading-[1.08] tracking-tight sm:text-5xl lg:text-[56px]">
              Building the Future of Development Finance.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-emerald-100/85">
              Zulu Fund brings lending operations, project assessments, financing decisions, and risk monitoring together
              in one connected digital platform.
            </p>
            <p className="flex items-center gap-2 text-sm text-emerald-100/65">
              {icons.pin}
              Developed by Zulu Tech PLC in Addis Ababa, Ethiopia.
            </p>
            <div className="flex flex-wrap gap-3.5 pt-2">
              <Link
                href="/features"
                className="inline-flex items-center justify-center rounded-lg bg-white px-6 py-3 text-sm font-semibold text-[#063729] shadow-sm transition-colors hover:bg-emerald-50"
              >
                Explore Zulu Fund
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
          <div className="animate-mkt-fade motion-reduce:animate-none lg:col-span-6">
            <HeroVisual />
          </div>
        </div>
      </section>

      {/* 2. Why we built Zulu Fund */}
      <section className="py-20 lg:py-28" aria-labelledby="why-heading">
        <div className={container}>
          <div className="max-w-3xl space-y-5">
            <span className={eyebrowLight}>Why we built Zulu Fund</span>
            <h2 id="why-heading" className={h2}>Development Finance Deserves Better Technology.</h2>
            <p className="text-lg leading-relaxed text-slate-600">
              Zulu Fund was created to bring these operations together, helping financial institutions manage lending more
              efficiently, maintain clear records, and make informed decisions.
            </p>
          </div>

          <div className="mt-14 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[1fr_auto_1fr] lg:gap-8">
            {/* Fragmented */}
            <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Today, in many institutions</p>
              <ul className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1">
                {CHALLENGES.map((c) => (
                  <li key={c} className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600">{icons.x}</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex items-center justify-center" aria-hidden="true">
              <span className="flex h-11 w-11 rotate-90 items-center justify-center rounded-full border border-[#E2EBE7] bg-white text-[#063729] shadow-sm lg:rotate-0">
                <Icon className="h-5 w-5">
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </Icon>
              </span>
            </div>

            {/* Connected */}
            <div className="rounded-2xl border border-[#063729]/15 bg-[#F6FAF8] p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#0A4D3A]">With Zulu Fund</p>
              <ol className="relative mt-5 space-y-5 before:absolute before:bottom-2 before:left-[9px] before:top-2 before:w-px before:bg-[#10B981]/40">
                {CONNECTED.map(([t, d]) => (
                  <li key={t} className="relative flex gap-4">
                    <span className="relative z-10 mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#063729] text-white">{icons.check}</span>
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{t}</p>
                      <p className="mt-0.5 text-sm text-slate-600">{d}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Mission and vision */}
      <section className="border-y border-[#E2EBE7] bg-[#F6FAF8]" aria-label="Mission and vision">
        <div className={container + " grid grid-cols-1 divide-y divide-[#E2EBE7] lg:grid-cols-2 lg:divide-x lg:divide-y-0"}>
          {[
            ["Our mission", "To simplify development finance operations through accessible, reliable, and transparent digital technology."],
            ["Our vision", "To contribute to a more efficient and accountable financing ecosystem where financial institutions can better support businesses, entrepreneurs, and development projects."],
          ].map(([label, text], i) => (
            <div key={label} className={"py-14 lg:py-20 " + (i === 0 ? "lg:pr-14" : "lg:pl-14")}>
              <span className={eyebrowLight}>{label}</span>
              <p className="mt-5 font-display text-2xl font-medium leading-snug tracking-tight text-[#063729] sm:text-[1.9rem]">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Who it's for */}
      <section className="py-20 lg:py-28" aria-labelledby="who-heading">
        <div className={container}>
          <div className="max-w-2xl space-y-4">
            <span className={eyebrowLight}>Who Zulu Fund is built for</span>
            <h2 id="who-heading" className={h2}>Designed for Institutions That Finance Growth.</h2>
          </div>
          <ul className="mt-12 grid grid-cols-1 border-t border-[#E2EBE7] sm:grid-cols-2 lg:grid-cols-4">
            {AUDIENCE.map(([icon, title, body], i) => (
              <li
                key={title}
                className={
                  "space-y-3 border-b border-[#E2EBE7] py-8 lg:border-b-0 lg:py-10 lg:pr-6 " +
                  (i % 2 === 1 ? "sm:border-l sm:pl-6 " : "sm:pr-6 ") +
                  (i > 0 ? "lg:border-l lg:pl-6" : "lg:pl-0")
                }
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D1FAE5] text-[#063729]">{icon}</span>
                <h3 className="pt-2 text-base font-semibold text-slate-900">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{body}</p>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs text-slate-400">Intended customer segments. Not a list of current clients or partners.</p>
        </div>
      </section>

      {/* 5. Principles */}
      <section className="border-t border-[#E2EBE7] bg-[#F6FAF8] py-20 lg:py-28" aria-labelledby="principles-heading">
        <div className={container + " grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16"}>
          <div className="space-y-4 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
            <span className={eyebrowLight}>Our core principles</span>
            <h2 id="principles-heading" className={h2}>Principles Behind Every Lending Decision.</h2>
            <p className="leading-relaxed text-slate-600">
              These ideas shape how the product works, from the first document to the last repayment.
            </p>
          </div>
          <ol className="grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-[#E2EBE7] bg-[#E2EBE7] sm:grid-cols-2 lg:col-span-8">
            {PRINCIPLES.map(([icon, title, body], i) => (
              <li key={title} className="group space-y-4 bg-white p-7 transition-colors hover:bg-[#FBFDFC] sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#063729]/10 bg-[#F6FAF8] text-[#063729] transition-colors group-hover:bg-[#D1FAE5]">
                    {icon}
                  </span>
                  <span className="font-display text-3xl font-medium tabular-nums text-[#063729]/15">0{i + 1}</span>
                </div>
                <h3 className="font-display text-xl font-medium text-slate-900">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-600">{body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* 6. Built in Ethiopia */}
      <section className="overflow-hidden text-white" style={darkGrid} aria-labelledby="ethiopia-heading">
        <div className={container + " grid grid-cols-1 items-center gap-12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28"}>
          <div className="space-y-6 lg:col-span-6">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-300">Built in Ethiopia</span>
            <h2 id="ethiopia-heading" className="font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
              Local Understanding. Modern Technology.
            </h2>
            <p className="leading-relaxed text-emerald-100/85">
              Zulu Fund is developed by Zulu Tech PLC, a software development and technology company based in Addis Ababa,
              Ethiopia.
            </p>
            <p className="leading-relaxed text-emerald-100/85">
              We combine an understanding of local business challenges with modern software engineering to develop
              solutions that address real operational needs.
            </p>
            <ul className="space-y-3 pt-1">
              {["Developed in Addis Ababa, Ethiopia", "Designed for development finance operations", "Powered by Zulu Tech PLC"].map((t) => (
                <li key={t} className="flex items-center gap-3 text-sm font-medium text-white">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#10B981]/20 text-emerald-300">{icons.check}</span>
                  {t}
                </li>
              ))}
            </ul>
            <a
              href={ZULU_TECH_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300 underline-offset-4 hover:text-white hover:underline"
            >
              Learn More About Zulu Tech {icons.arrow}
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          </div>
          <div className="lg:col-span-6">
            <figure className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8">
              <Skyline />
              <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4 text-xs text-emerald-100/65">
                <span className="flex items-center gap-2">{icons.pin} Addis Ababa, Ethiopia</span>
                <span className="font-mono tabular-nums">9.03° N · 38.74° E</span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 7. Company behind the product */}
      <section className="py-16 lg:py-20" aria-labelledby="company-heading">
        <div className={container}>
          <div className="grid grid-cols-1 items-center gap-8 rounded-2xl border border-[#E2EBE7] bg-white p-7 shadow-sm sm:p-10 lg:grid-cols-12 lg:gap-12">
            <div className="flex items-center gap-4 lg:col-span-4">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#E2EBE7] bg-[#F6FAF8] p-3">
                <img src="/brand/zulu-mark.svg" alt="Zulu Tech logo" className="h-full w-full object-contain" />
              </span>
              <div>
                <p className="text-lg font-semibold text-slate-900">Zulu Tech PLC</p>
                <p className="text-sm text-slate-500">Software developer of Zulu Fund</p>
              </div>
            </div>
            <div className="space-y-3 lg:col-span-8">
              <h2 id="company-heading" className="font-display text-2xl font-medium tracking-tight text-slate-900 sm:text-3xl">
                The Technology Behind Zulu Fund.
              </h2>
              <p className="leading-relaxed text-slate-600">
                Zulu Tech PLC builds digital platforms, enterprise software, mobile applications, and business automation
                solutions. Zulu Fund is one of its software products.
              </p>
              <p className="text-sm leading-relaxed text-slate-500">
                Zulu Fund is software for lending operations. It is not a bank, a licensed financial institution, or a
                direct lender, and it does not provide loans.
              </p>
              <a
                href={ZULU_TECH_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-[#0A4D3A] underline-offset-4 hover:underline"
              >
                Visit zulu-tech.com {icons.arrow}
                <span className="sr-only">(opens in a new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 8. CTA */}
      <section className="pb-20 lg:pb-24">
        <div className={container}>
          <div
            className="relative flex flex-col items-start justify-between gap-8 overflow-hidden rounded-3xl border border-[#0A4D3A]/50 px-8 py-12 text-white sm:px-12 sm:py-16 lg:flex-row lg:items-center"
            style={{
              backgroundColor: "#063729",
              backgroundImage:
                "radial-gradient(circle at 85% 50%, rgba(16,185,129,0.16) 0%, transparent 60%), linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 40px 40px, 40px 40px",
            }}
          >
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">Let&apos;s Build a Better Lending Ecosystem.</h2>
              <p className="text-base leading-relaxed text-emerald-100/85 sm:text-lg">
                Discover how Zulu Fund can support your organization&apos;s lending operations, improve visibility, and bring
                greater structure to project financing.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3.5">
              <Link
                href="/features"
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#063729] shadow-sm transition-colors hover:bg-emerald-50"
              >
                Explore Zulu Fund
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Contact Our Team
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
