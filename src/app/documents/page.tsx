"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";

export default function DocumentsPage() {
  const { applications, loaded, toggleDocument } = useStore();
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const total = applications.flatMap((a) => a.documents.map((d) => ({ app: a, doc: d })));
  const missing = total.filter((x) => !x.doc.complete);
  return (
    <div className="space-y-5">
      <header>
        <h1 className="zf-h1">Document centre</h1>
        <p className="zf-lede">{total.length - missing.length} of {total.length} required documents complete · {missing.length} still missing across the portfolio. DBE files need a feasibility study, financial projections, ESIA and collateral documents — not just an ID.</p>
      </header>
      {missing.length === 0 ? <EmptyState title="Nothing missing" body="Every required document is complete." /> : (
        <section className="zf-card">
          <h2 className="font-semibold">Missing documents — chase these first</h2>
          <ul className="mt-3 divide-y">
            {missing.map(({ app, doc }) => (
              <li key={`${app.id}-${doc.id}`} className="flex items-center justify-between gap-3 py-2">
                <span><Link href={`/applications/${app.id}`} className="font-medium hover:underline">{app.applicantName}</Link> <span className="text-slate-500">· {doc.label}</span></span>
                <span className="flex items-center gap-2"><StatusBadge status={app.status} />
                  <button onClick={() => void toggleDocument(app.id, doc.id)} className="zf-btn-secondary !px-2 !py-1 !text-xs">Mark received</button></span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="zf-card">
        <h2 className="font-semibold">All documents by application</h2>
        <div className="mt-3 space-y-4">
          {applications.map((a) => (
            <div key={a.id}>
              <Link href={`/applications/${a.id}`} className="font-medium hover:underline">{a.applicantName} · {a.id}</Link>
              <ul className="mt-1 space-y-1 text-sm">
                {a.documents.map((d) => (
                  <li key={d.id} className="flex items-center gap-2">
                    <input type="checkbox" checked={d.complete} onChange={() => void toggleDocument(a.id, d.id)} className="h-4 w-4 accent-teal-700" aria-label={d.label} />
                    <span className={d.complete ? "text-slate-500 line-through" : ""}>{d.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
