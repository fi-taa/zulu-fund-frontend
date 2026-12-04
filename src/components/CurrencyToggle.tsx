"use client";

import { useStore } from "@/lib/store";
import type { Currency } from "@/lib/types";
import { SegmentedControl } from "@/components/ui/segmented-control";

export default function CurrencyToggle() {
  const { currency, setCurrency, settings } = useStore();
  return (
    <div className="flex items-center gap-2" title={`MVP rate: 1 USD = ${settings.usdRate} ETB`}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-zf-muted">Currency</span>
      <SegmentedControl
        ariaLabel="Currency"
        size="sm"
        value={currency}
        onChange={(v) => setCurrency(v as Currency)}
        options={[
          { value: "ETB", label: "ETB" },
          { value: "USD", label: "USD" },
        ]}
      />
      {currency === "USD" && (
        <span className="text-[11px] text-zf-faint">1 USD = {settings.usdRate} ETB</span>
      )}
    </div>
  );
}
