import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { StagePills } from "./StagePills";

/*
 * How it works, built from the Stitch design (node 3b16fa31…).
 * Header and footer come from the global <Nav>; this page owns hero → six stages → CTA.
 * Palette from the design: forest #063729, teal #0A4D3A, mint #F6FAF8, line #E2EBE7,
 * emerald #10B981, emerald-bg #ECFDF5. All figures in the mock cards are fictional.
 */

export const metadata: Metadata = {
  title: "How it works | Zulu Fund",
  description: "Application, review, appraisal, decision, staged disbursement and supervision: each lending step visible and checkable on one file.",
};

const STAGES = [
  { id: "stage-01", n: "01", label: "Application" },
  { id: "stage-02", n: "02", label: "Preliminary review" },
  { id: "stage-03", n: "03", label: "Appraisal" },
  { id: "stage-04", n: "04", label: "Decision" },
  { id: "stage-05", n: "05", label: "Staged disbursement" },
  { id: "stage-06", n: "06", label: "Supervision" },
] as const;

const card =
  "rounded-2xl border border-[#E2EBE7] bg-white p-6 shadow-[0_1px_2px_0_rgba(6,55,41,0.04),0_4px_16px_-2px_rgba(6,55,41,0.05)] transition-shadow hover:shadow-[0_4px_12px_0_rgba(6,55,41,0.06),0_12px_28px_-4px_rgba(6,55,41,0.08)] sm:p-8";
const tile = "rounded-xl border border-[#E2EBE7] bg-[#F6FAF8]";
const eyebrow = "text-xs font-semibold uppercase tracking-wider text-slate-400";
const okChip = "rounded-md bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-semibold text-[#0A4D3A]";
const warnChip = "rounded-md border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700";

function Stage({
  id,
  n,
  kicker,
  title,
  body,
  mock,
  reverse = false,
}: {
  id: string;
  n: string;
  kicker: string;
  title: string;
  body: string;
  mock: ReactNode;
  reverse?: boolean;
}) {
  return (
    <article id={id} className="grid scroll-mt-24 grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
      <div className={"space-y-4 lg:col-span-5 " + (reverse ? "lg:order-2" : "")}>
        <div className="inline-flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#063729] text-xs font-semibold tabular-nums text-white">
            {n}
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#0A4D3A]">{kicker}</span>
        </div>
        <h2 className="font-display text-3xl font-medium tracking-tight text-[#063729] sm:text-4xl">{title}</h2>
        <p className="text-base leading-relaxed text-slate-600 sm:text-lg">{body}</p>
      </div>
      <div className={"lg:col-span-7 " + (reverse ? "lg:order-1" : "")}>
        <div className={card} aria-label={`Example screen: ${title}`} role="figure">
          {mock}
        </div>
      </div>
    </article>
  );
}

function CardHead({ label, title, aside }: { label: string; title: string; aside: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2EBE7] pb-5">
      <div>
        <span className={eyebrow}>{label}</span>
        <h3 className="mt-0.5 text-base font-semibold text-slate-900">{title}</h3>
      </div>
      {aside}
    </div>
  );
}

/** Looks like a button inside a mock screen, but isn't one. */
function MockButton({ children, className }: { children: ReactNode; className: string }) {
  return (
    <span aria-hidden="true" className={"inline-flex items-center justify-center rounded-lg text-xs font-semibold " + className}>
      {children}
    </span>
  );
}

const Check = () => (
  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#10B981] text-xs text-white" aria-hidden="true">
    ✓
  </span>
);

/* ---------- Mock screens ---------- */

const ApplicationMock = (
  <>
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E2EBE7] pb-5">
      <div>
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs text-slate-400">FILE #ZF-2025-041</span>
          <span className="rounded-full border border-emerald-200 bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-medium text-[#0A4D3A]">
            Submitted
          </span>
        </div>
        <h3 className="mt-1 text-base font-semibold text-slate-900">Awash Agro-Processing Expansion</h3>
      </div>
      <div className="text-right">
        <span className="block text-xs text-slate-500">Requested facility</span>
        <span className="text-base font-semibold tabular-nums text-[#063729]">$1,250,000 USD</span>
      </div>
    </div>
    <dl className="grid grid-cols-2 gap-4 border-b border-[#E2EBE7] py-4 text-xs sm:grid-cols-3">
      {[
        ["Sector", "Agri-Industrial"],
        ["Promoter", "Selamawit Bekele"],
        ["Milestones", "3 defined"],
      ].map(([k, v]) => (
        <div key={k}>
          <dt className="text-slate-400">{k}</dt>
          <dd className="font-medium tabular-nums text-slate-800">{v}</dd>
        </div>
      ))}
    </dl>
    <div className="space-y-2.5 pt-5">
      <div className={eyebrow + " mb-3"}>Project file checklist</div>
      {[
        "Feasibility study & 5-yr projections",
        "Commercial registration & tax clearance",
        "Collateral title deed (Bole Industrial)",
      ].map((doc) => (
        <div key={doc} className={tile + " flex items-center justify-between p-3"}>
          <div className="flex items-center gap-3">
            <Check />
            <span className="text-sm font-medium text-slate-800">{doc}</span>
          </div>
          <span className="text-xs font-medium text-[#0A4D3A]">Verified</span>
        </div>
      ))}
    </div>
  </>
);

const ReviewMock = (
  <>
    <CardHead
      label="Policy & completeness gate"
      title="Preliminary review queue"
      aside={
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
          1 item chased
        </span>
      }
    />
    <div className="space-y-3 py-5">
      {[
        ["Sector eligibility (Agri-Industrial)", "Pass", okChip],
        ["Minimum equity contribution (≥ 25%)", "32% · Pass", okChip],
        ["Audited financials (FY2024)", "Missing", warnChip],
      ].map(([rule, result, cls]) => (
        <div key={rule} className="flex items-center justify-between gap-3 text-sm">
          <span className="text-slate-600">{rule}</span>
          <span className={cls + " shrink-0 tabular-nums"}>{result}</span>
        </div>
      ))}
    </div>
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-200/80 bg-amber-50/70 p-4 sm:flex-row sm:items-center">
      <div>
        <p className="text-xs font-semibold text-amber-900">Document chase sent to promoter</p>
        <p className="mt-0.5 text-xs text-amber-700">Requested signed FY2024 audit report · Due in 48h</p>
      </div>
      <MockButton className="shrink-0 border border-amber-200 bg-white px-3 py-1.5 text-amber-900 shadow-sm">
        Send reminder
      </MockButton>
    </div>
  </>
);

const AppraisalMock = (
  <>
    <CardHead
      label="Appraisal & comps valuation"
      title="Collateral & site diligence"
      aside={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-700">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-500" aria-hidden="true" />
          Stale comp flagged
        </span>
      }
    />
    <div className="grid grid-cols-2 gap-3 border-b border-[#E2EBE7] py-5 sm:grid-cols-4">
      {[
        ["Site visit", "Completed"],
        ["Financial model", "Verified"],
        ["Promoter KYC", "Cleared"],
        ["ESIA", "Cat B · Pass"],
      ].map(([k, v]) => (
        <div key={k} className={tile + " p-3"}>
          <span className="block text-[11px] text-slate-500">{k}</span>
          <span className="mt-0.5 block text-xs font-semibold text-[#0A4D3A]">{v}</span>
        </div>
      ))}
    </div>
    <div className="space-y-2.5 pt-5">
      <div className={eyebrow}>Comparable evidence</div>
      <div className="flex items-center justify-between rounded-xl border border-[#E2EBE7] p-3 text-sm">
        <div>
          <span className="font-medium text-slate-800">Comp #1 · Bole Warehouse Plot</span>
          <span className="block text-xs text-slate-400">Valued 2 months ago</span>
        </div>
        <span className="font-semibold tabular-nums text-slate-900">$1,820,000</span>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/40 p-3 text-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-slate-800">Comp #2 · Akaki Industrial Lot</span>
            <span className="rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700">14 mo old</span>
          </div>
          <span className="block text-xs text-rose-600">Exceeds 12-month freshness threshold</span>
        </div>
        <span className="font-semibold tabular-nums text-slate-500 line-through">$1,650,000</span>
      </div>
    </div>
  </>
);

const DecisionMock = (
  <>
    <CardHead
      label="Credit committee workspace"
      title="Credit decision sizer"
      aside={
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#0A4D3A]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" aria-hidden="true" />
          Appraisal: Done
        </span>
      }
    />
    <dl className="grid grid-cols-3 gap-4 border-b border-[#E2EBE7] py-5">
      {[
        ["Recommended size", "$1,200,000", "text-[#063729]"],
        ["Projected DSCR", "1.48x", "text-slate-900"],
        ["LTV ratio", "65.9%", "text-slate-900"],
      ].map(([k, v, c]) => (
        <div key={k}>
          <dt className="block text-xs text-slate-500">{k}</dt>
          <dd className={"text-lg font-semibold tabular-nums " + c}>{v}</dd>
        </div>
      ))}
    </dl>
    <div className="py-4">
      <span className="mb-1.5 block text-xs font-semibold text-slate-500">Committee decision note</span>
      <div className={tile + " p-3 text-xs leading-relaxed text-slate-700"}>
        Approved at $1.20M USD across 3 verified milestones. Fresh Comp #1 supports 65.9% LTV.
      </div>
    </div>
    <div className="flex flex-wrap items-center gap-3 pt-2">
      <MockButton className="flex-1 bg-[#063729] px-5 py-2.5 text-white shadow-sm sm:flex-none">Approve facility</MockButton>
      <MockButton className="border border-[#E2EBE7] bg-white px-4 py-2.5 text-slate-700">Request info</MockButton>
      <MockButton className="border border-rose-200 bg-white px-4 py-2.5 text-rose-700">Decline</MockButton>
    </div>
  </>
);

const DisbursementMock = (
  <>
    <CardHead
      label="Loan book & tranches"
      title="Disbursement schedule"
      aside={
        <div className="text-right">
          <span className="block text-xs text-slate-500">Disbursed to date</span>
          <span className="text-sm font-semibold tabular-nums text-[#063729]">$400,000 / $1,200,000</span>
        </div>
      }
    />
    <div className="py-5">
      <div className="flex h-2.5 w-full overflow-hidden rounded-full border border-[#E2EBE7] bg-[#F6FAF8]" aria-hidden="true">
        <div className="h-full w-1/3 bg-[#10B981]" />
        <div className="h-full w-1/3 bg-emerald-200" />
      </div>
    </div>
    <div className="space-y-3">
      <div className={tile + " flex items-center justify-between p-3.5"}>
        <div>
          <span className="text-sm font-semibold text-slate-900">Tranche 1 · Civil works</span>
          <span className="block text-xs text-slate-500">Released Mar 12, 2025</span>
        </div>
        <div className="text-right">
          <span className="block text-sm font-semibold tabular-nums text-slate-900">$400,000</span>
          <span className="text-[11px] font-semibold text-[#0A4D3A]">Disbursed</span>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-emerald-200 bg-white p-3.5">
        <div>
          <span className="text-sm font-semibold text-slate-900">Tranche 2 · Machinery import</span>
          <span className="block text-xs text-slate-500">Inspection report uploaded</span>
        </div>
        <div className="text-right">
          <span className="block text-sm font-semibold tabular-nums text-slate-900">$450,000</span>
          <span className="rounded bg-[#ECFDF5] px-2 py-0.5 text-[11px] font-semibold text-emerald-700">Milestone verified</span>
        </div>
      </div>
      <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50 p-3.5 opacity-75">
        <div>
          <span className="text-sm font-semibold text-slate-700">Tranche 3 · Commissioning</span>
          <span className="block text-xs text-slate-400">Awaiting Tranche 2 completion</span>
        </div>
        <div className="text-right">
          <span className="block text-sm font-semibold tabular-nums text-slate-600">$350,000</span>
          <span className="text-[11px] font-medium text-slate-500">Locked</span>
        </div>
      </div>
    </div>
  </>
);

const SupervisionMock = (
  <>
    <CardHead
      label="Early warning telemetry"
      title="Portfolio supervision"
      aside={
        <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
          1 active alert
        </span>
      }
    />
    <div className="grid grid-cols-2 gap-4 border-b border-[#E2EBE7] py-5">
      <div className={tile + " p-3.5"}>
        <span className="block text-xs text-slate-500">Current DSCR</span>
        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-xl font-semibold tabular-nums text-amber-700">1.12x</span>
          <span className="text-[11px] font-medium text-amber-600">Watch (&lt;1.20x)</span>
        </div>
      </div>
      <div className={tile + " p-3.5"}>
        <span className="block text-xs text-slate-500">Repayment status</span>
        <div className="mt-1 flex flex-wrap items-baseline gap-2">
          <span className="text-xl font-semibold text-[#0A4D3A]">Current</span>
          <span className="text-[11px] font-medium tabular-nums text-slate-500">0 DPD</span>
        </div>
      </div>
    </div>
    <div className="pt-5">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-amber-200 bg-amber-50/80 p-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
            <span className="text-xs font-semibold text-amber-950">Next action: Schedule Q2 cashflow review</span>
          </div>
          <p className="text-xs text-amber-800">Owner: Dawit T. (Credit Officer) · Due within 5 business days</p>
        </div>
        <MockButton className="shrink-0 bg-[#063729] px-3.5 py-2 text-white">Log action</MockButton>
      </div>
    </div>
  </>
);

/* ---------- Page ---------- */

export default function HowItWorksPage() {
  return (
    <div className="scroll-smooth bg-[#F6FAF8] text-slate-900 selection:bg-[#10B981]/20 selection:text-[#063729]">
      {/* Hero */}
      <section
        className="border-b border-[#0A4D3A]/40 pb-20 pt-28 text-white sm:pt-32 lg:pb-24 lg:pt-36"
        style={{
          backgroundColor: "#063729",
          backgroundImage:
            "radial-gradient(circle at 75% 15%, rgba(16,185,129,0.14) 0%, rgba(10,77,58,0.25) 38%, transparent 70%), linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)",
          backgroundSize: "100% 100%, 48px 48px, 48px 48px",
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#10B981] motion-reduce:animate-none" aria-hidden="true" />
              Lending operations
            </div>
            <h1 className="mb-6 font-display text-4xl font-medium tracking-tight text-white sm:text-5xl lg:text-6xl">
              How it works
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-emerald-100/80 sm:text-xl">
              Application → appraisal → decision → staged disbursement → supervision. Each step is visible, checkable,
              and on the same file.
            </p>
          </div>
          <div className="mt-14 border-t border-white/10 pt-8">
            <StagePills stages={STAGES} />
          </div>
        </div>
      </section>

      {/* Lifecycle walkthrough */}
      <section className="py-20 lg:py-28">
        <div className="mx-auto max-w-7xl space-y-24 px-4 sm:px-6 lg:space-y-32 lg:px-8">
          <Stage
            id="stage-01"
            n="01"
            kicker="Intake & origination"
            title="Application"
            body="A promoter submits a project file: feasibility, projections, registration, tax clearance and collateral. Zulu Fund records sector, project name and milestones."
            mock={ApplicationMock}
          />
          <Stage
            id="stage-02"
            n="02"
            kicker="Policy screening"
            title="Preliminary review"
            body="Credit analysts check the file against product policy. Missing documents are chased from the checklist."
            mock={ReviewMock}
            reverse
          />
          <Stage
            id="stage-03"
            n="03"
            kicker="Field & valuation"
            title="Appraisal & due diligence"
            body="Site visits, financial model checks, promoter background, and ESIA. Valued from comparable evidence, stale comps flagged."
            mock={AppraisalMock}
          />
          <Stage
            id="stage-04"
            n="04"
            kicker="Credit committee"
            title="Decision"
            body="Sizer, rules, appraisal and documents on one screen. Approve, ask for more info, or decline, with a written note. Blocked until appraisal is Done."
            mock={DecisionMock}
            reverse
          />
          <Stage
            id="stage-05"
            n="05"
            kicker="Milestone control"
            title="Staged disbursement"
            body="On approval the loan is booked and disbursed against verified milestones, not all at once."
            mock={DisbursementMock}
          />
          <Stage
            id="stage-06"
            n="06"
            kicker="Continuous monitoring"
            title="Supervision & early warning"
            body="Payments and cover signals are watched continuously. Alerts carry a named next action while there is still time to act."
            mock={SupervisionMock}
            reverse
          />
        </div>
      </section>

      {/* CTA */}
      <section className="pb-20 lg:pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div
            className="flex flex-col justify-between gap-8 rounded-3xl border border-[#0A4D3A]/50 p-8 text-white shadow-[0_1px_2px_0_rgba(6,55,41,0.04),0_4px_16px_-2px_rgba(6,55,41,0.05)] sm:p-12 lg:flex-row lg:items-center lg:p-16"
            style={{
              backgroundColor: "#063729",
              backgroundImage:
                "radial-gradient(circle at 85% 50%, rgba(16,185,129,0.16) 0%, transparent 60%), linear-gradient(to right, rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.045) 1px, transparent 1px)",
              backgroundSize: "100% 100%, 40px 40px, 40px 40px",
            }}
          >
            <div className="max-w-xl space-y-3">
              <h2 className="font-display text-3xl font-medium tracking-tight text-white sm:text-4xl">
                Open the working product
              </h2>
              <p className="text-base leading-relaxed text-emerald-100/80 sm:text-lg">
                Sign in to applications, appraisals, the loan book and early warning.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-4">
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-xl bg-white px-6 py-3 text-sm font-semibold text-[#063729] shadow-sm transition-colors hover:bg-emerald-50"
              >
                Open Zulu Fund →
              </Link>
              <Link
                href="/features"
                className="inline-flex items-center justify-center rounded-xl border border-white/25 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                Features →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
