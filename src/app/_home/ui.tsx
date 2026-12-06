import type { ReactNode } from "react";

/*
 * Shared bits for the homepage: icon set, status pills and the "demo data" tag.
 * Palette: forest #063729, teal #0A4D3A, mint #D1FAE5 / #10B981, off-white #F6FAF8, line #E2EBE7.
 */

export const container = "mx-auto w-full max-w-[1240px] px-5 sm:px-6 lg:px-8";
export const eyebrow = "text-xs font-bold uppercase tracking-[0.16em] text-[#0A4D3A]";
export const h2 = "font-display text-[2rem] font-medium leading-[1.1] tracking-tight text-slate-900 sm:text-[2.6rem]";

export type IconName =
  | "file"
  | "scale"
  | "gavel"
  | "milestone"
  | "book"
  | "radar"
  | "check"
  | "doc-check"
  | "alert"
  | "arrow"
  | "bank"
  | "globe"
  | "team"
  | "store"
  | "factory"
  | "trend"
  | "coins"
  | "briefcase"
  | "truck"
  | "bulb"
  | "layers"
  | "eye"
  | "flow"
  | "pulse"
  | "pin"
  | "calendar"
  | "clock"
  | "search"
  | "user"
  | "grid"
  | "external";

const PATHS: Record<IconName, ReactNode> = {
  file: (<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 12h6M9 16h4" /></>),
  scale: (<><path d="M12 4v16M7 20h10" /><path d="M5 8h14" /><path d="M5 8l-2.5 6a3 3 0 0 0 5 0z" /><path d="M19 8l-2.5 6a3 3 0 0 0 5 0z" /></>),
  gavel: (<><path d="M9 11l7-7 4 4-7 7z" /><path d="M7.5 9.5l7 7" /><path d="M11 13l-7 7" /><path d="M14 21h7" /></>),
  milestone: (<><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /><path d="M7 12h3M14 12h3" /></>),
  book: (<><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17.5H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 19.5V4.5" /><path d="M8 7h8M8 11h6" /></>),
  radar: (<><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><path d="M12 12l5-5" /><circle cx="12" cy="12" r="0.8" fill="currentColor" /></>),
  check: (<path d="M5 12.5l4.5 4.5L19 7.5" />),
  "doc-check": (<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 13.5l2 2 4-4" /></>),
  alert: (<><path d="M12 3.5 22 20H2z" /><path d="M12 9.5V14" /><circle cx="12" cy="17" r="0.6" fill="currentColor" /></>),
  arrow: (<path d="M5 12h14M13 6l6 6-6 6" />),
  bank: (<><path d="M3 9.5 12 4l9 5.5" /><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8" /><path d="M3 20.5h18" /></>),
  globe: (<><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17" /><path d="M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z" /></>),
  team: (<><circle cx="9" cy="8.5" r="3.2" /><path d="M3 19.5a6 6 0 0 1 12 0" /><circle cx="17" cy="9.5" r="2.4" /><path d="M16.5 14.5a5 5 0 0 1 4.5 5" /></>),
  store: (<><path d="M4 9.5 5.5 4h13L20 9.5" /><path d="M4 9.5a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0 2.7 2.7 0 0 0 5.3 0" /><path d="M5.5 12v8h13v-8" /><path d="M10 20v-4.5h4V20" /></>),
  factory: (<><path d="M3 20.5V10l5 3V10l5 3V5h4l1 15.5z" /><path d="M7 17h2M12 17h2" /></>),
  trend: (<><path d="M3.5 17.5l6-6 4 4 7-8" /><path d="M15 7.5h5.5V13" /></>),
  coins: (<><ellipse cx="9" cy="7" rx="5.5" ry="2.5" /><path d="M3.5 7v4c0 1.4 2.5 2.5 5.5 2.5s5.5-1.1 5.5-2.5V7" /><path d="M9.5 16.4c.9.1 1.9.1 2.8 0" /><path d="M14.5 11.5c3 0 6 1 6 2.5v4c0 1.4-2.5 2.5-5.5 2.5S9.5 19.4 9.5 18v-2.5" /></>),
  briefcase: (<><rect x="3" y="7.5" width="18" height="12.5" rx="2" /><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5" /><path d="M3 12.5h18" /></>),
  truck: (<><path d="M2.5 6h11v10h-11z" /><path d="M13.5 9.5h4l3 3.5V16h-7" /><circle cx="6.5" cy="17.5" r="1.8" /><circle cx="17" cy="17.5" r="1.8" /></>),
  bulb: (<><path d="M9 17.5h6" /><path d="M10 20.5h4" /><path d="M12 3.5a6 6 0 0 0-3.5 10.9V16h7v-1.6A6 6 0 0 0 12 3.5z" /></>),
  layers: (<><path d="M12 3.5 21 8l-9 4.5L3 8z" /><path d="M3 12.5 12 17l9-4.5" /><path d="M3 16.5 12 21l9-4.5" /></>),
  eye: (<><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>),
  flow: (<><rect x="3" y="4" width="6" height="5" rx="1.2" /><rect x="15" y="4" width="6" height="5" rx="1.2" /><rect x="9" y="15" width="6" height="5" rx="1.2" /><path d="M9 6.5h6M18 9v3H6V9M12 12v3" /></>),
  pulse: (<path d="M3 12h4l3-7 4 14 3-7h4" />),
  pin: (<><path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0 1 13 0c0 5-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.3" /></>),
  calendar: (<><rect x="3.5" y="5" width="17" height="15.5" rx="2" /><path d="M3.5 9.5h17M8 3v4M16 3v4" /></>),
  clock: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  search: (<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>),
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>),
  grid: (<><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>),
  external: (<><path d="M14 4h6v6" /><path d="M20 4l-9 9" /><path d="M18 14v6H4V6h6" /></>),
};

export function Icon({ name, className = "h-5 w-5", strokeWidth = 1.8 }: { name: IconName; className?: string; strokeWidth?: number }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}

export type Tone = "green" | "amber" | "red" | "neutral" | "teal";

const TONES: Record<Tone, string> = {
  green: "border-emerald-200 bg-emerald-50 text-emerald-800",
  amber: "border-amber-200 bg-amber-50 text-amber-800",
  red: "border-rose-200 bg-rose-50 text-rose-700",
  neutral: "border-slate-200 bg-slate-50 text-slate-600",
  teal: "border-[#0A4D3A]/15 bg-[#D1FAE5]/60 text-[#0A4D3A]",
};

const DOTS: Record<Tone, string> = {
  green: "bg-emerald-500",
  amber: "bg-amber-500",
  red: "bg-rose-500",
  neutral: "bg-slate-400",
  teal: "bg-[#10B981]",
};

export function Pill({ tone, children, dot = true }: { tone: Tone; children: ReactNode; dot?: boolean }) {
  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-4 ${TONES[tone]}`}>
      {dot ? <span className={`h-1.5 w-1.5 rounded-full ${DOTS[tone]}`} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

export function Dot({ tone, className = "h-2 w-2" }: { tone: Tone; className?: string }) {
  return <span className={`inline-block shrink-0 rounded-full ${DOTS[tone]} ${className}`} aria-hidden="true" />;
}

/** Marks every mock interface as fictional, so no figure reads as a real result. */
export function DemoTag({ dark = false }: { dark?: boolean }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
        dark ? "border-white/15 bg-white/5 text-emerald-200/80" : "border-slate-200 bg-white text-slate-500"
      }`}
    >
      Demo data
    </span>
  );
}

/** Thin progress bar. `value` is 0–100. */
export function Bar({ value, tone = "teal", className = "h-1.5" }: { value: number; tone?: Tone; className?: string }) {
  const fill = tone === "teal" ? "bg-[#0A4D3A]" : DOTS[tone];
  return (
    <span className={`block w-full overflow-hidden rounded-full bg-slate-100 ${className}`} aria-hidden="true">
      <span className={`block h-full rounded-full ${fill}`} style={{ width: `${value}%` }} />
    </span>
  );
}
