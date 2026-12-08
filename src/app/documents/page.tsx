"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import MetricStrip from "@/components/MetricStrip";
import { Button } from "@/components/ui/button";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { fileHref } from "@/lib/file-href";

export default function DocumentsPage() {
  const { applications, loaded, toggleDocument } = useStore();
  if (!loaded) return <LoadingSkeleton rows={5} label="Loading documents" />;

  const total = applications.flatMap((a) => a.documents.map((d) => ({ app: a, doc: d })));
  const missing = total.filter((x) => !x.doc.complete);
  const complete = total.length - missing.length;
  const filesWithGaps = applications.filter((a) => a.documents.some((d) => d.required && !d.complete)).length;

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Doc queue</h1>
          <p className="zf-lede">
            Cross-file gaps. Open a row to work docs on the continuous file (Docs tab).
          </p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Complete", value: complete, tone: "ok" },
          { label: "Missing", value: missing.length, tone: missing.length ? "warn" : "default", href: undefined },
          { label: "Files with gaps", value: filesWithGaps },
        ]}
        trailing={`${total.length} required docs`}
      />

      {missing.length === 0 ? (
        <EmptyState title="Nothing missing" body="Every required document is complete." />
      ) : (
        <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
          <div className="flex items-center justify-between gap-2 border-b border-zf-border border-t-2 border-t-zf-warn bg-zf-warn-soft/60 px-3 py-2">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-warn-ink">Missing — chase first</h2>
            <span className="rounded-full bg-zf-warn px-2 py-0.5 text-[10px] font-semibold tabular-nums text-white">{missing.length}</span>
          </div>
          <ul>
            {missing.slice(0, 100).map(({ app, doc }) => (
              <li key={`${app.id}-${doc.id}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-zf-border px-3 py-2.5 last:border-0">
                <div className="min-w-0">
                  <Link href={fileHref(app.id, "docs")} className="text-[13px] font-semibold text-zf-ink hover:text-zf-action hover:underline">
                    {app.applicantName}
                  </Link>
                  <p className="mt-0.5 text-[11px] text-zf-muted">{doc.label} · {app.id}</p>
                </div>
                <span className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={app.status} />
                  <Button size="sm" variant="secondary" onClick={() => void toggleDocument(app.id, doc.id)}>
                    Mark received
                  </Button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
        <div className="border-b border-zf-border px-3 py-2">
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.04em] text-zf-muted">By application</h2>
        </div>
        <div className="divide-y divide-zf-border">
          {applications.slice(0, 80).map((a) => {
            const done = a.documents.filter((d) => d.complete).length;
            return (
              <div key={a.id} className="px-3 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Link href={fileHref(a.id, "docs")} className="text-[13px] font-semibold text-zf-ink hover:underline">
                    {a.applicantName} · {a.id}
                  </Link>
                  <span className="text-[11px] tabular-nums text-zf-muted">{done}/{a.documents.length}</span>
                </div>
                <ul className="mt-2 space-y-1">
                  {a.documents.map((d) => (
                    <li key={d.id} className="flex items-center gap-2 text-[13px]">
                      <input
                        type="checkbox"
                        checked={d.complete}
                        onChange={() => void toggleDocument(a.id, d.id)}
                        className="h-4 w-4 accent-[var(--zf-action)]"
                        aria-label={d.label}
                      />
                      <span className={d.complete ? "text-zf-faint line-through" : "text-zf-ink"}>{d.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
