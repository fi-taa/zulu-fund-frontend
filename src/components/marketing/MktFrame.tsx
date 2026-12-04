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
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_0%,#0f6b61_0%,#062e2a_50%,#041f1c_100%)]" />
        <div
          className="absolute inset-0 opacity-[0.1]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)",
            backgroundSize: "3.5rem 3.5rem",
          }}
        />
      </div>
      <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-28 sm:px-6 sm:pb-14 sm:pt-32">
        <h1 className="max-w-3xl font-display text-[clamp(2rem,4.5vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.02em] text-white">
          {title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-teal-50/90 sm:text-[1.05rem]">{lede}</p>
        {note ? <p className="mt-3 max-w-2xl text-sm leading-relaxed text-teal-100/55">{note}</p> : null}
      </div>
    </section>
  );
}

export function MktCta({
  title = "Open the working product",
  text = "Sign in to applications, appraisals, the loan book and early warning — on fictional seed data.",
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
    <section className="px-4 pb-16 sm:px-6 sm:pb-20">
      <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[1.75rem] bg-zf-action px-6 py-12 text-zf-action-ink sm:px-12 sm:py-14">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.14]"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(255,255,255,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.25) 1px, transparent 1px)",
            backgroundSize: "3.5rem 2.25rem",
          }}
          aria-hidden="true"
        />
        <div className="relative flex flex-col items-start justify-between gap-8 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2 className="font-display text-3xl font-semibold tracking-tight sm:text-[2rem]">{title}</h2>
            <p className="mt-3 text-base leading-relaxed text-teal-50/90">{text}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Button asChild className="h-12 rounded-full bg-[#d8f2e8] px-7 text-zf-action-soft-ink hover:bg-white">
              <Link href={primaryHref}>{primaryLabel}</Link>
            </Button>
            {secondaryHref && secondaryLabel ? (
              <Button
                asChild
                variant="secondary"
                className="h-12 rounded-full border-white/30 bg-transparent text-white hover:bg-white/10"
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
  return <div className="bg-[#f4f7f6]">{children}</div>;
}
