import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";

/*
 * Features, built from the Stitch design (node 5073a435…).
 * Header and footer come from the global <Nav> (solid light header on this page).
 * Palette from the design: forest-900 #063729, forest-800 #0A4D3A, forest-50 #F6FAF8,
 * mint-100 #D1FAE5, mint-500 #10B981. All figures in the mock cards are fictional.
 */

export const metadata: Metadata = {
  title: "Features | Zulu Fund",
  description: "Loan applications, appraisal evidence, accountable decisions, staged disbursement and early-warning risk monitoring for development lenders.",
};

const SECTIONS = [
  { id: "applications", label: "Applications" },
  { id: "appraisal", label: "Appraisal" },
  { id: "decisions", label: "Decisions" },
  { id: "disbursement", label: "Disbursement" },
  { id: "risk-monitoring", label: "Risk monitoring" },
  { id: "development-lending", label: "Development lending" },
] as const;

const panel = "overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm";
const panelHead = "flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-5 py-3.5";
const tile = "rounded-xl border border-slate-200/80 bg-slate-50 p-4";
const mintChip = "rounded-full bg-[#D1FAE5] px-2.5 py-0.5 text-[11px] font-semibold text-[#063729]";

/* ---------- Building blocks ---------- */

function Feature({
  id,
  kicker,
  title,
  body,
  points,
  preview,
  reverse = false,
  tinted = false,
}: {
  id: string;
  kicker: string;
  title: string;
  body: string;
  points: string[];
  preview: ReactNode;
  reverse?: boolean;
  tinted?: boolean;
}) {
  return (
    <section
      id={id}
      className={"scroll-mt-32 border-b border-slate-100 py-20 last:border-b-0 lg:py-28 " + (tinted ? "bg-[#F6FAF8]/50" : "")}
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className={"space-y-6 lg:col-span-5 " + (reverse ? "lg:order-2" : "")}>
          <span className="text-xs font-bold uppercase tracking-widest text-[#0A4D3A]">{kicker}</span>
          <h2 className="font-display text-3xl font-medium leading-tight text-slate-900 sm:text-4xl">{title}</h2>
          <p className="leading-relaxed text-slate-600">{body}</p>
          <ul className="space-y-3.5 pt-2">
            {points.map((p) => (
              <li key={p} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D1FAE5] text-[#063729]">
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 13l4 4L19 7" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="text-sm font-medium text-slate-700">{p}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={"lg:col-span-7 " + (reverse ? "lg:order-1" : "")}>
          <div className={panel} role="figure" aria-label={`Example screen: ${title}`}>
            {preview}
          </div>
        </div>
      </div>
    </section>
  );
}

function Bar({ pct, className }: { pct: number; className: string }) {
  return (
    <div className="mt-1 h-1.5 w-24 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
      <div className={"h-full rounded-full " + className} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** Looks like a button inside a mock screen, but isn't one. */
function MockButton({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span aria-hidden="true" className={"inline-flex items-center rounded-lg px-4 py-2 text-xs font-semibold " + className}>
      {children}
    </span>
  );
}

/* ---------- Mock screens ---------- */

const HeroPreview = (
  <div className={panel} role="figure" aria-label="Example screen: portfolio overview">
    <div className={panelHead + " bg-slate-50/80"}>
      <div className="flex items-center gap-2">
        <span className="h-2.5 w-2.5 rounded-full bg-[#063729]" aria-hidden="true" />
        <span className="text-xs font-semibold text-slate-800">Zulu Fund · Portfolio command</span>
      </div>
      <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-800">
        Demonstration data
      </span>
    </div>
    <div className="space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Active loan portfolio</p>
          <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight text-slate-900 sm:text-4xl">$18.4M</p>
        </div>
        <span className="rounded-md bg-[#D1FAE5] px-2.5 py-1 text-xs font-semibold text-[#063729]">94.2% on-time repayment</span>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className={tile}>
          <p className="text-xs font-medium text-slate-500">Application pipeline</p>
          <div className="mt-2 flex items-baseline gap-3">
            <span className="text-xl font-bold tabular-nums text-slate-900">14</span>
            <span className="text-xs text-slate-600">In review</span>
          </div>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="text-xl font-bold tabular-nums text-[#0A4D3A]">6</span>
            <span className="text-xs text-slate-600">Appraisal</span>
          </div>
        </div>
        <div className={tile}>
          <p className="text-xs font-medium text-slate-500">Staged disbursements</p>
          <p className="mt-2 text-xl font-bold tabular-nums text-slate-900">$4.2M</p>
          <p className="mt-1 text-xs text-slate-600">Released across 18 milestones</p>
        </div>
        <div className={tile}>
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-500">Repayment health</span>
            <span className="font-semibold tabular-nums text-[#063729]">94.2%</span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
            <div className="h-full rounded-full bg-[#10B981]" style={{ width: "94.2%" }} />
          </div>
          <p className="mt-2 text-[11px] text-slate-500">38 active facilities current</p>
        </div>
        <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 p-4">
          <p className="text-xs font-medium text-amber-900">Risk monitoring</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="text-xl font-bold tabular-nums text-amber-900">2</span>
            <span className="rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Watchlist</span>
          </div>
          <p className="mt-1.5 text-[11px] text-amber-800/80">Assigned follow-up active</p>
        </div>
      </div>
    </div>
  </div>
);

const APPLICATIONS = [
  ["Awash Agro-Processing PLC", "Project financing · $1,250,000 · Applied Oct 14", "Docs: 6/6 verified", 100, "bg-[#10B981]", "Ready for appraisal", "bg-[#D1FAE5] text-[#063729]"],
  ["Rift Valley Cold Storage", "Working capital · $480,000 · Applied Oct 16", "Docs: 4/6 pending", 66, "bg-amber-400", "In review", "border border-amber-200 bg-amber-50 text-amber-800"],
  ["Selamawi Textile & Garment", "Equipment lease · $320,000 · Applied Oct 18", "Docs: 5/6 verified", 83, "bg-[#0A4D3A]", "Screening", "bg-slate-100 text-slate-700"],
] as const;

const ApplicationsPreview = (
  <>
    <div className={panelHead}>
      <span className="text-xs font-semibold text-slate-800">Active applications queue</span>
      <span className="text-xs text-slate-500">14 total · 4 new today</span>
    </div>
    <div className="divide-y divide-slate-100">
      {APPLICATIONS.map(([name, meta, docs, pct, bar, status, chip]) => (
        <div key={name} className="flex flex-wrap items-center justify-between gap-4 p-4 sm:px-5">
          <div>
            <p className="text-sm font-semibold text-slate-900">{name}</p>
            <p className="mt-0.5 text-xs text-slate-500">{meta}</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="block text-[11px] font-medium text-slate-500">{docs}</span>
              <Bar pct={pct} className={bar} />
            </div>
            <span className={"rounded-full px-2.5 py-1 text-xs font-semibold " + chip}>{status}</span>
          </div>
        </div>
      ))}
    </div>
  </>
);

const AppraisalPreview = (
  <>
    <div className={panelHead}>
      <span className="text-xs font-semibold text-slate-800">Appraisal evidence · Awash Agro-Processing</span>
      <span className={mintChip}>Appraisal in progress</span>
    </div>
    <div className="space-y-4 p-5">
      <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">Comparable project & property valuations</div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Bishoftu Industrial Warehouse (4.2 km)</p>
          <p className="mt-0.5 text-xs text-slate-500">Valued Aug 12, 2024 · Independent surveyor</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold tabular-nums text-slate-900">$1,420,000</p>
          <span className="mt-1 inline-block rounded bg-[#D1FAE5] px-2 py-0.5 text-[11px] font-semibold text-[#063729]">Verified · Current</span>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/40 p-4">
        <div>
          <p className="text-sm font-semibold text-slate-900">Adama Processing Plant (18.5 km)</p>
          <p className="mt-0.5 text-xs text-slate-600">Valued Jan 04, 2024 · 9 months old</p>
        </div>
        <div className="text-right">
          <p className="text-sm font-bold tabular-nums text-slate-900">$1,180,000</p>
          <span className="mt-1 inline-block rounded bg-amber-100 px-2 py-0.5 text-[11px] font-semibold text-amber-800">Flagged stale (&gt;6 mo)</span>
        </div>
      </div>
    </div>
  </>
);

const DecisionsPreview = (
  <>
    <div className={panelHead}>
      <span className="text-xs font-semibold text-slate-800">Credit committee decision gate</span>
      <span className={mintChip}>Appraisal gate: Passed</span>
    </div>
    <div className="space-y-5 p-5 sm:p-6">
      <dl className="grid grid-cols-3 gap-3 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5 text-center">
        {[
          ["Appraisal status", "Done", "text-[#063729]"],
          ["Supporting docs", "6 / 6 verified", "text-slate-900"],
          ["Facility amount", "$1,250,000", "text-slate-900"],
        ].map(([k, v, c]) => (
          <div key={k}>
            <dt className="text-[11px] text-slate-500">{k}</dt>
            <dd className={"mt-0.5 text-sm font-bold tabular-nums " + c}>{v}</dd>
          </div>
        ))}
      </dl>
      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-semibold text-slate-700">Committee decision note</p>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          “Collateral coverage verified at 1.35x. Cash-flow projections support 12-month grace period followed by 48-month amortization.”
        </p>
        <p className="mt-2 text-[11px] text-slate-400">Recorded by: Dawit Mekonnen · Senior Credit Officer</p>
      </div>
      <div className="flex flex-wrap items-center gap-3 pt-1">
        <MockButton className="bg-[#063729] text-white">Approve facility</MockButton>
        <MockButton className="border border-slate-200 bg-white text-slate-700">Request more info</MockButton>
        <MockButton className="ml-auto border border-red-200 bg-white text-red-700">Decline</MockButton>
      </div>
    </div>
  </>
);

const MILESTONES = [
  ["Milestone 1: Site preparation & civil works", "Verified Sep 02, 2024", "$400,000", true],
  ["Milestone 2: Machinery procurement", "Verified Oct 10, 2024", "$350,000", true],
  ["Milestone 3: Commissioning & operations", "Awaiting site inspection", "$500,000", false],
] as const;

const DisbursementPreview = (
  <>
    <div className={panelHead}>
      <span className="text-xs font-semibold text-slate-800">Staged disbursement schedule</span>
      <span className="text-xs font-semibold tabular-nums text-[#063729]">$750,000 / $1,250,000 released</span>
    </div>
    <div className="space-y-5 p-5 sm:p-6">
      <div>
        <div className="mb-2 flex flex-wrap justify-between gap-2 text-xs font-medium text-slate-600">
          <span>Total approved funding</span>
          <span className="tabular-nums">60% disbursed · $500,000 remaining</span>
        </div>
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div className="h-full w-[60%] rounded-full bg-[#063729]" />
        </div>
      </div>
      <div className="space-y-3">
        {MILESTONES.map(([title, sub, amt, done], i) => (
          <div
            key={title}
            className={
              "flex items-center justify-between gap-3 rounded-xl p-3.5 " +
              (done ? "border border-slate-200" : "border border-dashed border-slate-300 bg-slate-50/70")
            }
          >
            <div className="flex items-center gap-3">
              <span
                className={
                  "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold " +
                  (done ? "bg-[#D1FAE5] text-[#063729]" : "bg-slate-200 text-slate-600")
                }
                aria-hidden="true"
              >
                {done ? "✓" : i + 1}
              </span>
              <div>
                <p className={"text-sm font-semibold " + (done ? "text-slate-900" : "text-slate-700")}>{title}</p>
                <p className="text-xs text-slate-500">{sub}</p>
              </div>
            </div>
            <span className={"text-sm tabular-nums " + (done ? "font-bold text-slate-900" : "font-semibold text-slate-500")}>{amt}</span>
          </div>
        ))}
      </div>
    </div>
  </>
);

const RiskPreview = (
  <>
    <div className={panelHead}>
      <span className="text-xs font-semibold text-slate-800">Early warning & watchlist</span>
      <div className="flex items-center gap-2 text-[11px] font-semibold">
        <span className="rounded bg-[#D1FAE5] px-2 py-0.5 text-[#063729]">36 Green</span>
        <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">1 Amber</span>
        <span className="rounded bg-red-100 px-2 py-0.5 text-red-800">1 Red</span>
      </div>
    </div>
    <div className="divide-y divide-slate-100">
      <div className="space-y-2 p-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" aria-hidden="true" />
            <span className="text-sm font-semibold text-slate-900">Kaffa Coffee Roasters</span>
          </div>
          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-amber-800">Amber · Score 62/100</span>
        </div>
        <p className="text-xs text-slate-600">1 missed payment (14 days overdue) · Next action: Site visit scheduled with Hana T.</p>
      </div>
      <div className="space-y-2 bg-red-50/30 p-4 sm:px-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-600" aria-hidden="true" />
            <span className="text-sm font-semibold text-slate-900">Dire Dawa Logistics</span>
          </div>
          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-red-800">Red · Score 34/100</span>
        </div>
        <p className="text-xs text-slate-600">2+ missed payments · Next action: Restructuring review assigned to Credit Committee</p>
      </div>
    </div>
  </>
);

const DevelopmentPreview = (
  <>
    <div className={panelHead}>
      <span className="text-xs font-semibold text-slate-800">Configurable facility structures</span>
      <span className="text-xs text-slate-500">Project & SME lending</span>
    </div>
    <div className="space-y-5 p-5 sm:p-6">
      <div className="grid grid-cols-2 gap-4">
        <div className={tile}>
          <p className="text-xs font-medium text-slate-500">Grace period</p>
          <p className="mt-1 text-base font-bold text-slate-900">12 months interest-only</p>
          <p className="mt-1 text-[11px] text-slate-500">Amortizing over remaining 48 mo</p>
        </div>
        <div className={tile}>
          <p className="text-xs font-medium text-slate-500">Disbursement mode</p>
          <p className="mt-1 text-base font-bold text-slate-900">Milestone-verified</p>
          <p className="mt-1 text-[11px] text-slate-500">Configurable rates & terms</p>
        </div>
      </div>
      <div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Supported priority sectors</p>
        <div className="flex flex-wrap gap-2">
          {["Commercial agriculture", "Agro-processing", "Manufacturing", "Mining", "SMEs"].map((s) => (
            <span key={s} className="rounded-lg border border-[#063729]/15 bg-[#F6FAF8] px-3 py-1.5 text-xs font-semibold text-[#063729]">
              {s}
            </span>
          ))}
        </div>
      </div>
    </div>
  </>
);

/* ---------- Page ---------- */

export default function FeaturesPage() {
  return (
    <div className="bg-white text-slate-900 selection:bg-[#D1FAE5] selection:text-[#063729]">
      {/* Hero */}
      <section
        className="relative overflow-hidden border-b border-slate-200 bg-[#F6FAF8]"
        style={{
          backgroundImage:
            "linear-gradient(to right, rgba(6,55,41,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(6,55,41,0.04) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:gap-10 lg:px-8 lg:py-24">
          <div className="space-y-6 lg:col-span-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/20 bg-[#D1FAE5]/80 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#063729]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
              Intelligent lending operations
            </div>
            <h1 className="font-display text-4xl font-medium leading-[1.12] tracking-tight text-slate-900 sm:text-5xl lg:text-[52px]">
              Everything You Need to Manage Lending in One Platform.
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-slate-600">
              Simplify loan applications, financial assessments, lending decisions, fund disbursements, and ongoing risk
              monitoring with Zulu Fund.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <a
                href="#applications"
                className="inline-flex items-center justify-center rounded-lg bg-[#063729] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#0A4D3A]"
              >
                Explore Zulu Fund
              </a>
              <Link
                href="/how-it-works"
                className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition-all hover:border-slate-300 hover:bg-slate-50"
              >
                How It Works
              </Link>
            </div>
          </div>
          <div className="lg:col-span-6">{HeroPreview}</div>
        </div>
      </section>

      {/* Sticky section nav, sits under the global sticky header */}
      <nav aria-label="Core features" className="sticky top-[61px] z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 overflow-x-auto py-3 text-sm font-medium text-slate-600 [scrollbar-width:none] sm:gap-6 [&::-webkit-scrollbar]:hidden">
            {SECTIONS.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="whitespace-nowrap rounded-md px-3 py-1.5 transition-colors hover:bg-[#F6FAF8] hover:text-[#063729]"
              >
                {s.label}
              </a>
            ))}
          </div>
        </div>
      </nav>

      <Feature
        id="applications"
        kicker="01 · Loan application management"
        title="Manage Every Application in One Place."
        body="Replace scattered spreadsheets and email threads with a structured intake pipeline built for commercial and development credit teams."
        points={[
          "Digital loan applications with structured borrower profiles",
          "Document collection and verification checklists",
          "Real-time application progress tracking across stages",
          "Centralized applicant information and credit history",
        ]}
        preview={ApplicationsPreview}
      />
      <Feature
        id="appraisal"
        kicker="02 · Appraisal and due diligence"
        title="Make Better Decisions with Reliable Evidence."
        body="Every valuation and comparable sale is timestamped and verified so credit committees never rely on outdated collateral assumptions."
        points={[
          "Structured financial assessments and cash-flow ratios",
          "Comparable property and project valuations with distance",
          "Automatic stale evidence alerts for valuations >6 months old",
          "Collateral assessment & appraisal completion tracking",
        ]}
        preview={AppraisalPreview}
        reverse
        tinted
      />
      <Feature
        id="decisions"
        kicker="03 · Lending decisions"
        title="Make Every Lending Decision Accountable."
        body="Enforce governance with a mandatory appraisal gate and permanent, auditable decision records tied to responsible credit officers."
        points={[
          "Approve or decline applications with structured rationale",
          "Request additional information directly from applicants",
          "Mandatory appraisal completion gate before final sign-off",
          "Written decision records with date and responsible staff",
        ]}
        preview={DecisionsPreview}
      />
      <Feature
        id="disbursement"
        kicker="04 · Staged disbursement"
        title="Release Funding as Projects Progress."
        body="Protect capital by tying every tranche to verified project milestones rather than releasing the full facility upfront."
        points={[
          "Milestone-based disbursement tranches",
          "Project progress verification before fund release",
          "Approved funding schedules and remaining balances",
          "Complete disbursement history and audit trail",
        ]}
        preview={DisbursementPreview}
        reverse
        tinted
      />
      <Feature
        id="risk-monitoring"
        kicker="05 · Risk monitoring and early warning"
        title="Identify Lending Risks Before They Escalate."
        body="Monitor portfolio health with transparent, explainable risk scores and structured follow-up actions when repayments slip."
        points={[
          "Loan watchlists (Green / Amber / Red)",
          "Explainable risk scores with clear contributing factors",
          "Missed payment tracking (1 missed → Amber, 2+ → Red)",
          "Assigned follow-up actions and named next steps",
        ]}
        preview={RiskPreview}
      />
      <Feature
        id="development-lending"
        kicker="06 · Development and project financing"
        title="Built for Development Lending."
        body="Support lending operations for projects and businesses that require flexible financing structures and milestone-based funding."
        points={["Project and investment financing", "Working capital financing", "SME financing", "Lease & idea financing"]}
        preview={DevelopmentPreview}
        reverse
        tinted
      />

      {/* CTA */}
      <section className="bg-white py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-col items-start justify-between gap-8 rounded-3xl bg-[#063729] px-8 py-12 shadow-sm sm:px-12 sm:py-16 lg:flex-row lg:items-center"
            style={{
              backgroundImage:
                "linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)",
              backgroundSize: "40px 40px",
            }}
          >
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">Open the working product</h2>
              <p className="text-base leading-relaxed text-[#D1FAE5]/85">
                Sign in to applications, appraisals, the loan book and early warning, on fictional seed data.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-3.5">
              <Link
                href="/login"
                className="inline-flex items-center gap-2 rounded-lg bg-[#D1FAE5] px-6 py-3 text-sm font-semibold text-[#063729] transition-colors hover:bg-white"
              >
                Open Zulu Fund →
              </Link>
              <Link
                href="/how-it-works"
                className="inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#0A4D3A]/80 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0A4D3A]"
              >
                How it works →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
