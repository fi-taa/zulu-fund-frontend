"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getStoredToken, getStoredUser, isAuthRoute } from "@/lib/auth";
import { canAccessPath, ROLE_HOME } from "@/lib/roles";
import type { Role } from "@/lib/types";

const PUBLIC_PREFIXES = [
  "/",
  "/about",
  "/features",
  "/how-it-works",
  "/pilot",
  "/contact",
  "/login",
  "/help",
];

function isPublicPath(pathname: string): boolean {
  return isAuthRoute(pathname) || PUBLIC_PREFIXES.some((p) => pathname === p);
}

/** Client gate: token required on operate routes; role must allow the path. */
export default function AuthGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (isPublicPath(pathname)) {
      setReady(true);
      return;
    }
    if (!getStoredToken()) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    const user = getStoredUser();
    const role: Role = user?.role ?? "Officer";
    if (!canAccessPath(role, pathname)) {
      router.replace(ROLE_HOME[role]);
      return;
    }
    setReady(true);
  }, [pathname, router]);

  if (!ready && !isPublicPath(pathname)) {
    return <p className="p-6 text-sm text-zf-muted" role="status">Checking sign-in…</p>;
  }
  return <>{children}</>;
}
