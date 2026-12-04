"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { validateApplicationInput, type FieldErrors } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SECTORS = ["Commercial agriculture", "Agro-processing", "Manufacturing", "Mining", "Manufacturing (SME)", "Tourism"];

export default function NewApplicationPage() {
  const { addApplication, products } = useStore();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const activeProducts = products.filter((p) => p.active);
  const [form, setForm] = useState({
    applicantName: "", phone: "", email: "", monthlyIncome: 60000,
    requestedAmount: 800000, downPayment: 200000, propertyValue: 1000000,
    propertyType: "Agro-processing — flour mill", location: "Addis Ababa",
    termYears: 12, annualRatePct: 11, sector: SECTORS[1], projectName: "",
    graceYears: 1, collateral: "", milestones: "", productId: "",
  });
  const submit = async () => {
    setError(null);
    const fieldErrors = validateApplicationInput(form);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) {
      setError("Please fix the highlighted fields below.");
      return;
    }
    setSaving(true);
    const r = await addApplication({
      applicantName: form.applicantName, phone: form.phone, email: form.email,
      monthlyIncome: form.monthlyIncome, requestedAmount: form.requestedAmount,
      downPayment: form.downPayment, propertyValue: form.propertyValue,
      propertyType: form.propertyType, location: form.location,
      termYears: form.termYears, annualRatePct: form.annualRatePct,
      sector: form.sector, projectName: form.projectName || undefined,
      graceYears: form.graceYears, collateral: form.collateral || undefined,
      milestones: form.milestones.split(",").map((m) => m.trim()).filter(Boolean),
      productId: form.productId || undefined,
    });
    setSaving(false);
    if (!r.ok || !r.application) { setError(r.error ?? "Could not create the application."); return; }
    router.push(`/applications/${r.application.id}`);
  };
  const fieldError = (key: string) =>
    errors[key] ? <p className="mt-1 text-sm text-zf-danger-ink" role="alert">{errors[key]}</p> : null;
  return (
    <div className="space-y-5">
      <Link href="/applications" className="text-sm font-semibold hover:underline">← Back to the officer queue</Link>
      <header>
        <h1 className="zf-h1">New project application</h1>
        <p className="zf-lede">A DBE-style project application: promoter, project, sector, equity, grace period and collateral. Documents start incomplete — the officer chases them from the checklist.</p>
      </header>
      <section className="zf-card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="applicantName">Promoter / applicant name</Label>
            <Input id="applicantName" value={form.applicantName} onChange={(e) => setForm({ ...form, applicantName: e.target.value })} aria-invalid={errors.applicantName ? true : undefined} />
            {fieldError("applicantName")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="projectName">Project name</Label>
            <Input id="projectName" value={form.projectName} onChange={(e) => setForm({ ...form, projectName: e.target.value })} placeholder="e.g. Abebe Flour Mill" />
          </div>
          <div className="space-y-1.5">
            <Label>Sector</Label>
            <Select value={form.sector} onValueChange={(v) => setForm({ ...form, sector: v })}>
              <SelectTrigger aria-label="Sector"><SelectValue /></SelectTrigger>
              <SelectContent>
                {SECTORS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label>Loan product (optional)</Label>
            <Select value={form.productId || "none"} onValueChange={(v) => setForm({ ...form, productId: v === "none" ? "" : v })}>
              <SelectTrigger aria-label="Loan product"><SelectValue placeholder="No product yet" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No product yet</SelectItem>
                {activeProducts.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} ({p.id})</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="propertyType">Project type</Label>
            <Input id="propertyType" value={form.propertyType} onChange={(e) => setForm({ ...form, propertyType: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input id="location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="collateral">Collateral</Label>
            <Input id="collateral" value={form.collateral} onChange={(e) => setForm({ ...form, collateral: e.target.value })} placeholder="e.g. Machinery + site lease" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} aria-invalid={errors.phone ? true : undefined} />
            {fieldError("phone")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} aria-invalid={errors.email ? true : undefined} />
            {fieldError("email")}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="milestones">Milestones (comma separated)</Label>
            <Input id="milestones" value={form.milestones} onChange={(e) => setForm({ ...form, milestones: e.target.value })} placeholder="Site prepared, Machinery installed" />
          </div>
          {([
            ["Monthly income (ETB)", "monthlyIncome"],
            ["Requested amount (ETB)", "requestedAmount"],
            ["Equity / down payment (ETB)", "downPayment"],
            ["Total project cost (ETB)", "propertyValue"],
            ["Term (years)", "termYears"],
            ["Annual rate (%)", "annualRatePct"],
            ["Grace period (years)", "graceYears"],
          ] as const).map(([label, key]) => (
            <div key={key} className="space-y-1.5">
              <Label htmlFor={key}>{label}</Label>
              <Input id={key} type="number" value={form[key] as number} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) || 0 })} aria-invalid={errors[key] ? true : undefined} />
              {fieldError(key)}
            </div>
          ))}
        </div>
        {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
        <Button disabled={saving} onClick={() => void submit()} className="mt-4">{saving ? "Creating…" : "Create application"}</Button>
      </section>
    </div>
  );
}
