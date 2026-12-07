"use client";

import { useStore } from "@/lib/store";
import { API_BASE_URL as API_URL } from "@/lib/api";

export default function ApiStatusBanner() {
  const { loaded, apiError, actionError } = useStore();
  if (!loaded) {
    return (
      <div
        className="border-b border-zf-border bg-zf-action-soft/40 px-4 py-2"
        role="status"
        aria-live="polite"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-2.5 text-[13px] text-zf-action-soft-ink">
          <span className="relative flex h-2.5 w-2.5" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-zf-action opacity-40" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-zf-action" />
          </span>
          <span className="font-medium">Opening your desk</span>
          <span className="text-zf-muted">Fetching portfolio…</span>
        </div>
        <div className="mx-auto mt-2 h-0.5 max-w-xs overflow-hidden rounded-full bg-zf-border">
          <div className="h-full w-1/3 animate-[zf-indeterminate_1.1s_ease-in-out_infinite] rounded-full bg-zf-action" />
        </div>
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
              Offline
            </span>
            <span>Server not reachable ({API_URL}). Changes will not be saved until it is back.</span>
            {API_URL.includes("localhost") || API_URL.includes("127.0.0.1") ? (
              <span className="text-zf-warn-ink/80">
                Start with <code className="rounded-zf-sm bg-white/70 px-1.5 py-0.5 font-mono text-xs">cd backend &amp;&amp; uvicorn main:app --reload --port 8000</code> then refresh.
              </span>
            ) : (
              <span className="text-zf-warn-ink/80">Refresh after the API is back, or sign in again if your session expired.</span>
            )}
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
