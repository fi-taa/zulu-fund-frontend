"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import CurrencyToggle from "./CurrencyToggle";
import ThemeToggle from "./ThemeToggle";
import AppOnboarding from "./onboarding/AppOnboarding";
import { useOnboardingOptional } from "./onboarding/OnboardingContext";
import ApiStatusBanner from "./ApiStatusBanner";
import JumpToFile from "./JumpToFile";
import AuthGate from "./AuthGate";
import SessionBar from "./SessionBar";
import { SiteFooter, SiteHeader } from "./marketing/SiteChrome";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { useStore } from "@/lib/store";
import { isAuthRoute } from "@/lib/auth";
import { filterNavByRole, ROLE_HOME } from "@/lib/roles";
import type { Role } from "@/lib/types";

const PUBLIC_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/features", label: "Features" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/contact", label: "Contact" },
];

type NavItem = { href: string; label: string; icon: string; hint?: string; tour?: string };
type NavGroup = { title: string; items: NavItem[] };

/** App navigation, grouped by job — not one flat list. The old header
 *  crammed 22 links into two rows; an officer scanning for "Loan Book"
 *  had to read every link. Groups match how the work actually flows:
 *  take an application in, decide it, then watch the loan. */
const APP_GROUPS: NavGroup[] = [
  {
    title: "Overview",
    items: [{ href: "/dashboard", label: "Dashboard", icon: "grid", tour: "dashboard" }],
  },
  {
    title: "Files",
    items: [
      { href: "/applications", label: "Applications", icon: "file", hint: "Continuous file desk", tour: "applications" },
      { href: "/loan-book", label: "Loan book", icon: "book", hint: "Booked facilities queue", tour: "loan-book" },
      { href: "/early-warning", label: "Early warning", icon: "alert", tour: "early-warning" },
    ],
  },
  {
    title: "Queues",
    items: [
      { href: "/documents", label: "Doc queue", icon: "doc", hint: "Opens the file Docs tab" },
      { href: "/appraisals", label: "Appraisal queue", icon: "home", hint: "Opens the file Appraisal tab", tour: "appraisals" },
      { href: "/appraisals/comparables", label: "Comparables", icon: "compare" },
      { href: "/payments", label: "Payments", icon: "card", tour: "payments" },
      { href: "/alerts", label: "Alerts", icon: "bell" },
    ],
  },
  {
    title: "Tools",
    items: [{ href: "/sizer", label: "Sizer sandbox", icon: "calc", hint: "Not saved to a file" }],
  },
  {
    title: "People & products",
    items: [
      { href: "/borrowers", label: "Borrowers", icon: "users" },
      { href: "/products", label: "Loan products", icon: "box" },
    ],
  },
  {
    title: "Insight",
    items: [
      { href: "/reports", label: "Reports", icon: "chart" },
      { href: "/notifications", label: "Notifications", icon: "bell" },
      { href: "/activity", label: "Activity log", icon: "activity" },
    ],
  },
  {
    title: "Workspaces",
    items: [
      { href: "/admin", label: "Admin", icon: "shield" },
      { href: "/officer", label: "Officer", icon: "briefcase" },
      { href: "/borrower", label: "Borrower", icon: "user" },
      { href: "/appraiser", label: "Appraiser", icon: "search" },
    ],
  },
  {
    title: "System",
    items: [
      { href: "/settings", label: "Settings", icon: "gear" },
      { href: "/users", label: "Users & roles", icon: "users" },
      { href: "/help", label: "Help", icon: "help" },
    ],
  },
];

const ALL_LABELS: Record<string, string> = {};
for (const l of PUBLIC_LINKS) ALL_LABELS[l.href] = l.label;
for (const g of APP_GROUPS) for (const i of g.items) ALL_LABELS[i.href] = i.label;

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

const APP_HREFS = APP_GROUPS.flatMap((g) => g.items.map((i) => i.href));

/** Sidebar: only the most specific matching item is active (/appraisals/comparables ≠ /appraisals). */
function isSidebarActive(pathname: string, href: string) {
  if (!isActive(pathname, href)) return false;
  return !APP_HREFS.some((h) => h !== href && h.startsWith(`${href}/`) && isActive(pathname, h));
}

function Icon({ kind, className = "h-4 w-4" }: { kind: string; className?: string }) {
  const p = {
    stroke: "currentColor",
    strokeWidth: 1.8,
    fill: "none",
    strokeLinecap: "round",
    strokeLinejoin: "round",
  } as const;
  const body = (() => {
    switch (kind) {
      case "grid":
        return (<><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>);
      case "file":
        return (<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 12h6M9 16h6" /></>);
      case "doc":
        return (<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 12l2 2 4-4" /></>);
      case "calc":
        return (<><rect x="5" y="3" width="14" height="18" rx="2" /><path d="M8.5 7.5h7" /><circle cx="9" cy="12" r="0.6" fill="currentColor" /><circle cx="12" cy="12" r="0.6" fill="currentColor" /><circle cx="15" cy="12" r="0.6" fill="currentColor" /><circle cx="9" cy="16" r="0.6" fill="currentColor" /><circle cx="12" cy="16" r="0.6" fill="currentColor" /><circle cx="15" cy="16" r="0.6" fill="currentColor" /></>);
      case "home":
        return (<><path d="M3.5 11.5 12 4l8.5 7.5" /><path d="M5.5 10.5V20h13v-9.5" /><path d="M10 20v-5.5h4V20" /></>);
      case "compare":
        return (<><rect x="3" y="5" width="9" height="12" rx="1.5" /><rect x="12" y="7" width="9" height="12" rx="1.5" /><path d="M7 9.5h1M7 12.5h1M16 11.5h1M16 14.5h1" /></>);
      case "book":
        return (<><path d="M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17.5H6.5A2.5 2.5 0 0 0 4 22z" /><path d="M4 19.5V4.5" /><path d="M20 19.5H6.5" /></>);
      case "card":
        return (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 9.5h18" /><path d="M6.5 15h4" /></>);
      case "alert":
        return (<><path d="M12 3.5 22 20H2z" /><path d="M12 9.5V14" /><circle cx="12" cy="17" r="0.6" fill="currentColor" /></>);
      case "bell":
        return (<><path d="M6 16v-4.5a6 6 0 1 1 12 0V16l-1.8 2.2H7.8z" /><path d="M10 21a2.2 2.2 0 0 0 4 0" /></>);
      case "users":
        return (<><circle cx="9" cy="8.5" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><circle cx="17" cy="9.5" r="2.5" /><path d="M16.5 15.5a5.5 5.5 0 0 1 5 4.5" /></>);
      case "box":
        return (<><path d="M3.5 8 12 3.5 20.5 8v8L12 20.5 3.5 16z" /><path d="M3.5 8 12 12.5 20.5 8" /><path d="M12 12.5v8" /></>);
      case "chart":
        return (<><path d="M4 4v16h16" /><rect x="7.5" y="11" width="3" height="6" rx="0.8" fill="currentColor" stroke="none" /><rect x="12" y="7.5" width="3" height="9.5" rx="0.8" fill="currentColor" stroke="none" /><rect x="16.5" y="10" width="3" height="7" rx="0.8" fill="currentColor" stroke="none" /></>);
      case "activity":
        return (<><path d="M3 12h4l3-7 4 14 3-7h4" /></>);
      case "shield":
        return (<><path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z" /><path d="M9 12l2 2 4-4.5" /></>);
      case "briefcase":
        return (<><rect x="3" y="7.5" width="18" height="12.5" rx="2" /><path d="M9 7.5V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1.5" /><path d="M3 12.5h18" /></>);
      case "user":
        return (<><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0" /></>);
      case "search":
        return (<><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></>);
      case "gear":
        return (<><circle cx="12" cy="12" r="3.2" /><circle cx="12" cy="12" r="7.5" strokeDasharray="2.5 2.2" /></>);
      case "help":
        return (<><circle cx="12" cy="12" r="8.5" /><path d="M9.5 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.1 1-1.1 1.8" /><circle cx="12" cy="17" r="0.6" fill="currentColor" /></>);
      default:
        return <circle cx="12" cy="12" r="6" />;
    }
  })();
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" {...p}>{body}</svg>
  );
}

function Logo({ onHero = false }: { onHero?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2.5" aria-label="Zulu Fund home">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-zf bg-white p-1">
        <img src="/brand/zulu-mark.svg" alt="" className="h-7 w-7 object-contain" />
      </span>
      <span className={cn("text-[17px] font-semibold tracking-tight", onHero ? "text-white" : "text-zf-ink")}>
        Zulu Fund
      </span>
    </Link>
  );
}

function SidebarContent({
  pathname,
  unread,
  role,
  onNavigate,
}: {
  pathname: string;
  unread: number;
  role: Role;
  onNavigate: () => void;
}) {
  const groups = APP_GROUPS.map((group) => ({
    ...group,
    items: filterNavByRole(role, group.items),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-zf-border px-4 pb-4 pt-4">
        <Logo />
      </div>
      <nav aria-label="Zulu Fund app" className="flex-1 overflow-y-auto px-3 py-3">
        {groups.map((group) => (
          <div key={group.title} className="mb-4">
            <p className="px-2 pb-1 text-[10px] font-semibold uppercase tracking-[0.1em] text-zf-faint">{group.title}</p>
            <ul className="space-y-0.5">
              {group.items.map((item) => {
                const active = isSidebarActive(pathname, item.href);
                const badge = item.href === "/notifications" && unread > 0 ? unread : null;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      title={item.hint ?? item.label}
                      data-tour={item.tour}
                      className={cn(
                        "group flex items-center gap-2.5 rounded-zf px-2.5 py-1.5 text-sm font-medium transition duration-150",
                        active
                          ? "bg-zf-action text-zf-action-ink shadow-zf"
                          : "text-zf-ink hover:bg-zf-action-soft hover:text-zf-action-soft-ink",
                      )}
                    >
                      <Icon kind={item.icon} className={`h-4 w-4 shrink-0 ${active ? "text-zf-action-ink/80" : "text-zf-faint group-hover:text-zf-action"}`} />
                      <span className="flex-1 truncate">{item.label}</span>
                      {badge !== null && (
                        <span className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none ${active ? "bg-zf-surface text-zf-action" : "bg-zf-action text-zf-action-ink"}`}>
                          {badge > 9 ? "9+" : badge}
                        </span>
                      )}
                      {active && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-zf-action-ink/70" aria-hidden="true" />}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
}

function breadcrumbs(pathname: string) {
  const parts = pathname.split("/").filter(Boolean);
  const crumbs: { href: string; label: string }[] = [{ href: "/dashboard", label: "App" }];
  let acc = "";
  for (const part of parts) {
    acc += `/${part}`;
    const label = ALL_LABELS[acc] ?? part.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
    crumbs.push({ href: acc, label });
  }
  return crumbs;
}

export default function Nav({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { notifications, user } = useStore();
  const onboarding = useOnboardingOptional();
  const unread = notifications.filter((n) => !n.read).length;
  if (isAuthRoute(pathname)) {
    return <div className="mkt-light min-h-dvh bg-[#f4f7f6]">{children}</div>;
  }
  const isPublic =
    PUBLIC_LINKS.some((l) => l.href === pathname) ||
    pathname === "/" ||
    pathname === "/help" ||
    pathname === "/pilot";

  if (isPublic) {
    const onHero = pathname === "/";
    const mktWash =
      onHero ||
      pathname === "/about" ||
      pathname === "/features" ||
      pathname === "/how-it-works" ||
      pathname === "/contact" ||
      pathname === "/pilot";
    // Light-hero marketing pages keep the light scheme but get the solid sticky header.
    const darkHero = mktWash && pathname !== "/features";
    return (
      <div className={mktWash ? "mkt-light" : undefined}>
      <SiteHeader
        pathname={pathname}
        darkHero={darkHero}
        signedIn={Boolean(user)}
        appHref={user ? ROLE_HOME[user.role] : "/login"}
      />
      <main className={mktWash ? "w-full flex-1" : "mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6"}>
        <AuthGate>{children}</AuthGate>
      </main>
      <SiteFooter />
      </div>
    );
  }

  const crumbs = breadcrumbs(pathname);
  const role: Role = user?.role ?? "Officer";
  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-[15.5rem] shrink-0 border-r border-zf-border bg-zf-surface lg:block">
        <SidebarContent pathname={pathname} unread={unread} role={role} onNavigate={() => {}} />
      </aside>
      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" className="absolute inset-0 bg-zf-ink/40" onClick={() => setMobileOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-72 max-w-[85vw] overflow-y-auto bg-zf-surface shadow-zf-md">
            <SidebarContent pathname={pathname} unread={unread} role={role} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-zf-border bg-zf-surface/95 px-4 py-2.5 backdrop-blur">
          <button
            type="button"
            className="rounded-zf border border-zf-border-strong p-2 text-zf-ink lg:hidden"
            aria-label="Open menu"
            onClick={() => setMobileOpen(true)}
          >
            <span aria-hidden="true" className="block w-5 text-center text-lg leading-none">☰</span>
          </button>
          <nav aria-label="Breadcrumb" className="min-w-0 flex-1 truncate text-sm">
            {crumbs.map((c, i) => (
              <span key={`${i}-${c.href}`} className="whitespace-nowrap">
                {i > 0 && <span className="mx-1.5 text-zf-border-strong" aria-hidden="true">/</span>}
                {i === crumbs.length - 1 ? (
                  <span className="font-semibold text-zf-ink" aria-current="page">{c.label}</span>
                ) : (
                  <Link href={c.href} className="text-zf-faint hover:text-zf-action hover:underline">{c.label}</Link>
                )}
              </span>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <div className="hidden sm:block">
              <JumpToFile compact />
            </div>
            {onboarding && onboarding.options.length > 0 ? (
              <Button
                size="sm"
                variant="secondary"
                className="hidden h-8 sm:inline-flex"
                onClick={() => onboarding.openChooser()}
              >
                Tour
              </Button>
            ) : null}
            <ThemeToggle compact />
            <Link
              href="/notifications"
              aria-label={`Notifications, ${unread} unread`}
              className="relative rounded-zf border border-zf-border-strong p-2 text-zf-ink hover:bg-zf-raised"
            >
              <Icon kind="bell" className="h-4 w-4" />
              {unread > 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-zf-action px-1 text-[11px] font-bold text-zf-action-ink">
                  {unread > 9 ? "9+" : unread}
                </span>
              )}
            </Link>
            <div className="hidden items-center gap-3 md:flex">
              <CurrencyToggle />
              <SessionBar />
            </div>
            <div className="md:hidden">
              <SessionBar />
            </div>
          </div>
        </header>
        <ApiStatusBanner />
        <main className="mx-auto w-full max-w-7xl flex-1 bg-zf-bg px-4 py-5 sm:px-6">
          <AuthGate>{children}</AuthGate>
        </main>
        <Footer />
      </div>
      <AppOnboarding />
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-zf-border bg-zf-surface">
      <div className="mx-auto flex max-w-7xl px-4 py-4 text-xs sm:px-6">
        <a href="https://zulu-tech.com" className="font-semibold text-zf-action hover:underline">
          Powered by Zulu Tech
        </a>
      </div>
    </footer>
  );
}
