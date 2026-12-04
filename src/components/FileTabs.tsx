"use client";

import { cn } from "@/lib/cn";

export interface FileTab {
  id: string;
  label: string;
  badge?: string;
}

export default function FileTabs({
  tabs,
  active,
  onChange,
}: {
  tabs: FileTab[];
  active: string;
  onChange: (id: string) => void;
}) {
  return (
    <div className="border-b border-zf-border" role="tablist" aria-label="File sections">
      <div className="flex gap-0.5 overflow-x-auto">
        {tabs.map((t) => {
          const selected = t.id === active;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={selected}
              id={`tab-${t.id}`}
              onClick={() => onChange(t.id)}
              className={cn(
                "relative shrink-0 px-3.5 py-2.5 text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-ring",
                selected ? "text-zf-action-soft-ink" : "text-zf-muted hover:text-zf-ink",
              )}
            >
              {t.label}
              {t.badge && (
                <span
                  className={cn(
                    "ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold",
                    selected ? "bg-zf-action-soft text-zf-action-soft-ink" : "bg-zf-raised text-zf-muted",
                  )}
                >
                  {t.badge}
                </span>
              )}
              {selected && (
                <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-zf-action" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
