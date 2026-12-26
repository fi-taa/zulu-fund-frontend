"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowUpRight, CheckCheck, Clock3, FileUp, Search, X } from "lucide-react";
import { useStore } from "@/lib/store";
import { documentStatus } from "@/components/DocumentChecklist";
import { Badge } from "@/components/ui/badge";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { fileHref } from "@/lib/file-href";

export default function DocumentsPage() {
  const { applications, loaded, user } = useStore();
  const [filter, setFilter] = useState("Outstanding");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(50);
  if (!loaded) return <LoadingSkeleton rows={5} label="Loading documents" />;
  const officer = user?.role === "Officer";
  const waiting = officer ? "Awaiting officer" : "Under review";
  const rows = applications.filter(a => !a.decision).flatMap(app =>
    app.documents.filter(d => d.required).map(doc => ({ app, doc, status: documentStatus(doc, officer) })));
  const pending = rows.filter(r => r.status === waiting);
  const approved = rows.filter(r => r.doc.complete);
  const gaps = rows.filter(r => !r.doc.complete && r.status !== waiting);
  const term = query.trim().toLowerCase();
  const visible = [...pending, ...gaps, ...approved].filter(({app,doc,status}) =>
    (filter === "Outstanding" ? !doc.complete : filter === "Needs upload" ? !doc.complete && status !== waiting : filter === status)
    && [app.applicantName,app.id,doc.label].some(text => text.toLowerCase().includes(term)));
  const groups = [
    { label: waiting, count: pending.length, icon: Clock3, tone: "bg-zf-action-soft text-zf-action-soft-ink" },
    { label: "Needs upload", count: gaps.length, icon: FileUp, tone: "bg-zf-warn-soft text-zf-warn-ink" },
    { label: "Approved", count: approved.length, icon: CheckCheck, tone: "bg-zf-ok-soft text-zf-ok-ink" },
  ];
  function select(value: string) { setFilter(value); setLimit(50); }
  return (
    <div className="space-y-5" id="queue">
      <header>
        <h1 className="text-3xl font-semibold tracking-tight">Document queue</h1>
        <p className="mt-1 text-sm text-zf-muted">Required documents across open applications · Files awaiting review appear first</p>
      </header>
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        {groups.map(({label,count,icon:Icon,tone}) =>
          <button key={label} aria-pressed={filter===label} onClick={() => select(filter===label ? "Outstanding" : label)}
            className={`flex flex-col-reverse items-start justify-end gap-2 rounded-xl border p-3 text-left shadow-zf sm:flex-row sm:items-center sm:justify-between sm:p-5 ${filter===label ? "border-zf-action bg-zf-action-soft" : "border-zf-border bg-zf-surface hover:border-zf-action"}`}>
            <span><span className="block text-xs font-semibold text-zf-muted sm:text-sm">{label}</span><strong className="text-2xl tabular-nums sm:text-3xl">{count}</strong></span>
            <span className={`rounded-xl p-2.5 ${tone}`}><Icon size={21}/></span>
          </button>)}
      </div>
      <section className="overflow-hidden rounded-xl border border-zf-border bg-zf-surface shadow-zf">
        <div className="flex flex-wrap items-center gap-3 p-4">
          <label className="flex min-w-0 flex-auto items-center gap-2 rounded-lg border border-zf-border-strong px-3 focus-within:ring-2 focus-within:ring-zf-ring">
            <Search size={17} className="shrink-0 text-zf-muted"/>
            <input aria-label="Search documents" className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none" placeholder="Search applicant, ID or document" value={query}
              onChange={e => { setQuery(e.target.value); setLimit(50); }}/>
            {query && <button aria-label="Clear search" onClick={() => setQuery("")}><X size={16}/></button>}
          </label>
          <select aria-label="Document status" className="h-10 rounded-lg border border-zf-border-strong bg-zf-surface px-3 text-sm" value={filter} onChange={e => select(e.target.value)}>
            {["Outstanding", waiting, "Needs upload", "Attachment needed", officer ? "AI check failed" : "Replacement needed", "Changes requested", "Approved"].map(s => <option key={s}>{s}</option>)}
          </select>
          <span className="text-xs text-zf-muted" aria-live="polite">{visible.length} results</span>
        </div>
        <div className="hidden grid-cols-[1fr_1.2fr_10rem_20px] gap-4 border-y border-zf-border bg-zf-raised px-5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-zf-muted md:grid">
          <span>Applicant</span><span>Document</span><span>Status</span>
        </div>
        {!visible.length ? <EmptyState title="No matching documents" body="Try another search or status." /> :
          <ul className="divide-y divide-zf-border">
            {visible.slice(0, limit).map(({ app, doc, status }) =>
              <li key={app.id + doc.id}>
                <Link href={fileHref(app.id, "docs") + "#doc-" + doc.id} className="grid items-center gap-2 px-5 py-4 text-sm hover:bg-zf-raised md:grid-cols-[1fr_1.2fr_10rem_20px] md:gap-4">
                  <div><strong className="font-semibold">{app.applicantName}</strong><p className="text-xs text-zf-muted">{app.id}</p></div>
                  <span className="text-zf-muted">{doc.label}</span>
                  <span><Badge tone={doc.complete ? "ok" : status===waiting ? "info" : doc.revision ? "warn" : "neutral"}>{status}</Badge></span>
                  <ArrowUpRight size={17} className="hidden text-zf-action md:block"/>
                </Link>
              </li>)}
          </ul>}
        {limit < visible.length && <button className="w-full border-t border-zf-border py-3 text-zf-action" onClick={() => setLimit(limit + 50)}>Show more</button>}
      </section>
    </div>
  );
}
