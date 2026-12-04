"use client";

import Link from "next/link";
import { DEMO_ACTIVITY } from "@/lib/data";

export default function ActivityPage() {
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Activity log</h1>
          <p className="zf-lede">Every important action in the MVP, dated and named. In production this is the audit trail — decisions, payment changes and notes are logged here and cannot be edited away.</p>
        </div>
      </header>
      <ol className="space-y-3">
        {DEMO_ACTIVITY.map((a) => (
          <li key={a.id} className="zf-card border-l-4 border-l-teal-600">
            <span className="text-xs text-slate-500">{a.createdAt} · {a.actor}</span>
            <p className="mt-1 text-sm"><strong>{a.action}</strong> — {a.target}</p>
          </li>
        ))}
      </ol>
      <p className="text-sm text-slate-500">See also: <Link href="/applications/ZT-1006" className="font-semibold hover:underline">a decided application</Link> and <Link href="/loans/LN-2004" className="font-semibold hover:underline">a loan timeline</Link>.</p>
    </div>
  );
}
