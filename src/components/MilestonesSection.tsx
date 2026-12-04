"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import {
  createMilestone,
  disburseMilestone,
  getMilestones,
  rejectMilestone,
  verifyMilestone,
} from "@/lib/api";
import type { DisbursementMilestone, Loan, MilestoneTotals } from "@/lib/types";
import StatusBadge from "./StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const STATUS_TONE: Record<string, "good" | "warn" | "bad" | "neutral"> = {
  Pending: "warn",
  Verified: "good",
  Disbursed: "neutral",
  Rejected: "bad",
};

/**
 * Staged disbursement for one loan (Cycle 1 backend). Tranches move
 * Pending -> Verified -> Disbursed; Rejected is terminal; the sum of
 * non-rejected tranches may never exceed the loan principal (the backend
 * enforces it, and the form checks it first). In MVP mode the backend
 * is down, so tranches are kept on this page only and labelled as such.
 */
export default function MilestonesSection({ loan }: { loan: Loan }) {
  const { formatMoney, role, refresh } = useStore();
  const [milestones, setMilestones] = useState<DisbursementMilestone[]>([]);
  const [totals, setTotals] = useState<MilestoneTotals | null>(null);
  const [server, setServer] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState(0);
  const [dueDate, setDueDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void getMilestones(loan.id)
      .then(({ milestones: ms, totals: t }) => {
        if (cancelled) return;
        setMilestones(ms);
        setTotals(t);
        setServer(true);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setServer(false);
        setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [loan.id]);

  const planned = totals?.totalPlannedEtb ?? milestones.filter((m) => m.status !== "Rejected").reduce((s, m) => s + m.amountEtb, 0);
  const disbursed = totals?.totalDisbursedEtb ?? milestones.filter((m) => m.status === "Disbursed").reduce((s, m) => s + m.amountEtb, 0);
  const remainingPrincipal = Math.max(0, loan.principal - planned);

  const applyLocal = (id: string, patch: Partial<DisbursementMilestone>) =>
    setMilestones((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));

  const act = async (
    id: string,
    fn: () => Promise<DisbursementMilestone>,
    localPatch: Partial<DisbursementMilestone>,
  ) => {
    setError(null);
    setBusyId(id);
    try {
      const saved = await fn();
      applyLocal(id, saved);
      await refresh();
    } catch {
      if (!server) applyLocal(id, localPatch);
      else setError("Could not update the milestone — is the Zulu Fund server running?");
    } finally {
      setBusyId(null);
    }
  };

  const create = async () => {
    setError(null);
    if (title.trim().length < 2) { setError("Milestone title is required (at least 2 characters)."); return; }
    if (!(amount > 0)) { setError("Tranche amount must be more than ETB 0."); return; }
    if (amount > remainingPrincipal) {
      setError(`ETB ${amount.toLocaleString()} exceeds the undisbursed principal (${formatMoney(remainingPrincipal)} left to allocate).`);
      return;
    }
    const input = { title: title.trim(), amountEtb: amount, dueDate: dueDate || undefined, note: "" };
    if (server) {
      try {
        const saved = await createMilestone(loan.id, input);
        setMilestones((prev) => [...prev, saved]);
        setTotals((t) => (t ? { ...t, totalPlannedEtb: t.totalPlannedEtb + amount, count: t.count + 1 } : t));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Could not create the milestone.");
        return;
      }
    } else {
      setMilestones((prev) => [
        ...prev,
        {
          id: `MS-local-${Date.now()}`,
          loanId: loan.id,
          title: input.title,
          amountEtb: input.amountEtb,
          dueDate: input.dueDate ?? null,
          status: "Pending",
          verifiedBy: null,
          verifiedAt: null,
          disbursedAt: null,
          note: "",
          createdAt: new Date().toISOString().slice(0, 10),
        },
      ]);
    }
    setTitle("");
    setAmount(0);
    setDueDate("");
  };

  if (!loaded) return <p className="text-zf-muted" role="status">Loading milestones…</p>;

  return (
    <section className="zf-card" aria-label="Disbursement milestones">
      <h2 className="text-lg font-semibold">Disbursement milestones</h2>
      <p className="text-sm text-zf-muted">
        DBE project loans release in tranches against verified progress — Pending → Verified → Disbursed.
        Planned {formatMoney(planned)} of {formatMoney(loan.principal)} · Disbursed {formatMoney(disbursed)} ·{" "}
        {formatMoney(remainingPrincipal)} left to allocate.
        {!server && " Zulu Fund server not reachable — tranches added here are kept in your browser only in MVP mode."}
      </p>

      {milestones.length === 0 ? (
        <p className="mt-3 text-sm text-zf-muted">No disbursement tranches yet — add the first one below.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {milestones.map((m) => (
            <li key={m.id} className={`rounded-lg border p-3 ${m.status === "Rejected" ? "border-l-4 border-l-zf-danger" : m.status === "Disbursed" ? "border-l-4 border-l-green-600" : m.status === "Verified" ? "border-l-4 border-l-teal-600" : "border-l-4 border-l-zf-warn"}`}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold">{m.title}</span>
                <span className="flex items-center gap-2">
                  <span className="zf-num text-sm text-zf-muted">{formatMoney(m.amountEtb)}</span>
                  <StatusBadge status={m.status} tone={STATUS_TONE[m.status]} />
                </span>
              </div>
              <p className="mt-1 text-xs text-zf-muted">
                {m.dueDate ? `Due ${m.dueDate} · ` : ""}Created {m.createdAt}
                {m.verifiedBy ? ` · Verified by ${m.verifiedBy}${m.verifiedAt ? ` on ${m.verifiedAt}` : ""}` : ""}
                {m.disbursedAt ? ` · Disbursed ${m.disbursedAt}` : ""}
                {m.note ? ` · ${m.note}` : ""}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {m.status === "Pending" && (
                  <Button
                    size="sm"
                    disabled={busyId === m.id}
                    onClick={() => void act(m.id, () => verifyMilestone(m.id, role), { status: "Verified", verifiedBy: role, verifiedAt: new Date().toISOString().slice(0, 10) })}
                  >Verify</Button>
                )}
                {m.status === "Verified" && (
                  <Button
                    size="sm"
                    disabled={busyId === m.id}
                    onClick={() => void act(m.id, () => disburseMilestone(m.id, role), { status: "Disbursed", disbursedAt: new Date().toISOString().slice(0, 10) })}
                  >Disburse</Button>
                )}
                {(m.status === "Pending" || m.status === "Verified") && (
                  <Button
                    size="sm"
                    variant="danger"
                    disabled={busyId === m.id}
                    onClick={() => void act(m.id, () => rejectMilestone(m.id, role), { status: "Rejected" })}
                  >Reject</Button>
                )}
                {m.status === "Disbursed" && <span className="text-xs text-zf-muted">Money released — no further action.</span>}
                {m.status === "Rejected" && <span className="text-xs text-zf-muted">Rejected — terminal, this tranche will not be paid.</span>}
              </div>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-4 font-semibold">Add a tranche</h3>
      <div className="mt-2 flex flex-wrap items-end gap-2">
        <div className="min-w-56 flex-1">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Milestone, e.g. Machinery delivered" aria-label="Milestone title" />
        </div>
        <div className="w-44">
          <Input type="number" min={1} value={amount || ""} onChange={(e) => setAmount(Number(e.target.value) || 0)} placeholder="Amount (ETB)" aria-label="Tranche amount in ETB" />
        </div>
        <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} aria-label="Due date" className="w-auto" />
        <Button onClick={() => void create()}>Add tranche</Button>
      </div>
      {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
    </section>
  );
}
