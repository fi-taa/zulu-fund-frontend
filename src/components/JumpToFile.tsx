"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { Input } from "@/components/ui/input";
import { fileHref, loanFileHref } from "@/lib/file-href";

export default function JumpToFile({ compact = false }: { compact?: boolean }) {
  const { applications, loans } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const hits = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (needle.length < 1) return [];
    const apps = applications
      .filter((a) => a.id.toLowerCase().includes(needle) || a.applicantName.toLowerCase().includes(needle))
      .slice(0, 5)
      .map((a) => ({ href: fileHref(a.id), label: `${a.applicantName} · ${a.id}`, kind: "File" }));
    const lns = loans
      .filter((l) => l.id.toLowerCase().includes(needle) || l.borrowerName.toLowerCase().includes(needle))
      .slice(0, 5)
      .map((l) => ({
        href: loanFileHref(l, l.watchlist === "Green" ? "repay" : "watch"),
        label: `${l.borrowerName} · ${l.id} → ${l.applicationId}`,
        kind: "Booked",
      }));
    return [...apps, ...lns].slice(0, 8);
  }, [q, applications, loans]);

  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen(true);
        root.current?.querySelector("input")?.focus();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div ref={root} data-tour="search-bar" className={`relative ${compact ? "w-44 md:w-56" : "w-full max-w-sm"}`}>
      <label className="sr-only" htmlFor="jump-to-file">Jump to file</label>
      <Input
        id="jump-to-file"
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        placeholder="Jump to file… (⌘K)"
        className="h-8 text-sm"
        autoComplete="off"
      />
      {open && hits.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-64 w-full overflow-auto rounded-zf border border-zf-border bg-zf-surface py-1 shadow-zf-md" role="listbox">
          {hits.map((h) => (
            <li key={h.href}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm hover:bg-zf-action-soft"
                onClick={() => { router.push(h.href); setQ(""); setOpen(false); }}
              >
                <span className="truncate font-medium text-zf-ink">{h.label}</span>
                <span className="shrink-0 text-xs text-zf-faint">{h.kind}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
