"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { logoutRemote } from "@/lib/auth";
import { Button } from "@/components/ui/button";

/** Signed-in identity. Role comes from the account (or future OIDC claims) — not a free switch. */
export default function SessionBar() {
  const { user, setSession } = useStore();
  const router = useRouter();

  if (!user) {
    return (
      <Button asChild size="sm" variant="secondary">
        <Link href="/login">Sign in</Link>
      </Button>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="hidden text-right sm:block">
        <p className="text-xs font-semibold text-zf-ink">{user.name}</p>
        <p className="text-[11px] text-zf-muted">{user.role}</p>
      </div>
      <Button
        size="sm"
        variant="secondary"
        type="button"
        onClick={() => {
          void logoutRemote().then(() => {
            setSession(null);
            router.push("/login");
          });
        }}
      >
        Sign out
      </Button>
    </div>
  );
}
