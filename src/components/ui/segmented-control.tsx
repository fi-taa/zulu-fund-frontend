"use client";

import { cn } from "@/lib/cn";

export interface SegmentOption<T extends string> {
  value: T;
  label: string;
}

export function SegmentedControl<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
  size = "md",
}: {
  value: T;
  options: SegmentOption<T>[];
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: "sm" | "md";
}) {
  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn(
        "inline-flex rounded-zf border border-zf-border-strong bg-zf-raised p-0.5 shadow-zf",
        size === "sm" ? "h-8" : "h-9",
      )}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(opt.value)}
            className={cn(
              "rounded-zf-sm px-2.5 text-xs font-semibold transition duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring",
              size === "sm" ? "h-7" : "h-8",
              selected
                ? "bg-zf-surface text-zf-ink shadow-zf"
                : "text-zf-muted hover:text-zf-ink",
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}
