"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { type TourPosition } from "@/lib/onboarding";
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

const VIEW_PAD = 12;
const GAP = 12;

/** Viewport-clipped rect of the target, so a target taller than the screen still gets a visible ring. */
function visibleSpot(r: DOMRect): Spot {
  const top = Math.max(r.top, VIEW_PAD);
  const left = Math.max(r.left, VIEW_PAD);
  const bottom = Math.min(r.bottom, window.innerHeight - VIEW_PAD);
  const right = Math.min(r.right, window.innerWidth - VIEW_PAD);
  return { top, left, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

/**
 * Put the card beside the target without covering it: try the step's preferred side, then the
 * others, and fall back to the bottom-right corner when the target fills the screen.
 */
function placeTip(spot: Spot, position: TourPosition, tipW: number, tipH: number): TipPos {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const clampTop = (t: number) => Math.min(Math.max(VIEW_PAD, t), vh - tipH - VIEW_PAD);
  const clampLeft = (l: number) => Math.min(Math.max(VIEW_PAD, l), vw - tipW - VIEW_PAD);

  const fits: Record<TourPosition, () => TipPos | null> = {
    bottom: () =>
      spot.top + spot.height + GAP + tipH <= vh - VIEW_PAD
        ? { top: spot.top + spot.height + GAP, left: clampLeft(spot.left + spot.width / 2 - tipW / 2) }
        : null,
    top: () =>
      spot.top - GAP - tipH >= VIEW_PAD
        ? { top: spot.top - GAP - tipH, left: clampLeft(spot.left + spot.width / 2 - tipW / 2) }
        : null,
    right: () =>
      spot.left + spot.width + GAP + tipW <= vw - VIEW_PAD
        ? { top: clampTop(spot.top), left: spot.left + spot.width + GAP }
        : null,
    left: () =>
      spot.left - GAP - tipW >= VIEW_PAD ? { top: clampTop(spot.top), left: spot.left - GAP - tipW } : null,
  };

  const order: TourPosition[] = [position, "bottom", "right", "top", "left"];
  for (const side of order) {
    const pos = fits[side]();
    if (pos) return pos;
  }
  return { top: vh - tipH - VIEW_PAD * 2, left: vw - tipW - VIEW_PAD * 2 };
}

/** First match that is actually on screen (the desktop sidebar copy is display:none on phones). */
function findTarget(selector: string): HTMLElement | null {
  for (const node of document.querySelectorAll(selector)) {
    if (node instanceof HTMLElement) {
      const r = node.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) return node;
    }
  }
  return null;
}

export default function SpotlightTour() {
  const { phase, step, next, prev, skip, finish, steps } = useOnboarding();
  const router = useRouter();
  const pathname = usePathname();
  const [spot, setSpot] = useState<Spot | null>(null);
  const [tip, setTip] = useState<TipPos>({ top: 80, left: 80 });
  const tipRef = useRef<HTMLDivElement>(null);

  const active = phase === "tour";
  const current = steps[step];
  const isLast = step >= steps.length - 1;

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
      return;
    }

    function tipSize() {
      const r = tipRef.current?.getBoundingClientRect();
      return { w: r?.width || 360, h: r?.height || 220 };
    }

    function measure() {
      const target = findTarget(current.target);
      const { w, h } = tipSize();
      if (!target) {
        setSpot(null);
        setTip({
          top: Math.max(80, window.innerHeight / 2 - h / 2),
          left: Math.max(16, window.innerWidth / 2 - w / 2),
        });
        return;
      }
      const s = visibleSpot(target.getBoundingClientRect());
      setSpot(s);
      setTip(placeTip(s, current.position, w, h));
    }

    const el = findTarget(current.target);
    if (el) el.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
    measure();
    // Re-measure once the card has rendered at its real size and any smooth scroll has settled.
    const raf = requestAnimationFrame(measure);
    const settle = window.setTimeout(measure, 400);

    window.addEventListener("resize", measure);
    window.addEventListener("scroll", measure, true);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(settle);
      window.removeEventListener("resize", measure);
      window.removeEventListener("scroll", measure, true);
    };
  }, [active, current, step, pathname]);

  if (!active || !current) return null;

  return (
    // z-[100]: above the sticky header, sidebar and mobile drawer. The target is never lifted
    // above this layer; it shows through the transparent hole the ring's box-shadow leaves.
    <div className="fixed inset-0 z-[100]" aria-live="polite">
      <div
        className={`absolute inset-0 ${spot ? "" : "bg-[rgba(12,20,18,0.55)]"}`}
        onClick={skip}
        aria-hidden
      />
      {spot ? (
        <div
          className="pointer-events-none absolute rounded-zf outline outline-2 outline-zf-action"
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
        ref={tipRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="zf-tour-step-title"
        className="absolute w-[min(360px,calc(100vw-24px))] rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf-md"
        style={{ top: tip.top, left: tip.left }}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold tabular-nums text-zf-faint">
              {step + 1} / {steps.length}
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
