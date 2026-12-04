"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getStoredToken } from "@/lib/auth";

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
  return PUBLIC_PREFIXES.some((p) => pathname === p);
}

/** Client gate for operate routes. SSO can keep the same contract: token in storage → pass. */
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
    setReady(true);
  }, [pathname, router]);

  if (!ready && !isPublicPath(pathname)) {
    return <p className="p-6 text-sm text-zf-muted" role="status">Checking sign-in…</p>;
  }
  return <>{children}</>;
}
