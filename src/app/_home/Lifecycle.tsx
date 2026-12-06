"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import Link from "next/link";
import { DemoTag, Icon, Pill, type IconName, type Tone } from "./ui";

type Stage = {
  n: string;
  title: string;
  icon: IconName;
  summary: string;
  body: string;
  points: string[];
  preview: ReactNode;
};

function Row({ label, value, tone }: { label: string; value: string; tone: Tone }) {
  return (
    <li className="flex items-center justify-between gap-3 rounded-lg border border-slate-100 bg-white px-3 py-2.5 text-sm">
      <span className="truncate text-slate-700">{label}</span>
      <Pill tone={tone}>{value}</Pill>
    </li>
  );
}

const STAGES: Stage[] = [
  {
    n: "01",
    title: "Application",
    icon: "file",
    summary: "A complete file, checked against a list.",
    body: "Applicants or officers capture the business, the project and the financing request. Required documents are tracked against the product's checklist, so nothing moves on until the file is complete.",
    points: ["Applicant and project details", "Product-specific document checklist", "Completion progress for every file"],
    preview: (
      <ul className="space-y-2">
        <Row label="Business licence" value="Received" tone="green" />
        <Row label="Feasibility study" value="Received" tone="green" />
        <Row label="Collateral title deed" value="Received" tone="green" />
        <Row label="Proof of equity contribution" value="Pending" tone="amber" />
      </ul>
    ),
  },
  {
    n: "02",
    title: "Preliminary Review",
    icon: "search",
    summary: "Policy rules pass or fail on the file.",
    body: "The request is checked against the loan product: amount, term, equity contribution and eligibility. Officers see exactly which rule passes and which needs attention.",
    points: ["Product eligibility rules", "Equity and term limits", "Clear pass or fail per rule"],
    preview: (
      <ul className="space-y-2">
        <Row label="Amount within product limit" value="Pass" tone="green" />
        <Row label="Equity contribution ≥ 25%" value="Pass" tone="green" />
        <Row label="Term within 20 years" value="Pass" tone="green" />
        <Row label="Sector is eligible" value="Pass" tone="green" />
      </ul>
    ),
  },
  {
    n: "03",
    title: "Appraisal",
    icon: "scale",
    summary: "Feasibility, collateral and current evidence.",
    body: "Appraisers assess project feasibility, cash flow and collateral. Comparable valuations carry their age, and anything older than six months is flagged before it reaches a decision.",
    points: ["Financial and feasibility assessment", "Collateral valuation with comparables", "Stale evidence flagged automatically"],
    preview: (
      <ul className="space-y-2">
        <Row label="Debt service cover (DSCR) 1.48x" value="Meets minimum" tone="green" />
        <Row label="Loan-to-value 63%" value="Within limit" tone="green" />
        <Row label="Bole warehouse comp · 2 months" value="Current" tone="green" />
        <Row label="Akaki industrial comp · 14 months" value="Stale" tone="red" />
      </ul>
    ),
  },
  {
    n: "04",
    title: "Decision",
    icon: "gavel",
    summary: "Approve, request information or decline.",
    body: "Decision makers see the whole file in one place: documents, rules and appraisal. Every outcome is recorded with a written note, a date and a name.",
    points: ["Decision readiness at a glance", "Approve, request info or decline", "Notes and audit trail on every decision"],
    preview: (
      <div className="space-y-3">
        <ul className="space-y-2">
          <Row label="Documents verified" value="6 of 6" tone="green" />
          <Row label="Appraisal" value="Complete" tone="green" />
        </ul>
        <div className="flex flex-wrap gap-2">
          <span className="rounded-md bg-[#063729] px-3.5 py-2 text-xs font-semibold text-white">Approve</span>
          <span className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600">Request info</span>
          <span className="rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-600">Decline</span>
        </div>
      </div>
    ),
  },
  {
    n: "05",
    title: "Disbursement",
    icon: "milestone",
    summary: "Funds released against verified milestones.",
    body: "Approved financing is released in tranches. Each milestone is verified before the next tranche goes out, and grace periods are handled in the repayment schedule.",
    points: ["Milestone-based tranches", "Verification before each release", "Grace-aware repayment schedules"],
    preview: (
      <ul className="space-y-2">
        <Row label="Tranche 1 · Land & civil works" value="Disbursed" tone="green" />
        <Row label="Tranche 2 · Plant & machinery" value="Disbursed" tone="green" />
        <Row label="Tranche 3 · Installation" value="Verified" tone="teal" />
        <Row label="Tranche 4 · Commissioning" value="Pending" tone="neutral" />
      </ul>
    ),
  },
  {
    n: "06",
    title: "Supervision",
    icon: "radar",
    summary: "Early warning with a named next action.",
    body: "Repayments are tracked against the schedule. Missed payments move a loan to Amber or Red, with a score that shows its working, an owner and a follow-up action.",
    points: ["Repayment tracking", "Green, Amber and Red watchlist", "Assigned follow-up actions"],
    preview: (
      <ul className="space-y-2">
        <Row label="Selam Edible Oil Plant · 0 missed" value="Green" tone="green" />
        <Row label="Abebe Tesfaye · 1 missed" value="Amber" tone="amber" />
        <Row label="Hanna Garment Workshop · 2 missed" value="Red" tone="red" />
      </ul>
    ),
  },
];

export default function Lifecycle() {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const stage = STAGES[active];

  function onKey(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    const keys: Record<string, number> = {
      ArrowRight: i + 1,
      ArrowDown: i + 1,
      ArrowLeft: i - 1,
      ArrowUp: i - 1,
      Home: 0,
      End: STAGES.length - 1,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = (keys[e.key] + STAGES.length) % STAGES.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  const progress = (active / (STAGES.length - 1)) * 100;

  return (
    <div>
      {/* Stage selector: horizontal on desktop, vertical timeline on mobile */}
      <div className="relative">
        {/* desktop connector */}
        <div className="pointer-events-none absolute left-[8.33%] right-[8.33%] top-6 hidden h-0.5 bg-[#E2EBE7] lg:block" aria-hidden="true">
          <div className="zf-line h-full bg-[#10B981]" style={{ width: `${progress}%` }} />
        </div>
        {/* mobile connector */}
        <div className="pointer-events-none absolute bottom-6 left-[23px] top-6 w-0.5 bg-[#E2EBE7] lg:hidden" aria-hidden="true">
          <div className="zf-line w-full bg-[#10B981]" style={{ height: `${progress}%` }} />
        </div>

        <div role="tablist" aria-label="Lending lifecycle stages" className="relative grid grid-cols-1 gap-1 lg:grid-cols-6 lg:gap-0">
          {STAGES.map((s, i) => {
            const selected = i === active;
            const done = i < active;
            return (
              <button
                key={s.n}
                ref={(el) => {
                  tabs.current[i] = el;
                }}
                role="tab"
                id={`stage-tab-${s.n}`}
                aria-selected={selected}
                aria-controls="stage-panel"
                tabIndex={selected ? 0 : -1}
                onClick={() => setActive(i)}
                onKeyDown={(e) => onKey(e, i)}
                className={`group flex items-center gap-4 rounded-xl px-0 py-1.5 text-left transition-colors lg:flex-col lg:gap-3 lg:px-2 lg:py-0 lg:text-center ${
                  selected ? "" : "hover:bg-[#F6FAF8] lg:hover:bg-transparent"
                }`}
              >
                <span
                  className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border transition-all duration-300 ${
                    selected
                      ? "border-[#063729] bg-[#063729] text-emerald-300 shadow-[0_10px_24px_-8px_rgba(6,55,41,0.55)]"
                      : done
                        ? "border-[#10B981]/40 bg-[#ECFDF5] text-[#0A4D3A]"
                        : "border-[#E2EBE7] bg-white text-slate-500 group-hover:border-[#0A4D3A]/30 group-hover:text-[#0A4D3A]"
                  }`}
                >
                  <Icon name={s.icon} className="h-5 w-5" />
                </span>
                <span className="min-w-0">
                  <span className={`block text-[11px] font-bold tabular-nums tracking-wider ${selected ? "text-[#10B981]" : "text-slate-400"}`}>{s.n}</span>
                  <span className={`block text-[15px] font-semibold ${selected ? "text-slate-900" : "text-slate-600"}`}>{s.title}</span>
                  <span className="block text-xs text-slate-500 lg:hidden">{s.summary}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Stage detail */}
      <div
        id="stage-panel"
        role="tabpanel"
        aria-labelledby={`stage-tab-${stage.n}`}
        tabIndex={0}
        className="mt-8 grid grid-cols-1 gap-6 rounded-3xl border border-[#E2EBE7] bg-white p-5 shadow-[0_20px_50px_-30px_rgba(6,55,41,0.35)] sm:p-8 lg:mt-12 lg:grid-cols-2 lg:gap-10 lg:p-10"
      >
        <div key={`t-${stage.n}`} className="animate-zf-swap motion-reduce:animate-none">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#10B981]">Stage {stage.n}</p>
          <h3 className="mt-2 font-display text-2xl font-medium tracking-tight text-slate-900 sm:text-3xl">{stage.title}</h3>
          <p className="mt-3 leading-relaxed text-slate-600">{stage.body}</p>
          <ul className="mt-5 space-y-2.5">
            {stage.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-sm font-medium text-slate-800">
                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#D1FAE5] text-[#0A4D3A]">
                  <Icon name="check" className="h-3 w-3" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <Link
            href={`/how-it-works#stage-${stage.n}`}
            className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A4D3A] underline-offset-4 hover:underline"
          >
            Read more about this stage <Icon name="arrow" className="h-4 w-4" strokeWidth={2} />
          </Link>
        </div>
        <div key={`p-${stage.n}`} className="animate-zf-swap rounded-2xl border border-[#E2EBE7] bg-[#F6FAF8] p-4 [animation-delay:60ms] motion-reduce:animate-none sm:p-5" aria-hidden="true">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <Icon name={stage.icon} className="h-4 w-4 text-[#0A4D3A]" />
              {stage.title} · ZT-1001 Abebe Flour Mill
            </p>
            <DemoTag />
          </div>
          {stage.preview}
        </div>
      </div>
    </div>
  );
}
