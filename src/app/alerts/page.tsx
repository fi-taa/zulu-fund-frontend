"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import MetricStrip from "@/components/MetricStrip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { loanFileHref } from "@/lib/file-href";

export default function AlertsPage() {
  const { alerts, loans, loaded, acknowledgeAlert, addFollowUpNote } = useStore();
  const [drafts, setDrafts] = useState<Record<string, { action: string; owner: string }>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"open" | "all">("open");

  if (!loaded) return <LoadingSkeleton />;

  const open = alerts.filter((a) => !a.acknowledged);
  const shown = filter === "open" ? open : alerts;
  const high = open.filter((a) => a.severity === "High").length;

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
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Alerts</h1>
          <p className="zf-lede">Acknowledge only after a next action is on the file.</p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Open", value: open.length, tone: open.length ? "warn" : "ok" },
          { label: "High", value: high, tone: high ? "danger" : "default" },
          { label: "Total", value: alerts.length },
        ]}
      />

      <SegmentedControl
        ariaLabel="Filter alerts"
        size="sm"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "open", label: `Open (${open.length})` },
          { value: "all", label: `All (${alerts.length})` },
        ]}
      />

      {shown.length === 0 ? (
        <EmptyState
          title={filter === "open" ? "No open alerts" : "No alerts"}
          body={filter === "open" ? "Everything is acknowledged." : "Missed payments and watchlist changes will appear here."}
        />
      ) : (
        <div className="space-y-2">
          {shown.map((a) => {
            const loan = loans.find((l) => l.id === a.loanId);
            const draft = drafts[a.id] ?? { action: "", owner: "" };
            return (
              <article
                key={a.id}
                className={`rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf ${
                  a.acknowledged
                    ? "bg-zf-raised/80"
                    : a.severity === "High"
                      ? "border-l-4 border-l-zf-danger"
                      : a.severity === "Medium"
                        ? "border-l-4 border-l-zf-warn"
                        : ""
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-zf-ink">
                    {a.borrowerName} ·{" "}
                    <Link
                      href={loan ? loanFileHref(loan, "watch") : "/loan-book"}
                      className="text-zf-action hover:underline"
                    >
                      {a.loanId}
                    </Link>
                  </span>
                  <span className="flex items-center gap-2">
                    <StatusBadge
                      status={a.severity}
                      tone={a.severity === "High" ? "bad" : a.severity === "Medium" ? "warn" : "neutral"}
                    />
                    <span className="text-[11px] text-zf-muted">{a.createdAt}</span>
                  </span>
                </div>
                <p className="mt-1 text-[13px] text-zf-muted">{a.message}</p>
                {loan && loan.watchlist !== "Green" && (
                  <p className="mt-1 text-[11px] font-semibold text-zf-muted">
                    Watchlist {loan.watchlist} — ownership required before ack
                  </p>
                )}
                {a.acknowledged ? (
                  <p className="mt-2 text-[11px] text-zf-faint">Acknowledged</p>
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
                      <Button type="button" size="sm" disabled={busyId === a.id} onClick={() => void ack(a.id, a.loanId)}>
                        {busyId === a.id ? "Saving…" : "Acknowledge"}
                      </Button>
                    </div>
                    {errors[a.id] && (
                      <p className="text-sm text-zf-danger-ink" role="alert">
                        {errors[a.id]}
                      </p>
                    )}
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
