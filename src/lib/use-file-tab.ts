"use client";

import { useCallback } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Keep the active file tab in `?tab=` so Edit → back (and refresh) restore it. */
export function useFileTab(tabIds: readonly string[], fallback = "overview") {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const raw = searchParams.get("tab");
  const tab = raw && tabIds.includes(raw) ? raw : fallback;

  const setTab = useCallback(
    (id: string) => {
      const next = tabIds.includes(id) ? id : fallback;
      const params = new URLSearchParams(searchParams.toString());
      if (next === fallback) params.delete("tab");
      else params.set("tab", next);
      const q = params.toString();
      router.replace(q ? `${pathname}?${q}` : pathname, { scroll: false });
    },
    [tabIds, fallback, router, pathname, searchParams],
  );

  return [tab, setTab] as const;
}

/** Build `/path?tab=` when leaving a tabbed file (Edit, related links). */
export function withTab(href: string, tab: string, fallback = "overview"): string {
  if (!tab || tab === fallback) return href;
  const join = href.includes("?") ? "&" : "?";
  return `${href}${join}tab=${encodeURIComponent(tab)}`;
}
