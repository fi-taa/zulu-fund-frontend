import type { Role } from "./types";

export const ONBOARDING_KEY_PREFIX = "zulu-fund-onboarding-v2";

export type TourPosition = "top" | "right" | "bottom" | "left";

export interface TourStep {
  id: string;
  target: string;
  name: string;
  content: string;
  position: TourPosition;
  /** Who sees this step. Omit = Officer only (legacy desk tour). */
  roles: Role[];
  route?: string;
  href?: string;
  cta?: string;
}

export interface TourOption {
  id: string;
  title: string;
  description: string;
  startStepId: string;
  roles: Role[];
}

export const TOUR_STEPS: TourStep[] = [
  // —— Officer ——
  {
    id: "desk",
    target: '[data-tour="desk"]',
    name: "Your desk",
    content:
      "Start here every morning. Critical (Red/Amber) and Ready-to-decide rise first. Work the ladder top-down — don’t hunt across pages.",
    position: "bottom",
    roles: ["Officer"],
    route: "/dashboard",
  },
  {
    id: "search",
    target: '[data-tour="search-bar"]',
    name: "Jump to file",
    content:
      "Press ⌘K (or Ctrl+K) to open search. Type a borrower name or id (ZT-1001, LN-2004) to land on the continuous file without hunting the sidebar.",
    position: "bottom",
    roles: ["Officer", "Appraiser", "Borrower"],
  },
  {
    id: "applications",
    target: '[data-tour="applications"]',
    name: "Applications",
    content:
      "The officer queue. Status moves New → Missing docs → Ready to decide → Decided. Open a Ready file only when appraisal is Done and docs are complete.",
    position: "right",
    roles: ["Officer"],
    href: "/applications",
    cta: "Open applications",
  },
  {
    id: "appraisals",
    target: '[data-tour="appraisals"]',
    name: "Appraisals",
    content:
      "Valuation must be current before a decision can hold. Stale comparables are flagged — finish open valuations to unblock Ready files.",
    position: "right",
    roles: ["Officer", "Appraiser"],
    href: "/appraisals",
    cta: "Open appraisals",
  },
  {
    id: "early-warning",
    target: '[data-tour="early-warning"]',
    name: "Early warning",
    content:
      "Amber and Red loans with named next actions. Confirm owner and date before a miss compounds.",
    position: "right",
    roles: ["Officer"],
    href: "/early-warning",
    cta: "Open early warning",
  },
  {
    id: "loan-book",
    target: '[data-tour="loan-book"]',
    name: "Loan book",
    content:
      "Portfolio view by watchlist. Green stays quiet; Amber and Red pull into triage so you never lose the thread.",
    position: "right",
    roles: ["Officer"],
    href: "/loan-book",
    cta: "Open loan book",
  },
  {
    id: "decide-seed",
    target: '[data-tour="desk"]',
    name: "Ready to decide",
    content:
      "Abebe Tesfaye (ZT-1001) is seed-ready: docs complete, appraisal Done. Open the file to see the decision gate unlocked.",
    position: "bottom",
    roles: ["Officer"],
    route: "/dashboard",
    href: "/applications/ZT-1001",
    cta: "Open Abebe’s file",
  },

  // —— Appraiser ——
  {
    id: "appraiser-desk",
    target: '[data-tour="appraiser-desk"]',
    name: "Appraiser desk",
    content:
      "Your valuation queue. Pending and stale comps sit here so you can unblock officers waiting on Ready-to-decide.",
    position: "bottom",
    roles: ["Appraiser"],
    route: "/appraiser",
  },
  {
    id: "appraiser-queue",
    target: '[data-tour="appraiser-queue"]',
    name: "Open valuations",
    content:
      "Each row is a file waiting on you. Mark Done only when comparables are current — stale sales block a sound decision.",
    position: "bottom",
    roles: ["Appraiser"],
    route: "/appraiser",
  },

  // —— Borrower ——
  {
    id: "borrower-desk",
    target: '[data-tour="borrower-desk"]',
    name: "Your facilities",
    content:
      "This is your book — only your loans and applications. Check due payments and open a facility when you need the schedule.",
    position: "bottom",
    roles: ["Borrower"],
    route: "/borrower",
  },
  {
    id: "borrower-payments",
    target: '[data-tour="payments"]',
    name: "Payments",
    content:
      "See what is Due or Missed on your facilities. Officers mark outcomes; you use this to stay ahead of the next instalment.",
    position: "right",
    roles: ["Borrower"],
    href: "/payments",
    cta: "Open payments",
  },
  {
    id: "borrower-apply",
    target: '[data-tour="applications"]',
    name: "Applications",
    content:
      "Start or track your project applications. Documents you still owe show up as Missing docs until you complete them.",
    position: "right",
    roles: ["Borrower"],
    href: "/applications",
    cta: "Open applications",
  },
];

export const TOUR_OPTIONS: TourOption[] = [
  {
    id: "full-desk",
    title: "Desk overview",
    description: "Your desk, search, and how Ready / Red rise to the top.",
    startStepId: "desk",
    roles: ["Officer"],
  },
  {
    id: "lending",
    title: "Lending path",
    description: "Applications → appraisals → a Ready file you can decide.",
    startStepId: "applications",
    roles: ["Officer"],
  },
  {
    id: "watch",
    title: "Watchlist & early warning",
    description: "Catch Amber/Red loans before a miss becomes a write-off risk.",
    startStepId: "early-warning",
    roles: ["Officer"],
  },
  {
    id: "decide",
    title: "Decision aha",
    description: "Jump straight to Abebe’s complete file (ZT-1001).",
    startStepId: "decide-seed",
    roles: ["Officer"],
  },
  {
    id: "appraiser-path",
    title: "Valuation desk",
    description: "Your queue, stale comps, and how Done unblocks a decision.",
    startStepId: "appraiser-desk",
    roles: ["Appraiser"],
  },
  {
    id: "appraiser-full",
    title: "Appraisals list",
    description: "Open the full appraisals board from the sidebar.",
    startStepId: "appraisals",
    roles: ["Appraiser"],
  },
  {
    id: "borrower-home",
    title: "Your facilities",
    description: "See your loans, due payments, and how to open a file.",
    startStepId: "borrower-desk",
    roles: ["Borrower"],
  },
  {
    id: "borrower-pay",
    title: "Payments & applications",
    description: "Track instalments and chase your own application docs.",
    startStepId: "borrower-payments",
    roles: ["Borrower"],
  },
];

export interface OnboardingPersist {
  completed: boolean;
}

export function onboardingStorageKey(role: Role): string {
  return `${ONBOARDING_KEY_PREFIX}-${role}`;
}

export function tourStepsForRole(role: Role): TourStep[] {
  return TOUR_STEPS.filter((s) => s.roles.includes(role));
}

export function tourOptionsForRole(role: Role): TourOption[] {
  return TOUR_OPTIONS.filter((o) => o.roles.includes(role));
}

export function readOnboarding(role: Role): OnboardingPersist {
  try {
    const raw = window.localStorage.getItem(onboardingStorageKey(role));
    if (!raw) {
      // migrate unscoped v2 / v1 once for Officer only
      if (role === "Officer") {
        const legacy = window.localStorage.getItem(ONBOARDING_KEY_PREFIX);
        if (legacy) {
          try {
            const parsed = JSON.parse(legacy) as OnboardingPersist;
            return { completed: Boolean(parsed.completed) };
          } catch {
            void 0;
          }
        }
        if (window.localStorage.getItem("zulu-fund-onboarding-v1") === "done") {
          return { completed: true };
        }
      }
      return { completed: false };
    }
    const parsed = JSON.parse(raw) as OnboardingPersist;
    return { completed: Boolean(parsed.completed) };
  } catch {
    return { completed: false };
  }
}

export function writeOnboarding(role: Role, state: OnboardingPersist) {
  try {
    window.localStorage.setItem(onboardingStorageKey(role), JSON.stringify(state));
  } catch {
    void 0;
  }
}

export function stepIndexById(steps: TourStep[], id: string): number {
  const i = steps.findIndex((s) => s.id === id);
  return i >= 0 ? i : 0;
}
