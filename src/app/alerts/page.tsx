"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function AlertsPage() {
  const { alerts, loans, loaded, acknowledgeAlert, addFollowUpNote } = useStore();
  const [drafts, setDrafts] = useState<Record<string, { action: string; owner: string }>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  if (!loaded) return <LoadingSkeleton />;
  const open = alerts.filter((a) => !a.acknowledged);

  const ack = async (alertId: string, loanId: string) => {
    const draft = drafts[alertId] ?? { action: "", owner: "" };
    if (draft.action.trim().length < 3) {
      setErrors((e) => ({ ...e, [alertId]: "Name a next action (at least 3 characters) before acknowledging." }));
      return;
    }
    setBusyId(alertId);
    setErrors((e) => ({ ...e, [alertId]: "" }));
    const note = await addFollowUpNote(
      "loan",
      loanId,
      `Alert acknowledged${draft.owner.trim() ? ` — owner ${draft.owner.trim()}` : ""}`,
      draft.action.trim(),
    );
    if (!note.ok) {
      setErrors((e) => ({ ...e, [alertId]: note.error ?? "Could not save the next action." }));
      setBusyId(null);
      return;
    }
    acknowledgeAlert(alertId);
    setBusyId(null);
  };

  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Alerts</h1>
          <p className="zf-lede">{open.length} open · {alerts.length} total. Acknowledge only after a next action (and owner) is on the file.</p>
        </div>
      </header>
      {alerts.length === 0 ? (
        <EmptyState title="No alerts" body="Alerts about missed payments and watchlist changes will appear here." />
      ) : (
        <div className="space-y-3">
          {alerts.map((a) => {
            const loan = loans.find((l) => l.id === a.loanId);
            const draft = drafts[a.id] ?? { action: "", owner: "" };
            return (
              <article key={a.id} className={`zf-card ${a.acknowledged ? "bg-zf-raised" : a.severity === "High" ? "border-l-4 border-l-zf-danger" : a.severity === "Medium" ? "border-l-4 border-l-zf-warn" : ""}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-semibold">{a.borrowerName} · <Link href={`/loans/${a.loanId}`} className="hover:underline">{a.loanId}</Link></span>
                  <span className="flex items-center gap-2"><StatusBadge status={a.severity} tone={a.severity === "High" ? "bad" : a.severity === "Medium" ? "warn" : "neutral"} /><span className="text-xs text-zf-muted">{a.createdAt}</span></span>
                </div>
                <p className="mt-1 text-sm text-zf-muted">{a.message}</p>
                {loan && loan.watchlist !== "Green" && (
                  <p className="mt-1 text-xs font-semibold text-zf-muted">Watchlist {loan.watchlist} — ownership required before ack</p>
                )}
                {a.acknowledged ? (
                  <p className="mt-2 text-xs text-zf-muted">Acknowledged</p>
                ) : (
                  <div className="mt-3 space-y-2">
                    <div className="flex flex-wrap gap-2">
                      <Input
                        value={draft.action}
                        onChange={(e) => setDrafts((d) => ({ ...d, [a.id]: { ...draft, action: e.target.value } }))}
                        placeholder="Next action (required)"
                        aria-label={`Next action for ${a.loanId}`}
                        className="min-w-56 flex-1"
                      />
                      <Input
                        value={draft.owner}
                        onChange={(e) => setDrafts((d) => ({ ...d, [a.id]: { ...draft, owner: e.target.value } }))}
                        placeholder="Owner (optional)"
                        aria-label={`Owner for ${a.loanId}`}
                        className="min-w-40 flex-1"
                      />
                      <Button
                        type="button"
                        disabled={busyId === a.id}
                        onClick={() => void ack(a.id, a.loanId)}
                      >
                        {busyId === a.id ? "Saving…" : "Acknowledge"}
                      </Button>
                    </div>
                    {errors[a.id] && <p className="text-sm text-zf-danger-ink" role="alert">{errors[a.id]}</p>}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
