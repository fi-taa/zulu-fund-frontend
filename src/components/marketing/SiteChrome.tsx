"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";

/*
 * Public site header and footer, shared by Home, About, Features, How it works,
 * Contact, Pilot and Help. Palette: forest #063729, teal #0A4D3A, mint #D1FAE5.
 */

export const SITE_LINKS = [
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How It Works" },
  { href: "/contact", label: "Contact" },
];

const ZULU_TECH_URL = "https://www.zulu-tech.com";

function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Brand({ light }: { light: boolean }) {
  return (
    <Link href="/" className="flex shrink-0 items-center gap-2.5" aria-label="Zulu Fund home">
      <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white p-1 shadow-sm ring-1 ring-black/5">
        <img src="/brand/zulu-mark.svg" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
      </span>
      <span className={cn("text-[17px] font-semibold tracking-tight transition-colors", light ? "text-white" : "text-slate-900")}>
        Zulu Fund
      </span>
    </Link>
  );
}

/**
 * Sticky header. Over a dark hero it starts transparent with white text, and
 * turns into a white bar with a hairline once the page scrolls.
 */
export function SiteHeader({
  pathname,
  darkHero,
  signedIn,
  appHref,
}: {
  pathname: string;
  darkHero: boolean;
  signedIn: boolean;
  appHref: string;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close the menu on route change and on Escape.
  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const light = darkHero && !scrolled && !open; // white text over the dark hero

  return (
    <header
      className={cn(
        "inset-x-0 top-0 z-40 border-b transition-[background-color,border-color,box-shadow] duration-300",
        darkHero ? "fixed" : "sticky",
        light
          ? "border-transparent bg-transparent"
          : "border-slate-200/80 bg-white/90 shadow-[0_1px_12px_-6px_rgba(6,55,41,0.18)] backdrop-blur-md",
      )}
    >
      <div className="mx-auto flex h-16 max-w-[1240px] items-center gap-4 px-5 sm:px-6 lg:px-8">
        <Brand light={light} />

        <nav aria-label="Main" className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex">
          {SITE_LINKS.map((l) => {
            const active = isActive(pathname, l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  light
                    ? active
                      ? "bg-white/15 text-white"
                      : "text-white/85 hover:bg-white/10 hover:text-white"
                    : active
                      ? "bg-[#D1FAE5]/70 text-[#063729]"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                )}
              >
                {l.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <Link
            href={signedIn ? appHref : "/login"}
            className={cn(
              "hidden rounded-lg px-3 py-2 text-sm font-medium transition-colors sm:inline-flex",
              light ? "text-white/85 hover:text-white" : "text-slate-600 hover:text-slate-900",
            )}
          >
            {signedIn ? "Dashboard" : "Sign In"}
          </Link>
          <Link
            href={signedIn ? appHref : "/login"}
            className={cn(
              "hidden h-9 items-center rounded-lg px-4 text-sm font-semibold shadow-sm transition-colors sm:inline-flex",
              light ? "bg-white text-[#063729] hover:bg-[#D1FAE5]" : "bg-[#063729] text-white hover:bg-[#0A4D3A]",
            )}
          >
            Explore Platform
          </Link>
          <button
            type="button"
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-lg border transition-colors lg:hidden",
              light ? "border-white/30 text-white hover:bg-white/10" : "border-slate-200 text-slate-800 hover:bg-slate-50",
            )}
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6 6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <div id="site-menu" className="border-t border-slate-200 bg-white lg:hidden">
          <nav aria-label="Main (mobile)" className="mx-auto flex max-w-[1240px] flex-col px-5 py-3 sm:px-6">
            {SITE_LINKS.map((l) => {
              const active = isActive(pathname, l.href);
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex items-center justify-between rounded-xl px-3 py-3.5 text-base font-medium",
                    active ? "bg-[#F6FAF8] text-[#063729]" : "text-slate-800 hover:bg-slate-50",
                  )}
                >
                  {l.label}
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M9 6l6 6-6 6" />
                  </svg>
                </Link>
              );
            })}
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-slate-100 pt-4">
              <Link
                href={signedIn ? appHref : "/login"}
                onClick={() => setOpen(false)}
                className="flex h-12 items-center justify-center rounded-xl border border-slate-200 text-sm font-semibold text-slate-800"
              >
                {signedIn ? "Dashboard" : "Sign In"}
              </Link>
              <Link
                href={signedIn ? appHref : "/login"}
                onClick={() => setOpen(false)}
                className="flex h-12 items-center justify-center rounded-xl bg-[#063729] text-sm font-semibold text-white"
              >
                Explore Platform
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export function SiteFooter() {
  const col = "text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400";
  const link = "inline-block py-1.5 text-sm text-slate-600 transition-colors hover:text-[#063729]";
  return (
    <footer className="border-t border-[#E2EBE7] bg-[#F6FAF8]">
      <div className="mx-auto grid max-w-[1240px] grid-cols-2 gap-x-6 gap-y-10 px-5 py-14 sm:px-6 md:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))] lg:px-8">
        <div className="col-span-2 md:col-span-1">
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Zulu Fund home">
            <span className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-white p-1 shadow-sm ring-1 ring-black/5">
              <img src="/brand/zulu-mark.svg" alt="" width={28} height={28} className="h-7 w-7 object-contain" />
            </span>
            <span className="text-[17px] font-semibold tracking-tight text-slate-900">Zulu Fund</span>
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-600">
            Digital lending management software for banks, development finance institutions and credit teams.
            Applications, appraisals, decisions, disbursements and risk monitoring in one platform.
          </p>
        </div>
        <nav aria-label="Product">
          <p className={col}>Product</p>
          <ul className="mt-3">
            <li><Link href="/" className={link}>Home</Link></li>
            {SITE_LINKS.filter((l) => l.href !== "/contact").map((l) => (
              <li key={l.href}><Link href={l.href} className={link}>{l.label}</Link></li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account">
          <p className={col}>Account</p>
          <ul className="mt-3">
            <li><Link href="/login" className={link}>Sign in</Link></li>
            <li><Link href="/signup" className={link}>Create account</Link></li>
            <li><Link href="/help" className={link}>Help</Link></li>
          </ul>
        </nav>
        <div>
          <p className={col}>Contact</p>
          <ul className="mt-3">
            <li><Link href="/contact" className={link}>Contact our team</Link></li>
            <li><span className="inline-block py-1.5 text-sm text-slate-600">Addis Ababa, Ethiopia</span></li>
            <li>
              <a href={ZULU_TECH_URL} target="_blank" rel="noopener noreferrer" className={link}>
                zulu-tech.com<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#E2EBE7]">
        <div className="mx-auto flex max-w-[1240px] flex-col gap-3 px-5 py-6 text-xs leading-relaxed text-slate-500 sm:px-6 md:flex-row md:items-start md:justify-between md:gap-10 lg:px-8">
          <p className="shrink-0">
            © {new Date().getFullYear()} Zulu Fund ·{" "}
            <a href={ZULU_TECH_URL} target="_blank" rel="noopener noreferrer" className="font-semibold text-[#0A4D3A] hover:underline">
              Powered by Zulu Tech PLC
            </a>
          </p>
          <p className="max-w-2xl md:text-right">
            Zulu Fund is lending management software. It is not a bank or a lender and does not provide loans. This is an
            MVP: all people, projects and amounts shown on this site and in the product are fictional demonstration data.
          </p>
        </div>
      </div>
    </footer>
  );
}
