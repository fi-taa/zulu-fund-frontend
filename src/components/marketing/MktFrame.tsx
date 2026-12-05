import type { ReactNode } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export function MktHero({
  title,
  lede,
  note,
}: {
  title: string;
  lede: string;
  note?: string;
}) {
  return (
    <section className="relative isolate overflow-hidden">
      <div className="absolute inset-0" aria-hidden="true">
        <div className="absolute inset-0 bg-[#063729] bg-[radial-gradient(circle_at_78%_18%,rgba(16,185,129,0.14)_0%,rgba(10,77,58,0.22)_38%,transparent_70%)]" />
        <div
          className="absolute inset-0 opacity-[0.12]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.35) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
          }}
        />
      </div>
      <div className="relative mx-auto max-w-[1240px] px-4 pb-16 pt-28 sm:px-6 sm:pt-32 lg:px-8 lg:pb-20 lg:pt-36">
        <h1 className="max-w-3xl font-display text-4xl font-medium leading-[1.08] tracking-tight text-white sm:text-5xl lg:text-6xl">
          {title}
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-emerald-100/85 sm:text-xl">{lede}</p>
        {note ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-emerald-100/55">{note}</p> : null}
      </div>
    </section>
  );
}

export function MktCta({
  title = "Open the working product",
  text = "Sign in to applications, appraisals, the loan book and early warning.",
  primaryHref = "/login",
  primaryLabel = "Open Zulu Fund →",
  secondaryHref,
  secondaryLabel,
}: {
  title?: string;
  text?: string;
  primaryHref?: string;
  primaryLabel?: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}) {
  return (
    <section className="px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
      <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-3xl border border-[#0A4D3A]/50 bg-[#063729] px-8 py-12 text-white sm:px-12 sm:py-16">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
          aria-hidden="true"
        />
        <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">{title}</h2>
            <p className="mt-3 text-base leading-relaxed text-emerald-100/85 sm:text-lg">{text}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-12 rounded-lg bg-white px-6 text-[#063729] hover:bg-emerald-50">
              <Link href={primaryHref}>{primaryLabel}</Link>
            </Button>
            {secondaryHref && secondaryLabel ? (
              <Button
                asChild
                variant="secondary"
                className="h-12 rounded-lg border-white/25 bg-transparent px-6 text-white hover:bg-white/10"
              >
                <Link href={secondaryHref}>{secondaryLabel}</Link>
              </Button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export function MktShell({ children }: { children: ReactNode }) {
  return <div className="bg-[#F6FAF8] text-slate-900">{children}</div>;
}
