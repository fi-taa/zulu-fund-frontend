"use client";

import { useEffect, useRef, useState } from "react";
import { useStore } from "@/lib/store";
import { downloadDocument } from "@/lib/api";
import type { Application, DocumentItem } from "@/lib/types";
import { FileText, FileCheck2, Download, CloudUpload, ShieldCheck, Check, MessageSquareText, X, LoaderCircle, Paperclip } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function documentStatus(doc: DocumentItem, officer = false) {
  if (doc.complete) return doc.stage === "approved" ? "Approved" : "Historical record";
  if (doc.stage === "submitted" || doc.stage === "pending_review") return officer ? "Awaiting officer" : "Under review";
  if (doc.stage === "replacement_required" || doc.stage === "ai_failed") return officer ? "AI check failed" : "Replacement needed";
  if (doc.stage === "rejected") return "Changes requested";
  return "Attachment needed";
}

function Attachment({ app, doc, busy, run }: {
  app: Application;
  doc: DocumentItem;
  busy: string;
  run: (id: string, task: () => Promise<void>) => Promise<void>;
}) {
  const { user, changeDocument } = useStore();
  const [note, setNote] = useState("");
  const [file, setFile] = useState<File>();
  const [error, setError] = useState("");
  const officer = user?.role === "Officer";
  const access = officer || (user?.role === "Borrower" && user.id === app.documentOwner);
  const editable = access && !app.decision && !doc.complete;
  const pending = doc.stage === "pending_review" || doc.stage === "submitted";
  const failed = doc.stage === "replacement_required" || doc.stage === "ai_failed" || doc.stage === "rejected";
  const [drag, setDrag] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  function select(files: FileList | null) {
    if (!files?.length || busy) return;
    const next = files[0];
    const invalid = files.length !== 1 || !next.size || next.size > 8 * 1024 * 1024 ||
      !["image/png", "image/jpeg", "application/pdf"].includes(next.type);
    setError(invalid ? "Choose one nonempty PDF, JPEG or PNG up to 8 MiB." : "");
    setFile(invalid ? undefined : next);
  }
  const act = (task: () => Promise<void>) => {
    setError("");
    void run(doc.id, task).catch(e => setError(e instanceof Error ? e.message : "Try again."));
  };
  return (
    <li id={`doc-${doc.id}`} tabIndex={-1} className="scroll-mt-48 p-4 text-sm target:bg-zf-raised sm:p-5" aria-busy={busy === doc.id}>
      <div className="flex gap-3">
        <span className={`hidden h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:flex ${doc.complete ? "bg-zf-ok-soft text-zf-ok-ink" : failed ? "bg-zf-warn-soft text-zf-warn-ink" : "bg-zf-action-soft text-zf-action-soft-ink"}`}>
          {doc.complete ? <FileCheck2 size={21}/> : <FileText size={21}/>}
        </span>
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-zf-ink">{doc.label}{!doc.required && " (optional)"}</h3>
            <Badge tone={doc.complete ? "ok" : pending ? "info" : failed ? "warn" : "neutral"}>{documentStatus(doc, officer)}</Badge>
          </div>
          {doc.validationNotice && <p role="status" className="break-words text-zf-warn-ink">{doc.validationNotice}</p>}
          {officer && doc.aiReason && doc.validationMode !== "synthetic_demo" && <p className="break-words text-zf-muted">
            <strong className={doc.stage === "ai_failed" ? "text-zf-danger-ink" : "text-zf-ok-ink"}>AI {doc.stage === "ai_failed" ? "failed" : "passed"} · </strong>{doc.aiReason}</p>}
          {!officer && failed && !doc.reviewNote && <p className="text-zf-muted">Upload a clear, complete copy that covers the requested period.</p>}
          {doc.reviewNote && <p className="flex gap-2 rounded-zf bg-zf-raised px-3 py-2 text-zf-ink"><MessageSquareText size={16} className="mt-0.5 shrink-0 text-zf-muted"/><span className="break-words min-w-0">{doc.reviewNote}</span></p>}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zf-muted empty:hidden">
            {access && doc.revision && <button className="inline-flex items-center gap-1.5 font-semibold text-zf-action hover:underline" disabled={!!busy}
              onClick={() => act(() => downloadDocument(app.id, doc))}><Download size={15}/>Download {doc.mediaType?.split("/")[1]?.toUpperCase()}</button>}
            {doc.reviewedBy && <span>Reviewed by {doc.reviewedBy} · {doc.reviewedAt && new Date(doc.reviewedAt).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})}</span>}
          </div>
          {editable && !pending && (
            <div className={`flex flex-wrap items-center gap-3 rounded-lg border border-dashed px-3 py-3 ${drag ? "border-zf-action bg-zf-action-soft" : "border-zf-border-strong bg-zf-raised"}`}
              onDragOver={e => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
              onDrop={e => { e.preventDefault(); setDrag(false); select(e.dataTransfer.files); }}>
              <input ref={input} hidden type="file" accept="application/pdf,image/png,image/jpeg" disabled={!!busy}
                aria-label={`Attach ${doc.label}`} onChange={e => { select(e.target.files); e.target.value = ""; }} />
              {file ? <>
                <Paperclip size={18} className="text-zf-action"/>
                <span className="min-w-0 flex-1 truncate" title={file.name}>{file.name} · {Math.ceil(file.size/1024)} KB</span>
                <button aria-label="Remove selected file" disabled={!!busy} onClick={() => setFile(undefined)}><X size={17}/></button>
                <Button size="sm" disabled={!!busy} onClick={() => act(() => changeDocument(app.id, doc, { file }))}>
                  {busy === doc.id ? <><LoaderCircle className="animate-spin"/>Sending…</> : failed ? "Replace file" : "Upload document"}
                </Button>
              </> : <button type="button" disabled={!!busy} onClick={() => input.current?.click()}
                aria-label={`Choose file for ${doc.label}`} className="flex w-full flex-wrap items-center justify-center gap-2 text-zf-muted">
                <CloudUpload size={20} className="text-zf-action"/><span><strong className="text-zf-action">Choose {failed ? "replacement" : "file"}</strong> or drop it here</span>
              </button>}
            </div>
          )}
          {editable && pending && officer && (
            <div className="space-y-2 rounded-lg bg-zf-raised p-3">
              <label className="block font-semibold">Officer note
                <textarea maxLength={500} rows={2} placeholder="Explain any changes the applicant needs to make"
                  className="mt-1 block w-full rounded-zf border border-zf-border bg-zf-surface p-2 font-normal" value={note} onChange={e => setNote(e.target.value)} />
              </label>
              <div className="flex flex-wrap items-center gap-2">
                <Button size="sm" disabled={!!busy} onClick={() => act(() => changeDocument(app.id, doc, {decision:"approve", note}))}><Check/>Approve document</Button>
                <Button variant="secondary" size="sm" disabled={!!busy || !note.trim()} onClick={() => act(() => changeDocument(app.id, doc, {decision:"reject", note}))}>Request changes</Button>
                <span className="text-xs text-zf-muted">A note is required for changes.</span>
              </div>
            </div>
          )}
          {error && <p role="alert" className="text-zf-danger-ink">{error}</p>}
        </div>
      </div>
    </li>
  );
}

export default function DocumentChecklist({ application }: { application: Application }) {
  const [busy, setBusy] = useState("");
  const { user } = useStore();
  const done = application.documents.filter(d => d.complete).length;
  async function run(id: string, task: () => Promise<void>) {
    setBusy(id);
    try { await task(); } finally { setBusy(""); }
  }
  const total = application.documents.length;
  const percent = total ? Math.round(done / total * 100) : 0;
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id.startsWith("doc-")) document.getElementById(id)?.scrollIntoView({block:"center"});
  }, [application.id]);
  return (
    <section className="overflow-hidden rounded-2xl border border-zf-border bg-zf-surface shadow-zf">
      <header className="flex items-center justify-between gap-4 bg-gradient-to-br from-[#063e39] to-[#0b665d] p-5 text-white sm:px-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-teal-100"><ShieldCheck size={16}/> {application.id}</div>
          <h2 className="mt-1 text-2xl font-semibold tracking-tight">Document verification</h2>
          <p aria-live="polite" className="mt-1 text-sm text-teal-50">{done} of {total} approved · {application.decision ? "Closed file" : application.applicantName}</p>
        </div>
        <div className="relative grid h-20 w-20 shrink-0 place-items-center">
          <svg viewBox="0 0 80 80" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="40" cy="40" r="35" stroke="white" opacity=".2" fill="none" strokeWidth="6"/>
            <circle cx="40" cy="40" r="35" stroke="#92e6c6" strokeLinecap="round" fill="none" strokeWidth="6" pathLength="100" strokeDasharray={`${percent} 100`}/>
          </svg>
          <strong className="text-xl">{percent}%</strong>
        </div>
      </header>
      {!application.decision && <p className="border-b border-zf-border bg-zf-raised px-5 py-3 text-xs text-zf-muted">One PDF (up to 25 pages), JPEG or PNG per document · 8 MiB max. Use synthetic files in this demo.</p>}
      {user?.role === "Borrower" && application.documentOwner !== user.id && <p className="p-4">Contact your officer to attach documents for this file.</p>}
      <ul className="divide-y divide-zf-border">
        {application.documents.map(doc => <Attachment key={`${application.id}-${doc.id}-${doc.revision}`} app={application} doc={doc} busy={busy} run={run} />)}
      </ul>
    </section>
  );
}
