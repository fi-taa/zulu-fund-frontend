import type { ReactNode } from "react";
import { Bar, DemoTag, Dot, Icon, Pill, type IconName, type Tone } from "./ui";

/*
 * Product previews for the homepage. Each one mirrors a real Zulu Fund screen
 * (dashboard, applications, appraisals, decision panel, milestones, loan book,
 * early warning). Every name and figure is fictional demo data, and each
 * preview says so with <DemoTag>.
 */

/* ---------------- Hero dashboard ---------------- */

const SIDEBAR: [IconName, string][] = [
  ["grid", "Dashboard"],
  ["file", "Applications"],
  ["scale", "Appraisals"],
  ["milestone", "Disbursement"],
  ["book", "Loan book"],
  ["radar", "Early warning"],
];

function Kpi({ label, value, sub, children }: { label: string; value: string; sub: string; children?: ReactNode }) {
  return (
    <div className="rounded-xl border border-[#E2EBE7] bg-white p-3 sm:p-3.5">
      <p className="text-[11px] font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold tabular-nums tracking-tight text-slate-900 sm:text-xl">{value}</p>
      <p className="mt-0.5 text-[11px] text-slate-500">{sub}</p>
      {children}
    </div>
  );
}

export function HeroDashboard() {
  const statuses: [string, number, string][] = [
    ["In preliminary review", 5, "bg-slate-400"],
    ["Awaiting appraisal", 4, "bg-[#10B981]"],
    ["Ready for decision", 3, "bg-[#0A4D3A]"],
    ["Information requested", 2, "bg-amber-400"],
  ];
  const total = statuses.reduce((s, [, n]) => s + n, 0);
  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/20 bg-[#F6FAF8] text-slate-900 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.6)] ring-1 ring-black/5"
      role="img"
      aria-label="Zulu Fund portfolio dashboard preview with demo data: loan portfolio summary, pending applications by status, disbursement progress, repayment monitoring and risk indicators."
    >
      {/* window chrome */}
      <div className="flex items-center gap-3 border-b border-[#E2EBE7] bg-white px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
          <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
        </span>
        <span className="truncate text-xs font-medium text-slate-500">Zulu Fund · Portfolio overview</span>
        <span className="ml-auto"><DemoTag /></span>
      </div>

      <div className="flex">
        {/* slim sidebar */}
        <div className="hidden w-[150px] shrink-0 border-r border-[#E2EBE7] bg-white p-2.5 md:block" aria-hidden="true">
          <ul className="space-y-0.5">
            {SIDEBAR.map(([icon, label], i) => (
              <li
                key={label}
                className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium ${
                  i === 0 ? "bg-[#063729] text-white" : "text-slate-600"
                }`}
              >
                <Icon name={icon} className={`h-3.5 w-3.5 ${i === 0 ? "text-emerald-300" : "text-slate-400"}`} />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <div className="min-w-0 flex-1 space-y-3 p-3 sm:p-4" aria-hidden="true">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-slate-900 sm:text-base">Portfolio overview</p>
              <p className="text-[11px] text-slate-500">All figures in ETB · as of 5 Dec 2026</p>
            </div>
            <span className="hidden rounded-md border border-[#E2EBE7] bg-white px-2 py-1 text-[11px] font-medium text-slate-600 sm:inline">This quarter</span>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-2 gap-2 sm:gap-2.5 lg:grid-cols-4">
            <Kpi label="Loan portfolio" value="48.6M" sub="37 active loans" />
            <Kpi label="Pending applications" value="14" sub="3 ready for decision" />
            <Kpi label="Disbursed" value="62%" sub="13.3M of 21.4M approved">
              <Bar value={62} className="mt-2 h-1" />
            </Kpi>
            <Kpi label="On watch" value="6" sub="4 Amber · 2 Red" />
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {/* application statuses */}
            <div className="hidden rounded-xl border border-[#E2EBE7] bg-white p-3.5 sm:block">
              <p className="text-xs font-semibold text-slate-800">Application status</p>
              <div className="mt-2.5 flex h-2 overflow-hidden rounded-full">
                {statuses.map(([k, n, c]) => (
                  <span key={k} className={c} style={{ width: `${(n / total) * 100}%` }} />
                ))}
              </div>
              <ul className="mt-2.5 space-y-1.5">
                {statuses.map(([k, n, c]) => (
                  <li key={k} className="flex items-center gap-2 text-xs text-slate-600">
                    <span className={`h-2 w-2 rounded-sm ${c}`} />
                    <span className="flex-1 truncate">{k}</span>
                    <span className="font-semibold tabular-nums text-slate-900">{n}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* disbursement */}
            <div className="rounded-xl border border-[#E2EBE7] bg-white p-3.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold text-slate-800">Disbursement progress</p>
                <span className="text-[11px] text-slate-500">ZT-1001</span>
              </div>
              <p className="mt-1 truncate text-[11px] text-slate-500">Abebe Flour Mill — teff processing</p>
              <ol className="mt-3 space-y-2">
                {(
                  [
                    ["Civil works", "4.2M", "Disbursed", "green"],
                    ["Machinery", "5.6M", "Disbursed", "green"],
                    ["Commissioning", "2.6M", "Verifying", "amber"],
                  ] as [string, string, string, Tone][]
                ).map(([t, a, s, tone]) => (
                  <li key={t} className="flex items-center gap-2 text-xs">
                    <Dot tone={tone} />
                    <span className="flex-1 truncate text-slate-700">{t}</span>
                    <span className="tabular-nums text-slate-500">{a}</span>
                    <span className={`w-[62px] text-right font-semibold ${tone === "green" ? "text-emerald-700" : "text-amber-700"}`}>{s}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* repayments */}
            <div className="hidden rounded-xl border border-[#E2EBE7] bg-white p-3.5 sm:block">
              <p className="text-xs font-semibold text-slate-800">Repayments · November</p>
              <div className="mt-2.5 flex h-2 overflow-hidden rounded-full bg-slate-100">
                <span className="bg-emerald-500" style={{ width: "81%" }} />
                <span className="bg-slate-300" style={{ width: "11%" }} />
                <span className="bg-rose-500" style={{ width: "8%" }} />
              </div>
              <dl className="mt-2.5 grid grid-cols-3 gap-1 text-center">
                {[
                  ["Paid", "30", "text-emerald-700"],
                  ["Upcoming", "4", "text-slate-700"],
                  ["Missed", "3", "text-rose-600"],
                ].map(([k, v, c]) => (
                  <div key={k} className="rounded-lg bg-[#F6FAF8] py-1.5">
                    <dt className="text-[10px] text-slate-500">{k}</dt>
                    <dd className={`text-sm font-semibold tabular-nums ${c}`}>{v}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* risk */}
            <div className="rounded-xl border border-[#E2EBE7] bg-white p-3.5">
              <p className="text-xs font-semibold text-slate-800">Risk indicators</p>
              <ul className="mt-2.5 space-y-2">
                {(
                  [
                    ["Green", 31, "green"],
                    ["Amber", 4, "amber"],
                    ["Red", 2, "red"],
                  ] as [string, number, Tone][]
                ).map(([k, n, tone]) => (
                  <li key={k} className="flex items-center gap-2 text-xs">
                    <span className="w-12 font-medium text-slate-700">{k}</span>
                    <span className="flex-1"><Bar value={(n / 37) * 100} tone={tone} /></span>
                    <span className="w-5 text-right font-semibold tabular-nums text-slate-900">{n}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Bento visuals ---------------- */

const frame = "rounded-xl border border-[#E2EBE7] bg-white shadow-[0_1px_2px_rgba(6,55,41,0.04)]";

export function ApplicationsVisual() {
  const rows: [string, string, number, Tone, string][] = [
    ["ZT-1001", "Abebe Flour Mill", 6, "green", "Complete"],
    ["ZT-1004", "Selam Edible Oil Plant", 5, "teal", "1 to go"],
    ["ZT-1006", "Meron Metal Works", 3, "amber", "Missing 3"],
  ];
  return (
    <div className={`${frame} overflow-hidden`} aria-hidden="true">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
        <p className="text-xs font-semibold text-slate-800">Application queue</p>
        <DemoTag />
      </div>
      <ul className="divide-y divide-slate-100">
        {rows.map(([id, name, docs, tone, label]) => (
          <li key={id} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1.5 px-4 py-3 sm:grid-cols-[1fr_140px_auto]">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">{name}</p>
              <p className="text-[11px] text-slate-500">{id} · Documents {docs}/6</p>
            </div>
            <div className="order-3 col-span-2 sm:order-none sm:col-span-1">
              <Bar value={(docs / 6) * 100} tone={tone} />
            </div>
            <Pill tone={tone}>{label}</Pill>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap gap-1.5 border-t border-slate-100 bg-[#F6FAF8] px-4 py-2.5">
        {["Business licence", "Feasibility study", "Collateral deed", "Equity proof"].map((d, i) => (
          <span key={d} className="inline-flex items-center gap-1 rounded-md border border-[#E2EBE7] bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600">
            <Icon name={i < 3 ? "check" : "clock"} className={`h-3 w-3 ${i < 3 ? "text-emerald-600" : "text-amber-600"}`} strokeWidth={2.4} />
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}

export function AppraisalVisual() {
  return (
    <div className={`${frame} p-4`} aria-hidden="true">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-800">Financial assessment</p>
        <DemoTag />
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-2">
        {[
          ["Project cost", "ETB 12.4M"],
          ["Equity", "25%"],
          ["DSCR", "1.48x"],
          ["Loan-to-value", "63%"],
        ].map(([k, v]) => (
          <div key={k} className="rounded-lg bg-[#F6FAF8] px-3 py-2">
            <dt className="text-[11px] text-slate-500">{k}</dt>
            <dd className="text-sm font-semibold tabular-nums text-slate-900">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Comparable valuations</p>
      <ul className="mt-1.5 space-y-1.5">
        <li className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 px-3 py-2 text-xs">
          <span className="truncate text-slate-700">Bole warehouse plot · 2 months</span>
          <Pill tone="green">Current</Pill>
        </li>
        <li className="flex items-center justify-between gap-2 rounded-lg border border-rose-100 bg-rose-50/40 px-3 py-2 text-xs">
          <span className="truncate text-slate-700">Akaki industrial lot · 14 months</span>
          <Pill tone="red">Stale</Pill>
        </li>
      </ul>
    </div>
  );
}

export function DecisionVisual() {
  return (
    <div className={`${frame} p-4`} aria-hidden="true">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-900">Abebe Flour Mill</p>
          <p className="text-[11px] text-slate-500">ZT-1001 · ETB 12.4M project loan</p>
        </div>
        <DemoTag />
      </div>
      <ul className="mt-3 space-y-1.5">
        {["Documents verified · 6 of 6", "Appraisal complete · current comps", "Product rules · all pass"].map((t) => (
          <li key={t} className="flex items-center gap-2 text-xs text-slate-700">
            <span className="flex h-4 w-4 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <Icon name="check" className="h-2.5 w-2.5" strokeWidth={3} />
            </span>
            {t}
          </li>
        ))}
      </ul>
      <div className="mt-3 rounded-lg border border-dashed border-slate-200 px-3 py-2 text-[11px] leading-relaxed text-slate-500">
        Note: Cash flow supports DSCR above product minimum.
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <span className="rounded-md bg-[#063729] px-3 py-1.5 text-xs font-semibold text-white">Approve</span>
        <span className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600">Request info</span>
        <span className="rounded-md border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600">Decline</span>
      </div>
    </div>
  );
}

export function DisbursementVisual() {
  const steps: [string, string, string, Tone][] = [
    ["Land & civil works", "ETB 4.2M", "Disbursed", "green"],
    ["Plant & machinery", "ETB 5.6M", "Disbursed", "green"],
    ["Installation", "ETB 1.6M", "Verified", "teal"],
    ["Commissioning", "ETB 1.0M", "Pending", "neutral"],
  ];
  return (
    <div className={`${frame} p-4 sm:p-5`} aria-hidden="true">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-800">Milestone schedule · ZT-1001</p>
          <p className="text-[11px] text-slate-500">ETB 9.8M of 12.4M released</p>
        </div>
        <DemoTag />
      </div>
      <Bar value={79} className="mt-3 h-2" />
      <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {steps.map(([t, a, s, tone], i) => (
          <li key={t} className="relative rounded-lg border border-slate-100 bg-[#F6FAF8] p-3">
            <span className="text-[10px] font-semibold tabular-nums text-slate-400">Tranche {i + 1}</span>
            <p className="mt-0.5 text-xs font-semibold leading-snug text-slate-900">{t}</p>
            <p className="mt-0.5 text-[11px] tabular-nums text-slate-500">{a}</p>
            <div className="mt-2"><Pill tone={tone}>{s}</Pill></div>
          </li>
        ))}
      </ol>
    </div>
  );
}

export function PortfolioVisual() {
  const rows: [string, string, string, string, Tone, string][] = [
    ["LN-2001", "Meron Metal Works", "1.02M", "12 Dec", "green", "Green"],
    ["LN-2002", "Abebe Tesfaye", "0.84M", "15 Dec", "amber", "Amber"],
    ["LN-2003", "Selam Edible Oil", "1.31M", "18 Dec", "green", "Green"],
    ["LN-2004", "Hanna Garment", "0.86M", "Overdue", "red", "Red"],
  ];
  return (
    <div className={`${frame} overflow-hidden`} aria-hidden="true">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
        <p className="text-xs font-semibold text-slate-800">Loan book</p>
        <DemoTag />
      </div>
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="text-[11px] text-slate-400">
            <th className="px-4 py-2 font-medium">Loan</th>
            <th className="px-2 py-2 text-right font-medium">Outstanding</th>
            <th className="hidden px-2 py-2 font-medium sm:table-cell">Next due</th>
            <th className="px-4 py-2 text-right font-medium">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map(([id, name, out, due, tone, s]) => (
            <tr key={id}>
              <td className="px-4 py-2.5">
                <p className="font-semibold text-slate-900">{name}</p>
                <p className="text-[11px] text-slate-400">{id}</p>
              </td>
              <td className="px-2 py-2.5 text-right font-medium tabular-nums text-slate-700">{out}</td>
              <td className={`hidden px-2 py-2.5 sm:table-cell ${due === "Overdue" ? "font-semibold text-rose-600" : "text-slate-600"}`}>{due}</td>
              <td className="px-4 py-2.5 text-right"><Pill tone={tone}>{s}</Pill></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RiskVisual() {
  return (
    <div className={`${frame} p-4`} aria-hidden="true">
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold text-slate-800">Watchlist</p>
        <DemoTag />
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {(
          [
            ["Green", "31", "green"],
            ["Amber", "4", "amber"],
            ["Red", "2", "red"],
          ] as [string, string, Tone][]
        ).map(([k, v, tone]) => (
          <div key={k} className="rounded-lg border border-slate-100 bg-[#F6FAF8] py-2">
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-500"><Dot tone={tone} className="h-1.5 w-1.5" />{k}</p>
            <p className="text-base font-semibold tabular-nums text-slate-900">{v}</p>
          </div>
        ))}
      </div>
      <div className="mt-3 space-y-1.5">
        <div className="flex items-center gap-2 rounded-lg border border-rose-100 bg-rose-50/50 px-3 py-2 text-xs">
          <Dot tone="red" />
          <span className="flex-1 truncate text-slate-700">Hanna Garment · 2 missed</span>
          <span className="font-semibold text-rose-700">Site visit</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2 text-xs">
          <Dot tone="amber" />
          <span className="flex-1 truncate text-slate-700">Abebe Tesfaye · 1 missed</span>
          <span className="font-semibold text-amber-700">Call</span>
        </div>
      </div>
    </div>
  );
}

/* ---------------- Risk showcase dashboard ---------------- */

type WatchRow = {
  id: string;
  name: string;
  tone: Tone;
  level: string;
  missed: number;
  score: number;
  owner: string;
  action: string;
};

const WATCH: WatchRow[] = [
  { id: "LN-2004", name: "Hanna Garment Workshop", tone: "red", level: "Red", missed: 2, score: 65, owner: "Sara B.", action: "Site visit · Thu 10 Dec" },
  { id: "LN-2002", name: "Abebe Tesfaye", tone: "amber", level: "Amber", missed: 1, score: 30, owner: "Sara B.", action: "Repayment call · this week" },
  { id: "LN-2009", name: "Yonas Bakery", tone: "amber", level: "Amber", missed: 1, score: 30, owner: "Daniel M.", action: "Review revised plan" },
  { id: "LN-2003", name: "Selam Edible Oil Plant", tone: "green", level: "Green", missed: 0, score: 0, owner: "—", action: "No action needed" },
];

export function RiskDashboard() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-white/15 bg-white text-slate-900 shadow-[0_40px_100px_-30px_rgba(0,0,0,0.65)]"
      role="img"
      aria-label="Early warning watchlist preview with demo data: loans ranked Red, Amber or Green by missed payments, each with a risk score broken down by rule, an owner and a follow-up action."
    >
      <div className="flex flex-wrap items-center gap-3 border-b border-[#E2EBE7] px-4 py-3 sm:px-5" aria-hidden="true">
        <div>
          <p className="text-sm font-semibold">Early warning · Watchlist</p>
          <p className="text-[11px] text-slate-500">37 active loans · scored on payment history</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          {["All", "Red", "Amber"].map((f, i) => (
            <span key={f} className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${i === 0 ? "bg-[#063729] text-white" : "border border-slate-200 text-slate-600"}`}>{f}</span>
          ))}
          <DemoTag />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_260px]" aria-hidden="true">
        <div className="min-w-0">
          {/* distribution */}
          <div className="border-b border-[#E2EBE7] px-4 py-3 sm:px-5">
            <div className="flex h-2.5 overflow-hidden rounded-full">
              <span className="bg-emerald-500" style={{ width: "83.8%" }} />
              <span className="bg-amber-400" style={{ width: "10.8%" }} />
              <span className="bg-rose-500" style={{ width: "5.4%" }} />
            </div>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-600">
              <span className="flex items-center gap-1.5"><Dot tone="green" />Green 31 · no missed payments</span>
              <span className="flex items-center gap-1.5"><Dot tone="amber" />Amber 4 · one missed</span>
              <span className="flex items-center gap-1.5"><Dot tone="red" />Red 2 · two or more</span>
            </div>
          </div>
          {/* table */}
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-[11px] text-slate-400">
                <th className="px-4 py-2 font-medium sm:px-5">Loan</th>
                <th className="px-2 py-2 font-medium">Status</th>
                <th className="hidden px-2 py-2 text-right font-medium sm:table-cell">Missed</th>
                <th className="px-2 py-2 text-right font-medium">Score</th>
                <th className="hidden px-4 py-2 font-medium md:table-cell">Follow-up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {WATCH.map((r, i) => (
                <tr key={r.id} className={i === 0 ? "bg-rose-50/40" : undefined}>
                  <td className="px-4 py-2.5 sm:px-5">
                    <p className="font-semibold text-slate-900">{r.name}</p>
                    <p className="text-[11px] text-slate-400">{r.id}</p>
                  </td>
                  <td className="px-2 py-2.5"><Pill tone={r.tone}>{r.level}</Pill></td>
                  <td className="hidden px-2 py-2.5 text-right tabular-nums text-slate-700 sm:table-cell">{r.missed}</td>
                  <td className="px-2 py-2.5 text-right font-semibold tabular-nums text-slate-900">{r.score}</td>
                  <td className="hidden px-4 py-2.5 md:table-cell">
                    <p className="font-medium text-slate-700">{r.action}</p>
                    <p className="text-[11px] text-slate-400">Owner: {r.owner}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* explainable score */}
        <div className="border-t border-[#E2EBE7] bg-[#F6FAF8] p-4 sm:p-5 lg:border-l lg:border-t-0">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Why this score</p>
          <p className="mt-1 text-sm font-semibold text-slate-900">Hanna Garment Workshop</p>
          <ul className="mt-3 space-y-2 text-xs">
            {[
              ["Missed payments (2 × 30)", "+60"],
              ["Payment past due, not yet missed", "+0"],
              ["Oldest missed is 45 days old", "+5"],
            ].map(([k, v]) => (
              <li key={k} className="flex items-start justify-between gap-3">
                <span className="text-slate-600">{k}</span>
                <span className="font-semibold tabular-nums text-slate-900">{v}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex items-center justify-between border-t border-slate-200 pt-3 text-xs">
            <span className="font-semibold text-slate-700">Risk score</span>
            <span className="flex items-center gap-2"><span className="text-base font-semibold tabular-nums">65</span><Pill tone="red">High</Pill></span>
          </div>
          <div className="mt-4 rounded-lg border border-[#E2EBE7] bg-white p-3">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <Icon name="calendar" className="h-3.5 w-3.5" /> Next action
            </p>
            <p className="mt-1 text-xs font-semibold text-slate-900">Site visit · Thu 10 Dec</p>
            <p className="text-[11px] text-slate-500">Assigned to Sara Bekele, loan officer</p>
          </div>
        </div>
      </div>
    </div>
  );
}
