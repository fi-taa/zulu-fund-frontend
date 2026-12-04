"use client";

import type { AuditEntry } from "@/lib/types";

export interface LocalTrailEvent {
  date: string;
  kind: string;
  text: string;
}

/**
 * Decision & audit trail. Shows the server audit log
 * when the server answers; when it does not, shows the same events
 * rebuilt from the local record — labelled as such, so the trail is never
 * an empty box in MVP mode, and never pretends server data it has not got.
 */
export default function AuditTrail({
  entries,
  fallback,
  title = "Decision & audit trail",
  subtitle,
}: {
  entries: AuditEntry[] | null;
  fallback: LocalTrailEvent[];
  title?: string;
  subtitle?: string;
}) {
  // entries === null means the backend did not answer at all; entries === []
  // means it answered and this file simply has no server entries yet
  // (the seed only logs one decision and four bookings). Those are
  // different states and must not share a caption.
  const serverReachable = entries !== null;
  const trailList = (events: LocalTrailEvent[]) => (
    <ol className="mt-3 space-y-2">
      {events.map((e, i) => (
        <li key={`${e.date}-${i}`} className="flex gap-3 text-sm">
          <span className="w-24 shrink-0 text-xs text-zf-muted">{e.date}</span>
          <span>
            <span className="mr-2 rounded-full bg-zf-raised px-2 py-0.5 text-xs font-semibold text-zf-muted">{e.kind}</span>
            <span className="text-zf-ink">{e.text}</span>
          </span>
        </li>
      ))}
    </ol>
  );
  return (
    <section className="zf-card" aria-label={title}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {subtitle && <p className="text-sm text-zf-muted">{subtitle}</p>}
      {!serverReachable ? (
        <>
          <p className="mt-1 text-xs text-zf-muted">
            Zulu Fund server audit log unavailable (server not reachable) — showing the file&apos;s own history, rebuilt in your browser.
          </p>
          {fallback.length === 0 ? (
            <p className="mt-3 text-sm text-zf-muted">No events recorded yet.</p>
          ) : (
            trailList(fallback)
          )}
        </>
      ) : (
        <>
          <p className="mt-1 text-xs text-zf-muted">
            Server audit log — append-only, newest first. {entries!.length} entr{entries!.length === 1 ? "y" : "ies"}.
          </p>
          {entries!.length === 0 ? (
            <p className="mt-3 text-sm text-zf-muted">No Zulu Fund server audit entries for this file yet — the server only logs decisions, bookings, payment changes and milestone events.</p>
          ) : (
            <ol className="mt-3 space-y-2">
              {entries!.map((e) => (
                <li key={e.id} className="flex gap-3 text-sm">
                  <span className="w-24 shrink-0 text-xs text-zf-muted">{e.createdAt}</span>
                  <span>
                    <span className="mr-2 rounded-full bg-zf-raised px-2 py-0.5 text-xs font-semibold text-zf-muted">
                      {e.action}
                    </span>
                    <span className="text-zf-ink">
                      {e.actor} — {e.entityType} {e.entityId}
                      {e.note ? `: ${e.note}` : ""}
                      {e.details ? ` (${e.details})` : ""}
                    </span>
                  </span>
                </li>
              ))}
            </ol>
          )}
          {fallback.length > 0 && (
            <>
              <h3 className="mt-4 font-semibold">File history (rebuilt in your browser)</h3>
              {trailList(fallback)}
            </>
          )}
        </>
      )}
    </section>
  );
}
