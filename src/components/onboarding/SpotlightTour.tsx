"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { TOUR_STEPS, type TourPosition } from "@/lib/onboarding";
import { useOnboarding } from "./OnboardingContext";

interface Spot {
  top: number;
  left: number;
  width: number;
  height: number;
}

interface TipPos {
  top: number;
  left: number;
}

function placeTip(spot: Spot, position: TourPosition, tipW: number, tipH: number): TipPos {
  const gap = 12;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let top = spot.top;
  let left = spot.left;

  if (position === "right") {
    top = spot.top;
    left = spot.left + spot.width + gap;
  } else if (position === "left") {
    top = spot.top;
    left = spot.left - tipW - gap;
  } else if (position === "top") {
    top = spot.top - tipH - gap;
    left = spot.left + spot.width / 2 - tipW / 2;
  } else {
    top = spot.top + spot.height + gap;
    left = spot.left + spot.width / 2 - tipW / 2;
  }

  return {
    top: Math.min(Math.max(12, top), vh - tipH - 12),
    left: Math.min(Math.max(12, left), vw - tipW - 12),
  };
}

export default function SpotlightTour() {
  const { phase, step, next, prev, skip, finish } = useOnboarding();
  const router = useRouter();
  const pathname = usePathname();
  const [spot, setSpot] = useState<Spot | null>(null);
  const [tip, setTip] = useState<TipPos>({ top: 80, left: 80 });

  const active = phase === "tour";
  const current = TOUR_STEPS[step];
  const isLast = step >= TOUR_STEPS.length - 1;

  useEffect(() => {
    if (!active || !current?.route) return;
    if (pathname !== current.route) router.push(current.route);
  }, [active, current, pathname, router]);

  useEffect(() => {
    if (!active) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") skip();
      if (e.key === "ArrowRight" || e.key === "Enter") {
        e.preventDefault();
        if (isLast) finish();
        else next();
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        prev();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active, isLast, next, prev, skip, finish]);

  useLayoutEffect(() => {
    if (!active || !current) {
      setSpot(null);
      document.querySelectorAll(".zf-tour-highlight").forEach((el) => el.classList.remove("zf-tour-highlight"));
      return;
    }

    const el = document.querySelector(current.target);
    document.querySelectorAll(".zf-tour-highlight").forEach((n) => n.classList.remove("zf-tour-highlight"));

    if (el instanceof HTMLElement) {
      el.classList.add("zf-tour-highlight");
      el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
      const r = el.getBoundingClientRect();
      const nextSpot = { top: r.top, left: r.left, width: r.width, height: r.height };
      setSpot(nextSpot);
      setTip(placeTip(nextSpot, current.position, 360, 220));
    } else {
      setSpot(null);
      setTip({
        top: Math.max(80, window.innerHeight / 2 - 110),
        left: Math.max(16, window.innerWidth / 2 - 180),
      });
    }

    function onResize() {
      const target = document.querySelector(current.target);
      if (!(target instanceof HTMLElement)) return;
      const r = target.getBoundingClientRect();
      const s = { top: r.top, left: r.left, width: r.width, height: r.height };
      setSpot(s);
      setTip(placeTip(s, current.position, 360, 220));
    }
    window.addEventListener("resize", onResize);
    window.addEventListener("scroll", onResize, true);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("scroll", onResize, true);
      document.querySelectorAll(".zf-tour-highlight").forEach((n) => n.classList.remove("zf-tour-highlight"));
    };
  }, [active, current, step, pathname]);

  if (!active || !current) return null;

  return (
    <div className="fixed inset-0 z-[60]" aria-live="polite">
      <div className="absolute inset-0 bg-zf-ink/55" onClick={skip} aria-hidden />
      {spot ? (
        <div
          className="pointer-events-none absolute rounded-zf ring-2 ring-zf-action ring-offset-2 ring-offset-transparent"
          style={{
            top: spot.top - 4,
            left: spot.left - 4,
            width: spot.width + 8,
            height: spot.height + 8,
            boxShadow: "0 0 0 9999px rgba(12, 20, 18, 0.55)",
          }}
          aria-hidden
        />
      ) : null}

      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="zf-tour-step-title"
        className="absolute w-[min(360px,calc(100vw-24px))] rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf-md"
        style={{ top: tip.top, left: tip.left }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tabular-nums text-zf-faint">
              {step + 1} / {TOUR_STEPS.length}
            </p>
            <h3 id="zf-tour-step-title" className="mt-0.5 text-[15px] font-semibold tracking-tight text-zf-ink">
              {current.name}
            </h3>
          </div>
          <button
            type="button"
            onClick={skip}
            className="rounded-zf px-1.5 py-0.5 text-[18px] leading-none text-zf-faint hover:bg-zf-raised hover:text-zf-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
            aria-label="Close tour"
          >
            ×
          </button>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-zf-muted">{current.content}</p>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          {current.href && current.cta ? (
            <Button asChild size="sm">
              <Link href={current.href}>{current.cta}</Link>
            </Button>
          ) : null}
          <Button
            size="sm"
            variant={current.href ? "secondary" : "default"}
            onClick={() => (isLast ? finish() : next())}
          >
            {isLast ? "Finish" : "Next"}
          </Button>
          <Button size="sm" variant="ghost" onClick={prev} disabled={step === 0}>
            Prev
          </Button>
        </div>
      </div>
    </div>
  );
}
