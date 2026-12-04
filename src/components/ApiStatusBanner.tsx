"use client";

import { useStore } from "@/lib/store";
import { API_BASE_URL as API_URL } from "@/lib/api";

export default function ApiStatusBanner() {
  const { loaded, apiError, actionError } = useStore();
  if (!loaded) {
    return (
      <div className="border-b border-zf-border bg-zf-surface px-4 py-2 text-center text-sm text-zf-muted" role="status">
        <span className="mr-2 inline-block h-2 w-2 animate-pulse rounded-full bg-zf-action" aria-hidden="true" />
        Loading Zulu Fund data…
      </div>
    );
  }
  return (
    <>
      {apiError && (
        <div className="border-b border-zf-warn/30 bg-zf-warn-soft px-4 py-2" role="alert">
          <p className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[13px] leading-relaxed text-zf-warn-ink">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span className="h-2 w-2 rounded-full bg-zf-warn" aria-hidden="true" />
              MVP mode
            </span>
            <span>Server not reachable ({API_URL}) — showing MVP seed data; changes won&apos;t be saved.</span>
            <span className="text-zf-warn-ink/80">
              Start with <code className="rounded-zf-sm bg-white/70 px-1.5 py-0.5 font-mono text-xs">cd backend &amp;&amp; uvicorn main:app --reload --port 8000</code> then refresh.
            </span>
          </p>
        </div>
      )}
      {actionError && (
        <div className="border-b border-zf-danger/30 bg-zf-danger-soft px-4 py-2.5 text-center text-sm text-zf-danger-ink" role="alert">
          {actionError}
        </div>
      )}
    </>
  );
}
