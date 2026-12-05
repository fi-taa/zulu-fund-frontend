"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  readOnboarding,
  writeOnboarding,
  stepIndexById,
  tourStepsForRole,
  tourOptionsForRole,
  type TourOption,
  type TourStep,
} from "@/lib/onboarding";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/types";

type Phase = "idle" | "chooser" | "tour";

interface OnboardingApi {
  phase: Phase;
  step: number;
  completed: boolean;
  steps: TourStep[];
  options: TourOption[];
  role: Role;
  openChooser: () => void;
  startTour: (fromStepId?: string) => void;
  next: () => void;
  prev: () => void;
  skip: () => void;
  finish: () => void;
}

const OnboardingContext = createContext<OnboardingApi | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user } = useStore();
  const role: Role = user?.role ?? "Officer";
  const steps = useMemo(() => tourStepsForRole(role), [role]);
  const options = useMemo(() => tourOptionsForRole(role), [role]);

  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!user) {
      setPhase("idle");
      setCompleted(true);
      setHydrated(true);
      return;
    }
    const saved = readOnboarding(role);
    setCompleted(saved.completed);
    setPhase(saved.completed || steps.length === 0 ? "idle" : "chooser");
    setStep(0);
    setHydrated(true);
  }, [user, role, steps.length]);

  const persistDone = useCallback(() => {
    setCompleted(true);
    writeOnboarding(role, { completed: true });
  }, [role]);

  const openChooser = useCallback(() => {
    if (options.length === 0) return;
    setPhase("chooser");
  }, [options.length]);

  const startTour = useCallback(
    (fromStepId?: string) => {
      setStep(fromStepId ? stepIndexById(steps, fromStepId) : 0);
      setPhase("tour");
      writeOnboarding(role, { completed: false });
      setCompleted(false);
    },
    [steps, role],
  );

  const finish = useCallback(() => {
    setPhase("idle");
    setStep(0);
    persistDone();
  }, [persistDone]);

  const skip = useCallback(() => {
    setPhase("idle");
    setStep(0);
    persistDone();
  }, [persistDone]);

  const next = useCallback(() => {
    setStep((s) => {
      if (s >= steps.length - 1) {
        queueMicrotask(finish);
        return s;
      }
      return s + 1;
    });
  }, [finish, steps.length]);

  const prev = useCallback(() => {
    setStep((s) => Math.max(0, s - 1));
  }, []);

  const value = useMemo<OnboardingApi>(
    () => ({
      phase: hydrated ? phase : "idle",
      step,
      completed,
      steps,
      options,
      role,
      openChooser,
      startTour,
      next,
      prev,
      skip,
      finish,
    }),
    [
      hydrated,
      phase,
      step,
      completed,
      steps,
      options,
      role,
      openChooser,
      startTour,
      next,
      prev,
      skip,
      finish,
    ],
  );

  return <OnboardingContext.Provider value={value}>{children}</OnboardingContext.Provider>;
}

export function useOnboarding(): OnboardingApi {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboarding requires OnboardingProvider");
  return ctx;
}

export function useOnboardingOptional(): OnboardingApi | null {
  return useContext(OnboardingContext);
}
