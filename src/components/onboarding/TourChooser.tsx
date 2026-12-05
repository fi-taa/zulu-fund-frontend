"use client";

import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useOnboarding } from "./OnboardingContext";

export default function TourChooser() {
  const { phase, startTour, skip, options } = useOnboarding();
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (phase !== "chooser") return;
    const node = panelRef.current;
    node?.querySelector<HTMLElement>("button")?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") skip();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [phase, skip]);

  if (phase !== "chooser" || options.length === 0) return null;

  return (
    <div className="fixed inset-0 z-[100] flex overflow-y-auto bg-[rgba(12,20,18,0.5)] p-4 backdrop-blur-[2px]">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="zf-tour-chooser-title"
        className="m-auto w-full max-w-lg overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf-md"
      >
        <div className="border-b border-zf-border bg-zf-action-soft/40 px-5 py-4 sm:px-6">
          <h2 id="zf-tour-chooser-title" className="text-[17px] font-semibold tracking-tight text-zf-ink">
            Choose a tour
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-zf-muted">
            About two minutes. Pick a path for your role, or take the full walkthrough. Skip anytime — replay from Tour.
          </p>
        </div>

        <div className="space-y-2 px-5 py-4 sm:px-6">
          {options.map((option) => (
            <button
              key={option.id}
              type="button"
              onClick={() => startTour(option.startStepId)}
              className="flex w-full items-start justify-between gap-3 rounded-zf border border-zf-border bg-zf-raised/60 px-3.5 py-3 text-left transition hover:border-zf-action/40 hover:bg-zf-action-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
            >
              <span>
                <span className="block text-[14px] font-semibold text-zf-ink">{option.title}</span>
                <span className="mt-0.5 block text-[12px] leading-relaxed text-zf-muted">{option.description}</span>
              </span>
              <span className="mt-0.5 shrink-0 text-zf-faint" aria-hidden>
                →
              </span>
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zf-border px-5 py-3 sm:px-6">
          <Button size="sm" variant="ghost" onClick={skip}>
            Skip tour
          </Button>
          <Button size="sm" onClick={() => startTour()}>
            Take full tour
          </Button>
        </div>
      </div>
    </div>
  );
}
