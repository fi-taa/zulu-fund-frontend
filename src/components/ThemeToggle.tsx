"use client";

import { useEffect, useState } from "react";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { applyTheme, resolveTheme, type Theme } from "@/lib/theme";

export default function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const [theme, setTheme] = useState<Theme>("light");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setTheme(resolveTheme());
    setReady(true);
  }, []);

  function set(next: Theme) {
    setTheme(next);
    applyTheme(next);
  }

  if (!ready) {
    return compact ? (
      <div className="h-9 w-9 rounded-zf border border-zf-border-strong bg-zf-raised" aria-hidden />
    ) : (
      <div className="h-8 w-[7.5rem] rounded-zf border border-zf-border-strong bg-zf-raised" aria-hidden />
    );
  }

  if (compact) {
    const next = theme === "dark" ? "light" : "dark";
    return (
      <button
        type="button"
        onClick={() => set(next)}
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-zf border border-zf-border-strong text-zf-ink transition hover:bg-zf-raised focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring"
      >
        {theme === "dark" ? (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden>
            <path d="M21 14.5A8.5 8.5 0 1 1 9.5 3 7 7 0 0 0 21 14.5z" />
          </svg>
        )}
      </button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zf-muted">Theme</span>
      <SegmentedControl
        ariaLabel="Theme"
        size="sm"
        value={theme}
        onChange={set}
        options={[
          { value: "light", label: "Light" },
          { value: "dark", label: "Dark" },
        ]}
      />
    </div>
  );
}
