"use client";

import { forwardRef, useEffect, useState, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

function formatGrouped(value: number, decimals = 0): string {
  if (!Number.isFinite(value)) return "";
  return value.toLocaleString("en-US", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: 0,
  });
}

function parseGrouped(raw: string): number {
  const cleaned = raw.replace(/,/g, "").replace(/[^\d.]/g, "");
  if (!cleaned) return 0;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export interface AmountInputProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  value: number;
  onValueChange: (value: number) => void;
  /** Fraction digits while typing/blur (money = 0, rate = 1–2). */
  decimals?: number;
}

/** Number input that shows thousand separators (1,200,000). */
export const AmountInput = forwardRef<HTMLInputElement, AmountInputProps>(
  function AmountInput({ value, onValueChange, decimals = 0, className, onBlur, onFocus, ...props }, ref) {
    const [text, setText] = useState(() => formatGrouped(value, decimals));
    const [focused, setFocused] = useState(false);

    useEffect(() => {
      if (!focused) setText(formatGrouped(value, decimals));
    }, [value, decimals, focused]);

    return (
      <input
        ref={ref}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        value={text}
        className={cn(
          "flex h-10 w-full rounded-md border border-zf-border bg-zf-surface px-3 py-2 text-sm font-semibold tabular-nums text-zf-ink shadow-sm transition-colors placeholder:text-zf-faint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring disabled:cursor-not-allowed disabled:opacity-50",
          className,
        )}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          const n = parseGrouped(text);
          const rounded =
            decimals > 0 ? Math.round(n * 10 ** decimals) / 10 ** decimals : Math.round(n);
          onValueChange(rounded);
          setText(formatGrouped(rounded, decimals));
          onBlur?.(e);
        }}
        onChange={(e) => {
          const raw = e.target.value;
          if (raw !== "" && !/^[\d,.]*$/.test(raw)) return;
          setText(raw);
          onValueChange(parseGrouped(raw));
        }}
        {...props}
      />
    );
  },
);
