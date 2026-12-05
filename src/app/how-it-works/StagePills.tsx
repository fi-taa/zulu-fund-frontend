"use client";

import { Fragment, useEffect, useState } from "react";

export type StagePill = { id: string; n: string; label: string };

/** Lifecycle pill bar in the hero: jumps to a stage and follows the scroll. */
export function StagePills({ stages }: { stages: readonly StagePill[] }) {
  const [active, setActive] = useState(stages[0]?.id);

  useEffect(() => {
    const els = stages
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [stages]);

  return (
    <nav aria-label="Lending lifecycle stages" className="flex flex-wrap items-center gap-2 sm:gap-3">
      {stages.map((s, i) => {
        const on = s.id === active;
        return (
          <Fragment key={s.id}>
            {i > 0 ? <span className="hidden h-px w-4 bg-white/20 lg:inline-block" aria-hidden="true" /> : null}
            <a
              href={`#${s.id}`}
              onClick={() => setActive(s.id)}
              aria-current={on ? "step" : undefined}
              className={
                "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-all sm:text-sm " +
                (on
                  ? "border-white bg-white text-[#063729] shadow-sm"
                  : "border-white/10 bg-white/5 text-emerald-100/80 hover:bg-white/10 hover:text-white")
              }
            >
              <span className={"font-semibold tabular-nums " + (on ? "opacity-70" : "opacity-60")}>{s.n}</span>
              <span>{s.label}</span>
            </a>
          </Fragment>
        );
      })}
    </nav>
  );
}
