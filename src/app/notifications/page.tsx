"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import { countUnread, sortNotificationsNewestFirst } from "@/lib/api";
import EmptyState from "@/components/EmptyState";

export default function NotificationsPage() {
  const { notifications, loaded, apiError, markNotificationRead, markAllNotificationsRead } = useStore();
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  // Live list from GET /api/notifications when the server is up
  // (seed rows + one unread row per decision, booking and missed
  // payment since backend Cycle 24); the seeded demo list only when
  // the server is unreachable. Newest first — the server lists
  // oldest first, which buries the newest event at the bottom.
  const sorted = sortNotificationsNewestFirst(notifications);
  const unread = countUnread(notifications);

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
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Notifications</h1>
          <p className="zf-lede">
            {unread} unread · {notifications.length} total.{" "}
            {apiError
              ? "Showing MVP notifications — the Zulu Fund server is not reachable."
              : "Live from the Zulu Fund server — decisions, bookings and missed payments appear here as they happen."}
          </p>
        </div>
        <button
          onClick={() => void handleMarkAllRead()}
          disabled={unread === 0 || busyId !== null}
          className="zf-btn-primary shrink-0"
        >
          {busyId === "all" ? "Marking all read…" : "Mark all read"}
        </button>
      </header>
      {error && <p className="text-sm font-semibold text-red-700" role="alert">{error}</p>}
      {sorted.length === 0 ? (
        <EmptyState title="No notifications yet" body="Decisions, bookings and missed payments will appear here." />
      ) : (
        <div className="space-y-3">
          {sorted.map((n) => (
            <article key={n.id} className={`zf-card ${n.read ? "bg-slate-50" : "border-l-4 border-l-teal-600"}`}>
              <div className="flex items-center justify-between gap-3">
                <span className="flex min-w-0 flex-wrap items-center gap-2">
                  <Link href={n.href} className="font-semibold hover:underline">{n.title}</Link>
                  {!n.read && (
                    <span className="rounded-full bg-teal-700 px-2 py-0.5 text-xs font-bold text-white">Unread</span>
                  )}
                </span>
                <span className="shrink-0 text-xs text-slate-500">{n.createdAt}</span>
              </div>
              <p className="mt-1 text-sm text-slate-600">{n.body}</p>
              {!n.read && (
                <button
                  onClick={() => void handleMarkRead(n.id)}
                  disabled={busyId !== null}
                  className="zf-btn-primary mt-2 px-3 py-1.5"
                >
                  {busyId === n.id ? "Marking read…" : "Mark read"}
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
