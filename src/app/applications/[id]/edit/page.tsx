"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useStore } from "@/lib/store";
import EmptyState from "@/components/EmptyState";
import { validateApplicationInput, type FieldErrors } from "@/lib/validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { withTab } from "@/lib/use-file-tab";

export default function EditApplicationPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTab = searchParams.get("tab") ?? "overview";
  const { applications, products, loaded, updateApplication } = useStore();
  const app = applications.find((a) => a.id === params.id);
  const [form, setForm] = useState({ monthlyIncome: 0, requestedAmount: 0, downPayment: 0, propertyValue: 0, termYears: 0, annualRatePct: 0 });
  const [productId, setProductId] = useState("");
  const activeProducts = products.filter((p) => p.active);
  const currentProduct = app?.productId ? products.find((p) => p.id === app.productId) : undefined;
  const selectorProducts = currentProduct && !currentProduct.active
    ? [currentProduct, ...activeProducts]
    : activeProducts;
  const productIdKnown = !app?.productId || products.some((p) => p.id === app.productId);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (app) {
      setForm({ monthlyIncome: app.monthlyIncome, requestedAmount: app.requestedAmount, downPayment: app.downPayment, propertyValue: app.propertyValue, termYears: app.termYears, annualRatePct: app.annualRatePct });
      setProductId(app.productId ?? "");
    }
  }, [app]);

  if (!loaded) return <p className="text-zf-muted">Loading…</p>;
  if (!app) return <div className="space-y-4"><EmptyState title="Application not found" body={`No application with ID ${params.id}.`} /><Link href="/applications" className="font-semibold hover:underline">← Back to the queue</Link></div>;
  const backHref = withTab(`/applications/${app.id}`, returnTab);
  if (app.decision) {
    return <div className="space-y-4"><EmptyState title="Already decided" body={`${app.id} was ${app.decision.outcome} on ${app.decision.decidedAt}. Decided applications cannot be edited in this MVP.`} /><Link href={backHref} className="font-semibold hover:underline">← Back to the application</Link></div>;
  }
  const save = async () => {
    setError(null);
    const fieldErrors = validateApplicationInput({
      applicantName: app.applicantName, phone: app.phone, email: app.email,
      ...form, graceYears: app.graceYears ?? 0,
    });
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) { setError("Please fix the highlighted fields below."); return; }
    const r = await updateApplication(app.id, { ...form, productId: productId === "" ? null : productId });
    if (!r.ok) { setError(r.error ?? "Could not save the changes."); return; }
    setSaved(true);
    setTimeout(() => router.push(backHref), 800);
  };
  return (
    <div className="space-y-5">
      <Link href={backHref} className="text-sm font-semibold hover:underline">← Back to {app.applicantName}</Link>
      <header>
        <h1 className="zf-h1">Edit application {app.id}</h1>
        <p className="zf-lede">{app.projectName ?? app.propertyType} · {app.sector ?? ""} · {app.location}. Saved to the Zulu Fund server.</p>
      </header>
      <section className="zf-card">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label>Loan product (optional)</Label>
            <Select value={productId || "none"} onValueChange={(v) => setProductId(v === "none" ? "" : v)}>
              <SelectTrigger aria-label="Loan product"><SelectValue placeholder="No product yet" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">No product yet</SelectItem>
                {selectorProducts.map((p) => <SelectItem key={p.id} value={p.id}>{p.name} ({p.id})</SelectItem>)}
                {!productIdKnown && app.productId && (
                  <SelectItem value={app.productId}>{app.productId}</SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>
          {([
            ["Monthly income (ETB)", "monthlyIncome"],
            ["Requested amount (ETB)", "requestedAmount"],
            ["Equity / down payment (ETB)", "downPayment"],
            ["Total project cost (ETB)", "propertyValue"],
            ["Term (years)", "termYears"],
            ["Annual rate (%)", "annualRatePct"],
          ] as const).map(([label, key]) => (
            <div key={key} className="space-y-1.5">
              <Label htmlFor={key}>{label}</Label>
              <Input id={key} type="number" value={form[key]} onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) || 0 })} aria-invalid={errors[key] ? true : undefined} />
              {errors[key] && <span className="mt-1 block text-sm font-normal text-zf-danger-ink" role="alert">{errors[key]}</span>}
            </div>
          ))}
        </div>
        {error && <p className="mt-2 text-sm text-zf-danger-ink" role="alert">{error}</p>}
        <Button onClick={() => void save()} className="mt-4">Save changes</Button>
        {saved && <span className="ml-3 text-sm text-zf-ok">Saved — returning to the application…</span>}
      </section>
    </div>
  );
}
