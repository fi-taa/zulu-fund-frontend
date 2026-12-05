"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import MetricStrip from "@/components/MetricStrip";
import type { Role } from "@/lib/types";
import LoadingSkeleton from "@/components/LoadingSkeleton";

export default function UsersPage() {
  const { users, loaded, changeUserRole } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [msgIsError, setMsgIsError] = useState(false);

  if (!loaded) return <LoadingSkeleton rows={4} label="Loading users" />;

  const changeRole = async (id: string, role: Role) => {
    const r = await changeUserRole(id, role);
    if (!r.ok) {
      setMsgIsError(true);
      setMsg(r.error ?? "Could not change the role.");
      return;
    }
    setMsgIsError(false);
    setMsg(`Role updated for ${id}.`);
  };

  const officers = users.filter((u) => u.role === "Officer").length;

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Users &amp; roles</h1>
          <p className="zf-lede">MVP directory — roles gate what each person can do in production.</p>
        </div>
      </header>

      <MetricStrip
        items={[
          { label: "Users", value: users.length },
          { label: "Officers", value: officers },
          { label: "Active", value: users.filter((u) => u.active).length, tone: "ok" },
        ]}
      />

      {msg && (
        <p
          className={`rounded-zf border px-3 py-2 text-sm ${
            msgIsError
              ? "border-zf-danger/30 bg-zf-danger-soft text-zf-danger-ink"
              : "border-zf-action/25 bg-zf-action-soft text-zf-action-soft-ink"
          }`}
          role={msgIsError ? "alert" : "status"}
        >
          {msg}
        </p>
      )}

      <div className="zf-table-wrap">
        <table className="zf-table min-w-[620px]">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Change role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-semibold text-zf-ink">{u.name}</td>
                <td>{u.email}</td>
                <td>
                  <StatusBadge status={u.role} />
                </td>
                <td>
                  <StatusBadge status={u.active ? "Active" : "Inactive"} tone={u.active ? "good" : "neutral"} />
                </td>
                <td>
                  <select
                    value={u.role}
                    onChange={(e) => void changeRole(u.id, e.target.value as Role)}
                    className="zf-select w-44"
                    aria-label={`Role for ${u.name}`}
                  >
                    <option value="Officer">Officer</option>
                    <option value="Borrower">Borrower</option>
                    <option value="Appraiser">Appraiser</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
