"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import Sizer, { type SizerInputs } from "@/components/Sizer";
import { calculateSizer } from "@/lib/api";

export default function SizerPage() {
  const { settings } = useStore();
  const [serverResult, setServerResult] = useState<string | null>(null);
  // Live inputs from the sizer above (amount, rate, term, extra, grace).
  // Defaults match the sizer's initial props, so the check works even
  // before the sizer reports its first values.
  const [sizerInputs, setSizerInputs] = useState<SizerInputs | null>(null);
  const checkServer = async () => {
    const inputs = sizerInputs ?? {
      principal: 1000000 - 250000,
      rate: settings.defaultRatePct,
      years: 15,
      extra: 0,
      graceYears: 0,
      monthlyPaymentAfterGrace: 0,
      gracePayment: 0,
      totalInterest: 0,
    };
    try {
      // The Zulu Fund server takes grace_years directly:
      // it simulates the same grace-aware schedule the local sizer shows,
      // so its monthly payment is the post-grace one and its totals now
      // include the interest paid during the grace months.
      const r = await calculateSizer(inputs.principal, inputs.rate, inputs.years, inputs.extra, inputs.graceYears);
      const local = inputs.monthlyPaymentAfterGrace;
      const diff = Math.abs(r.monthly_payment - local);
      const match = diff <= 1;
      const interestDiff = Math.abs(r.total_interest - inputs.totalInterest);
      const interestMatch = interestDiff <= 0.01;
      setServerResult(
        `Checked ETB ${inputs.principal.toLocaleString()} at ${inputs.rate}% for ${inputs.years} years` +
        (inputs.extra ? ` + ETB ${inputs.extra.toLocaleString()}/month extra` : "") +
        (inputs.graceYears > 0 ? ` with a ${inputs.graceYears}-year grace period` : " (no grace period)") +
        `. The Zulu Fund server says ETB ${r.monthly_payment.toLocaleString()}/month; calculated in your browser: ETB ${Math.round(local).toLocaleString()}/month (after grace) — ${match ? "they match." : `they DO NOT match (off by ETB ${Math.round(diff).toLocaleString()}).`}` +
        ` Server total interest: ETB ${r.total_interest.toLocaleString()} (calculated in your browser: ETB ${Math.round(inputs.totalInterest).toLocaleString()}) — ${interestMatch ? "they match to the cent." : `they DO NOT match (off by ETB ${interestDiff.toLocaleString()}).`}`,
      );
    } catch {
      setServerResult("The Zulu Fund server is not reachable right now — the sizer above still works in your browser. Start the server and try again to check the server figures.");
    }
  };
  return (
    <div className="space-y-5">
      <header>
        <h1 className="zf-h1">Loan sizer</h1>
        <p className="zf-lede">Standalone calculator for DBE loan terms — project / investment loans, working capital and SME loans. Rates set by DBE policy and confirmed with DBE at immersion (the MVP uses illustrative rates only); terms to 20 years, with a grace period while the project is built. MVP figures only, not an offer.</p>
      </header>
      <Sizer initialAmount={1000000} initialDownPayment={250000} initialRate={settings.defaultRatePct} initialTerm={15} propertyValue={1250000} monthlyIncome={85000} onInputsChange={setSizerInputs} />
      <section className="zf-card">
        <h2 className="text-lg font-semibold">Check against the Zulu Fund server</h2>
        <p className="text-sm text-slate-500">The same calculation also runs on the Zulu Fund server, using the inputs above — including the grace period and any extra payment. Send the inputs to the server and compare its answer with the one calculated in your browser above.</p>
        <button onClick={() => void checkServer()} className="mt-3 zf-btn-primary">Calculate on the server</button>
        {serverResult && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{serverResult}</p>}
      </section>
    </div>
  );
}
