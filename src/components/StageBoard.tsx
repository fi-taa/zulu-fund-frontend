"use client";

import type { ReactNode } from "react";

export interface StageBoardColumn<T> {
  id: string;
  label: string;
  items: T[];
  totalLabel: string;
}

export default function StageBoard<T>({
  columns,
  getKey,
  renderCard,
  emptyLabel = "None in this stage",
}: {
  columns: StageBoardColumn<T>[];
  getKey: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  emptyLabel?: string;
}) {
  return (
    <div
      className="flex gap-3 overflow-x-auto pb-2 [scrollbar-width:thin]"
      role="list"
      aria-label="Stages"
    >
      {columns.map((col) => (
        <section
          key={col.id}
          role="listitem"
          aria-label={`${col.label}, ${col.items.length}`}
          className="flex w-[240px] shrink-0 flex-col rounded-zf-lg border border-zf-border bg-zf-raised/60"
        >
          <header className="border-b border-zf-border border-t-2 border-t-zf-action bg-zf-action-soft/50 px-3 py-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold text-zf-ink">{col.label}</h2>
              <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-zf-action px-1.5 text-[11px] font-semibold tabular-nums text-zf-action-ink">
                {col.items.length}
              </span>
            </div>
            <p className="mt-1 text-[11px] text-zf-muted">
              <span className="block text-[10px] font-medium uppercase tracking-[0.04em]">Total</span>
              <span className="zf-num font-medium text-zf-ink">{col.totalLabel}</span>
            </p>
          </header>
          <ul className="flex max-h-[min(560px,60vh)] flex-col gap-2 overflow-y-auto overscroll-contain p-2">
            {col.items.length === 0 ? (
              <li className="px-2 py-6 text-center text-[12px] text-zf-muted">{emptyLabel}</li>
            ) : (
              col.items.map((item) => (
                <li key={getKey(item)}>{renderCard(item)}</li>
              ))
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}
