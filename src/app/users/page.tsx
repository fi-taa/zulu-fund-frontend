"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import type { Role } from "@/lib/types";

export default function UsersPage() {
  const { users, loaded, changeUserRole } = useStore();
  const [msg, setMsg] = useState<string | null>(null);
  const [msgIsError, setMsgIsError] = useState(false);
  if (!loaded) return <p className="text-slate-500">Loading…</p>;
  const changeRole = async (id: string, role: Role) => {
    const r = await changeUserRole(id, role);
    // A server rejection is not applied — say so instead of the
    // success message (Cycle 14).
    if (!r.ok) { setMsgIsError(true); setMsg(r.error ?? "Could not change the role."); return; }
    setMsgIsError(false);
    setMsg(`Role updated for ${id} — applied here and sent to the Zulu Fund server when it is reachable.`);
  };
  return (
    <div className="space-y-5">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Users &amp; roles</h1>
          <p className="zf-lede">MVP users only — there is no real authentication in this MVP. In production, roles gate what each person can do: Borrowers see only their own loans, Appraisers value projects, Officers decide, Admins set the rules.</p>
        </div>
      </header>
      {msg && <p className={`rounded-lg p-3 text-sm ${msgIsError ? "bg-red-50 text-red-800" : "bg-teal-50 text-teal-900"}`} role={msgIsError ? "alert" : "status"}>{msg}</p>}
      <div className="zf-table-wrap">
        <table className="zf-table min-w-[620px]">
          <thead><tr>
            <th>User</th><th>Email</th><th>Role</th><th>Status</th><th>Change role</th>
          </tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-semibold text-slate-900">{u.name}</td>
                <td>{u.email}</td>
                <td><StatusBadge status={u.role} /></td>
                <td><StatusBadge status={u.active ? "Active" : "Inactive"} tone={u.active ? "good" : "neutral"} /></td>
                <td>
                  <select value={u.role} onChange={(e) => void changeRole(u.id, e.target.value as Role)} className="zf-select w-44" aria-label={`Role for ${u.name}`}>
                    <option value="Officer">Officer</option><option value="Borrower">Borrower</option><option value="Appraiser">Appraiser</option>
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
