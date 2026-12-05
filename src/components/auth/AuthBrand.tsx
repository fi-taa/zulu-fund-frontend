"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function AuthBrand() {
  const pathname = usePathname();
  if (pathname === "/login") return null;

  return (
    <Link href="/" className="mb-8 flex flex-col items-center gap-3 text-zf-ink" aria-label="Zulu Fund home">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-zf">
        <img src="/brand/zulu-mark.svg" alt="" className="h-9 w-9 object-contain" />
      </span>
      <span className="text-base font-semibold tracking-tight">Zulu Fund</span>
    </Link>
  );
}
