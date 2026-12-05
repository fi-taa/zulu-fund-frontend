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
  TOUR_STEPS,
} from "@/lib/onboarding";

type Phase = "idle" | "chooser" | "tour";

interface OnboardingApi {
  phase: Phase;
  step: number;
  completed: boolean;
  openChooser: () => void;
  startTour: (fromStepId?: string) => void;
  next: () => void;
  prev: () => void;
  skip: () => void;
  finish: () => void;
}

const OnboardingContext = createContext<OnboardingApi | null>(null);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(true);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const saved = readOnboarding();
    setCompleted(saved.completed);
    if (!saved.completed) setPhase("chooser");
    setHydrated(true);
  }, []);

  const persistDone = useCallback(() => {
    setCompleted(true);
    writeOnboarding({ completed: true });
  }, []);

  const openChooser = useCallback(() => {
    setPhase("chooser");
  }, []);

  const startTour = useCallback((fromStepId?: string) => {
    setStep(fromStepId ? stepIndexById(fromStepId) : 0);
    setPhase("tour");
    writeOnboarding({ completed: false });
    setCompleted(false);
  }, []);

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
      if (s >= TOUR_STEPS.length - 1) {
        queueMicrotask(finish);
        return s;
      }
      return s + 1;
    });
  }, [finish]);

  const prev = useCallback(() => {
    setStep((s) => Math.max(0, s - 1));
  }, []);

  const value = useMemo<OnboardingApi>(
    () => ({
      phase: hydrated ? phase : "idle",
      step,
      completed,
      openChooser,
      startTour,
      next,
      prev,
      skip,
      finish,
    }),
    [hydrated, phase, step, completed, openChooser, startTour, next, prev, skip, finish],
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
