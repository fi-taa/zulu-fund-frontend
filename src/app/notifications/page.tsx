"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { countUnread, sortNotificationsNewestFirst } from "@/lib/api";
import EmptyState from "@/components/EmptyState";
import MetricStrip from "@/components/MetricStrip";
import { Button } from "@/components/ui/button";
import { SegmentedControl } from "@/components/ui/segmented-control";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function NotificationsPage() {
  const { notifications, loaded, apiError, markNotificationRead, markAllNotificationsRead } = useStore();
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  if (!loaded) return <LoadingSkeleton rows={4} label="Loading notifications" />;

  const sorted = sortNotificationsNewestFirst(notifications);
  const unread = countUnread(notifications);
  const shown = filter === "unread" ? sorted.filter((n) => !n.read) : sorted;

  const handleMarkRead = async (id: string) => {
    setError(null);
    setBusyId(id);
    const r = await markNotificationRead(id);
    setBusyId(null);
    if (!r.ok) setError(r.error ?? "Could not mark the notification read.");
  };

  const handleMarkAllRead = async () => {
    setError(null);
    setBusyId("all");
    const r = await markAllNotificationsRead();
    setBusyId(null);
    if (!r.ok) setError(r.error ?? "Could not mark all notifications read.");
  };

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Notifications</h1>
          <p className="zf-lede">
            {apiError ? "MVP list — server unreachable." : "Live decisions, bookings, and missed payments."}
          </p>
        </div>
        <Button size="sm" disabled={unread === 0 || busyId !== null} onClick={() => void handleMarkAllRead()}>
          {busyId === "all" ? "Marking…" : "Mark all read"}
        </Button>
      </header>

      <MetricStrip
        items={[
          { label: "Unread", value: unread, tone: unread ? "warn" : "ok" },
          { label: "Total", value: notifications.length },
        ]}
      />

      <SegmentedControl
        ariaLabel="Filter notifications"
        size="sm"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: `All (${sorted.length})` },
          { value: "unread", label: `Unread (${unread})` },
        ]}
      />

      {error && (
        <p className="text-sm font-semibold text-zf-danger-ink" role="alert">
          {error}
        </p>
      )}

      {shown.length === 0 ? (
        <EmptyState
          title={filter === "unread" ? "All caught up" : "No notifications yet"}
          body={filter === "unread" ? "Nothing unread." : "Decisions, bookings and missed payments will appear here."}
        />
      ) : (
        <ul className="overflow-hidden rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf">
          {shown.map((n) => (
            <li
              key={n.id}
              className={`flex flex-wrap items-start justify-between gap-3 border-b border-zf-border px-3 py-3 last:border-0 ${
                n.read ? "bg-zf-raised/50" : "border-l-4 border-l-zf-action"
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Link href={n.href} className="text-[13px] font-semibold text-zf-ink hover:text-zf-action hover:underline">
                    {n.title}
                  </Link>
                  {!n.read && (
                    <span className="rounded-full bg-zf-action px-2 py-0.5 text-[10px] font-semibold text-zf-action-ink">
                      Unread
                    </span>
                  )}
                </div>
                <p className="mt-1 text-[12px] text-zf-muted">{n.body}</p>
                <p className="mt-1 text-[11px] text-zf-faint">{n.createdAt}</p>
              </div>
              {!n.read && (
                <Button size="sm" variant="secondary" disabled={busyId !== null} onClick={() => void handleMarkRead(n.id)}>
                  {busyId === n.id ? "…" : "Mark read"}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
