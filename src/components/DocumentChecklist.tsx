"use client";

import { useStore } from "@/lib/store";
import type { Application } from "@/lib/types";
import { Card, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function DocumentChecklist({ application }: { application: Application }) {
  const { toggleDocument } = useStore();
  const done = application.documents.filter((d) => d.complete).length;
  return (
    <Card>
      <CardTitle>Document checklist</CardTitle>
      <p className="mt-1 text-sm text-zf-muted">{done} of {application.documents.length} verified</p>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-zf-raised" role="progressbar" aria-valuenow={done} aria-valuemin={0} aria-valuemax={application.documents.length} aria-label="Documents verified">
        <div className="h-full rounded-full bg-zf-action transition-all duration-200" style={{ width: `${application.documents.length ? (done / application.documents.length) * 100 : 0}%` }} />
      </div>
      <ul className="mt-3 space-y-2">
        {application.documents.map((d) => (
          <li key={d.id} className="flex items-center gap-3 rounded-zf border border-zf-border px-3 py-2.5">
            <input
              type="checkbox"
              checked={d.complete}
              onChange={() => void toggleDocument(application.id, d.id)}
              className="h-4 w-4 shrink-0 accent-[var(--zf-action)]"
              aria-label={`${d.label} — ${d.complete ? "verified" : "outstanding"}`}
            />
            <span className={`flex-1 text-sm ${d.complete ? "text-zf-faint line-through" : "text-zf-ink"}`}>
              {d.label}
            </span>
            {d.required && <Badge tone="neutral" dot={false}>required</Badge>}
            <Badge tone={d.complete ? "ok" : "warn"}>{d.complete ? "Verified" : "Outstanding"}</Badge>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-xs text-zf-faint">Tick marks a document verified on the file. Outstanding required docs keep the application out of Ready to decide.</p>
    </Card>
  );
}
