"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { SegmentedControl } from "@/components/ui/segmented-control";
import { useStore } from "@/lib/store";
import StatusBadge from "@/components/StatusBadge";
import EmptyState from "@/components/EmptyState";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import StageBoard from "@/components/StageBoard";
import { validateApplicationInput, type FieldErrors } from "@/lib/validation";
import type { Application, ApplicationStatus } from "@/lib/types";

type Sort = "oldest" | "most-complete" | "largest";
type View = "board" | "table";

const STAGES: ApplicationStatus[] = ["New", "Missing docs", "Ready to decide", "Decided"];
const TABLE_CAP = 200;

function daysWaiting(iso: string): number {
  const start = Date.parse(iso);
  if (Number.isNaN(start)) return 0;
  return Math.max(0, Math.floor((Date.now() - start) / 86_400_000));
}

function completeness(a: Application): number {
  return a.documents.filter((d) => d.complete).length / Math.max(1, a.documents.length);
}

function sortApps(list: Application[], sort: Sort): Application[] {
  if (sort === "oldest") return [...list].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (sort === "most-complete") return [...list].sort((a, b) => completeness(b) - completeness(a));
  return [...list].sort((a, b) => b.requestedAmount - a.requestedAmount);
}

export default function ApplicationsPage() {
  const router = useRouter();
  const { applications, loaded, formatMoney, addApplication } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"All" | ApplicationStatus>("All");
  const [sort, setSort] = useState<Sort>("oldest");
  const [view, setView] = useState<View>("board");
  const [showForm, setShowForm] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [form, setForm] = useState({
    applicantName: "", phone: "", email: "", monthlyIncome: 60000,
    requestedAmount: 800000, downPayment: 150000, propertyValue: 1000000,
    propertyType: "Agro-processing — flour mill", location: "Addis Ababa", termYears: 12, annualRatePct: 12,
  });

  const searched = useMemo(() => {
    const q = query.trim().toLowerCase();
    return applications.filter((a) => {
      if (!q) return true;
      return (
        a.applicantName.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q)
      );
    });
  }, [applications, query]);

  const filtered = useMemo(() => {
    const list = status === "All" ? searched : searched.filter((a) => a.status === status);
    return sortApps(list, sort);
  }, [searched, status, sort]);

  const stageColumns = useMemo(
    () =>
      STAGES.map((stage) => {
        const items = sortApps(
          searched.filter((a) => a.status === stage),
          sort,
        );
        const total = items.reduce((s, a) => s + a.requestedAmount, 0);
        return {
          id: stage,
          label: stage,
          items,
          totalLabel: formatMoney(total),
        };
      }),
    [searched, sort, formatMoney],
  );

  const submit = async () => {
    setFormError(null);
    const errors = validateApplicationInput({ ...form, graceYears: 0 });
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) { setFormError("Please fix the highlighted fields below."); return; }
    const r = await addApplication(form);
    if (!r.ok) { setFormError(r.error ?? "Could not create the application."); return; }
    setShowForm(false);
    if (r.application) router.push(`/applications/${r.application.id}?tab=docs`);
  };

  if (!loaded) return <LoadingSkeleton rows={6} label="Loading applications" />;

  const waiting = applications.filter((a) => a.status !== "Decided").length;

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Officer queue</h1>
          <p className="zf-lede">{waiting} waiting · {applications.length} total</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <SegmentedControl
            ariaLabel="Queue layout"
            size="sm"
            value={view}
            onChange={setView}
            options={[
              { value: "board", label: "Board" },
              { value: "table", label: "Table" },
            ]}
          />
          <Button onClick={() => setShowForm((v) => !v)} size="sm">
            {showForm ? "Close form" : "New application"}
          </Button>
        </div>
      </header>

      {showForm && (
        <section className="zf-card">
          <h2 className="font-semibold">New application</h2>
          <p className="text-sm text-zf-muted">Next, attach each required document for officer review.</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {([
              ["Applicant name", "applicantName", "text"],
              ["Phone", "phone", "text"],
              ["Email", "email", "text"],
              ["Location", "location", "text"],
              ["Property type", "propertyType", "text"],
              ["Monthly income (ETB)", "monthlyIncome", "number"],
              ["Requested amount (ETB)", "requestedAmount", "number"],
              ["Down payment (ETB)", "downPayment", "number"],
              ["Property value (ETB)", "propertyValue", "number"],
              ["Term (years)", "termYears", "number"],
              ["Annual rate (%)", "annualRatePct", "number"],
            ] as const).map(([label, key, type]) => (
              <label key={key} className="zf-label space-y-1.5">
                {label}
                <Input
                  type={type}
                  value={form[key] as string | number}
                  onChange={(e) => setForm({ ...form, [key]: type === "number" ? Number(e.target.value) || 0 : e.target.value })}
                  aria-invalid={fieldErrors[key] ? true : undefined}
                />
                {fieldErrors[key] && <span className="mt-1 block text-sm font-normal text-zf-danger-ink" role="alert">{fieldErrors[key]}</span>}
              </label>
            ))}
          </div>
          {formError && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{formError}</p>}
          <p className="mt-2 text-xs text-zf-muted">For the full project form — sector, grace period, collateral, milestones — use <Link href="/applications/new" className="font-semibold underline">New project application</Link>.</p>
          <Button onClick={() => void submit()} className="mt-4">Create application</Button>
        </section>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <Input
          value={query} onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name, ID or place…" aria-label="Search applications"
          className="min-w-56 flex-1"
        />
        <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SelectTrigger className="w-[200px]" aria-label="Sort applications">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="oldest">Oldest first</SelectItem>
            <SelectItem value="most-complete">Most complete</SelectItem>
            <SelectItem value="largest">Largest amount</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {view === "table" ? (
        <>
          <SegmentedControl
            ariaLabel="Filter by stage"
            size="sm"
            value={status}
            onChange={setStatus}
            options={[
              { value: "All", label: `All (${searched.length})` },
              ...STAGES.map((s) => ({
                value: s,
                label: `${s} (${searched.filter((a) => a.status === s).length})`,
              })),
            ]}
          />
          {filtered.length === 0 ? (
            <EmptyState title="No applications match" body="Try a different search, or clear the stage filter." />
          ) : (
            <>
              {filtered.length > TABLE_CAP ? (
                <p className="text-[12px] text-zf-muted">
                  Showing {TABLE_CAP} of {filtered.length} — refine search to narrow.
                </p>
              ) : null}
              <div className="zf-table-wrap">
                <table className="zf-table min-w-[720px]">
                  <thead>
                    <tr>
                      <th>Applicant</th><th className="text-right">Amount</th>
                      <th>Property</th><th>Docs</th>
                      <th>Applied</th><th>Stage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.slice(0, TABLE_CAP).map((a) => {
                      const done = a.documents.filter((d) => d.complete).length;
                      return (
                        <tr key={a.id}>
                          <td>
                            <Link href={`/applications/${a.id}`} className="font-semibold hover:underline">{a.applicantName}</Link>
                            <span className="block text-xs text-zf-muted">{a.id} · {a.location}</span>
                          </td>
                          <td className="zf-num text-right">{formatMoney(a.requestedAmount)}</td>
                          <td>{a.propertyType}</td>
                          <td>{done}/{a.documents.length}</td>
                          <td>{a.createdAt}</td>
                          <td><StatusBadge status={a.status} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </>
      ) : searched.length === 0 ? (
        <EmptyState title="No applications match" body="Try a different search." />
      ) : (
        <StageBoard
          columns={stageColumns}
          getKey={(a) => a.id}
          renderCard={(a) => {
            const done = a.documents.filter((d) => d.complete).length;
            const next = a.notes[a.notes.length - 1]?.nextAction;
            return (
              <Link
                href={`/applications/${a.id}`}
                className="block rounded-zf border border-zf-border bg-zf-surface p-3 shadow-zf transition duration-150 hover:border-zf-action/40 hover:bg-zf-action-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zf-action"
              >
                <div className="flex flex-wrap items-start justify-between gap-x-2 gap-y-1">
                  <span className="min-w-0 truncate text-[13px] font-semibold text-zf-ink">{a.applicantName}</span>
                  <StatusBadge status={a.status} />
                </div>
                <span className="mt-0.5 block truncate text-[11px] text-zf-muted">{a.id} · {a.location}</span>
                <p className="zf-num mt-2 text-[13px] font-semibold text-zf-ink">{formatMoney(a.requestedAmount)}</p>
                <p className="mt-1 text-[11px] text-zf-muted">
                  Docs {done}/{a.documents.length} · {daysWaiting(a.createdAt)}d in stage
                </p>
                {next ? (
                  <p className="mt-1.5 line-clamp-2 text-[11px] text-zf-action-soft-ink">{next}</p>
                ) : null}
              </Link>
            );
          }}
        />
      )}
    </div>
  );
}
