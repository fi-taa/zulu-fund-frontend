"use client";

import { useState } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import SizingWorkspace from "@/components/SizingWorkspace";
import { type SizerInputs } from "@/components/Sizer";
import { calculateSizer } from "@/lib/api";
import { Button } from "@/components/ui/button";

export default function SizerPage() {
  const { settings } = useStore();
  const [serverResult, setServerResult] = useState<string | null>(null);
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
      const r = await calculateSizer(inputs.principal, inputs.rate, inputs.years, inputs.extra, inputs.graceYears);
      const local = inputs.monthlyPaymentAfterGrace;
      const diff = Math.abs(r.monthly_payment - local);
      const match = diff <= 1;
      const interestDiff = Math.abs(r.total_interest - inputs.totalInterest);
      const interestMatch = interestDiff <= 0.01;
      setServerResult(
        `Checked ETB ${inputs.principal.toLocaleString()} at ${inputs.rate}% for ${inputs.years} years` +
          (inputs.extra ? ` + ETB ${inputs.extra.toLocaleString()}/month extra` : "") +
          (inputs.graceYears > 0 ? ` with a ${inputs.graceYears}-year grace period` : " (no grace)") +
          `. Server: ETB ${r.monthly_payment.toLocaleString()}/mo · browser: ETB ${Math.round(local).toLocaleString()}/mo — ${match ? "match." : `off by ETB ${Math.round(diff).toLocaleString()}.`}` +
          ` Interest: server ETB ${r.total_interest.toLocaleString()} · browser ETB ${Math.round(inputs.totalInterest).toLocaleString()} — ${interestMatch ? "match." : `off by ETB ${interestDiff.toLocaleString()}.`}`,
      );
    } catch {
      setServerResult("Server unreachable — the sizer above still works in your browser.");
    }
  };

  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Loan sizer</h1>
          <p className="zf-lede">
            Sandbox — pick a product option and refine terms. Nothing is saved until you use it on an application.
          </p>
        </div>
        <Button asChild size="sm" variant="secondary">
          <Link href="/applications/new">New application</Link>
        </Button>
      </header>

      <SizingWorkspace
        sandbox
        amount={1000000}
        down={250000}
        propertyValue={1250000}
        monthlyIncome={85000}
        rate={settings.defaultRatePct}
        termYears={15}
        graceYears={0}
        onInputsChange={setSizerInputs}
      />

      <section className="rounded-zf-lg border border-zf-border bg-zf-surface p-4 shadow-zf">
        <h2 className="text-[13px] font-semibold text-zf-ink">Check against the server</h2>
        <p className="mt-1 text-[12px] text-zf-muted">
          Sends the refined inputs above — including grace and extra payment — and compares answers.
        </p>
        <Button size="sm" onClick={() => void checkServer()} className="mt-3">
          Calculate on the server
        </Button>
        {serverResult && (
          <p className="mt-3 rounded-zf bg-zf-raised px-3 py-2 text-[12px] text-zf-ink" role="status">
            {serverResult}
          </p>
        )}
      </section>
    </div>
  );
}
