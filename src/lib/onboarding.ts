export const ONBOARDING_KEY = "zulu-fund-onboarding-v2";

export type TourPosition = "top" | "right" | "bottom" | "left";

export interface TourStep {
  id: string;
  target: string;
  name: string;
  content: string;
  position: TourPosition;
  route?: string;
  href?: string;
  cta?: string;
}

export interface TourOption {
  id: string;
  title: string;
  description: string;
  startStepId: string;
}

export const TOUR_STEPS: TourStep[] = [
  {
    id: "desk",
    target: '[data-tour="desk"]',
    name: "Your desk",
    content:
      "Start here every morning. Red watch and Ready-to-decide files rise first, then docs and appraisals. Work the list top-down — don’t hunt across pages.",
    position: "bottom",
    route: "/dashboard",
  },
  {
    id: "search",
    target: '[data-tour="search-bar"]',
    name: "Jump to file",
    content:
      "Press ⌘K (or Ctrl+K) to open search. Type a borrower name or id (ZT-1001, LN-2004) to land on the continuous file without hunting the sidebar.",
    position: "bottom",
  },
  {
    id: "applications",
    target: '[data-tour="applications"]',
    name: "Applications",
    content:
      "The officer queue. Status moves New → Missing docs → Ready to decide → Decided. Open a Ready file only when appraisal is Done and docs are complete.",
    position: "right",
    href: "/applications",
    cta: "Open applications",
  },
  {
    id: "appraisals",
    target: '[data-tour="appraisals"]',
    name: "Appraisals",
    content:
      "Valuation must be current before a decision can hold. Stale comparables are flagged — finish APR-02 to see age called out on the file.",
    position: "right",
    href: "/appraisals/APR-02",
    cta: "Open APR-02",
  },
  {
    id: "early-warning",
    target: '[data-tour="early-warning"]',
    name: "Early warning",
    content:
      "Amber and Red loans with named next actions. Confirm owner and date before a miss compounds — Hanna’s LN-2004 is Red with two missed payments.",
    position: "right",
    href: "/loans/LN-2004",
    cta: "Open LN-2004",
  },
  {
    id: "loan-book",
    target: '[data-tour="loan-book"]',
    name: "Loan book",
    content:
      "Portfolio view by watchlist. Green stays quiet; Amber and Red pull into Your desk and Early warning so you never lose the thread.",
    position: "right",
    href: "/loan-book",
    cta: "Open loan book",
  },
  {
    id: "decide-seed",
    target: '[data-tour="desk"]',
    name: "Ready to decide",
    content:
      "Abebe Tesfaye (ZT-1001) is seed-ready: docs complete, appraisal Done. Open the file to see the decision gate unlocked — that’s the aha for Challenge #2.",
    position: "bottom",
    route: "/dashboard",
    href: "/applications/ZT-1001",
    cta: "Open Abebe’s file",
  },
];

export const TOUR_OPTIONS: TourOption[] = [
  {
    id: "full-desk",
    title: "Desk overview",
    description: "Your desk, search, and how Ready / Red rise to the top.",
    startStepId: "desk",
  },
  {
    id: "lending",
    title: "Lending path",
    description: "Applications → appraisals → a Ready file you can decide.",
    startStepId: "applications",
  },
  {
    id: "watch",
    title: "Watchlist & early warning",
    description: "Catch Amber/Red loans before a miss becomes a write-off risk.",
    startStepId: "early-warning",
  },
  {
    id: "decide",
    title: "Decision aha",
    description: "Jump straight to Abebe’s complete file (ZT-1001).",
    startStepId: "decide-seed",
  },
];

export interface OnboardingPersist {
  completed: boolean;
}

export function readOnboarding(): OnboardingPersist {
  try {
    const raw = window.localStorage.getItem(ONBOARDING_KEY);
    if (!raw) {
      // migrate v1
      if (window.localStorage.getItem("zulu-fund-onboarding-v1") === "done") {
        return { completed: true };
      }
      return { completed: false };
    }
    const parsed = JSON.parse(raw) as OnboardingPersist;
    return { completed: Boolean(parsed.completed) };
  } catch {
    return { completed: false };
  }
}

export function writeOnboarding(state: OnboardingPersist) {
  try {
    window.localStorage.setItem(ONBOARDING_KEY, JSON.stringify(state));
  } catch {
    void 0;
  }
}

export function stepIndexById(id: string): number {
  const i = TOUR_STEPS.findIndex((s) => s.id === id);
  return i >= 0 ? i : 0;
}
