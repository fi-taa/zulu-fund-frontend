"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { fetchAuthProviders, loginWithPassword, type AuthProviderInfo } from "@/lib/auth";
import { canAccessPath, ROLE_HOME } from "@/lib/roles";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const { setSession, refresh } = useStore();
  const [email, setEmail] = useState("officer.demo@zulufund.et");
  const [password, setPassword] = useState("demo-pass");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [providers, setProviders] = useState<AuthProviderInfo[]>([]);

  useEffect(() => {
    void fetchAuthProviders()
      .then((p) => setProviders(p.providers))
      .catch(() => setProviders([{ id: "password", label: "Email and password", enabled: true }]));
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const result = await loginWithPassword(email.trim(), password);
      setSession(result.user);
      await refresh();
      const home = ROLE_HOME[result.user.role];
      const dest =
        nextParam && nextParam.startsWith("/") && canAccessPath(result.user.role, nextParam)
          ? nextParam
          : home;
      router.replace(dest);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed");
    } finally {
      setBusy(false);
    }
  };

  const oidc = providers.find((p) => p.id === "oidc");

  return (
    <>
      <form onSubmit={(e) => void submit(e)} className="mt-8 space-y-4 rounded-zf-lg border border-zf-border bg-zf-surface p-5 shadow-zf">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        </div>
        {error && <p className="text-sm text-zf-danger-ink" role="alert">{error}</p>}
        <Button type="submit" disabled={busy} className="w-full">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      <div className="mt-4 rounded-zf border border-zf-border bg-zf-raised p-4 text-sm text-zf-muted">
        <p className="font-semibold text-zf-ink">Demo accounts</p>
        <ul className="mt-2 space-y-1 text-xs leading-relaxed">
          <li>officer.demo@zulufund.et · Officer</li>
          <li>appraiser.demo@zulufund.et · Appraiser</li>
          <li>borrower.demo@zulufund.et · Borrower</li>
          <li>credit.demo@zulufund.et · Officer</li>
        </ul>
        <p className="mt-2 text-xs">Password for all: <code className="rounded bg-zf-raised px-1.5 py-0.5 font-mono text-zf-ink">demo-pass</code></p>
      </div>

      {oidc && (
        <button
          type="button"
          disabled
          className="mt-4 w-full rounded-zf border border-dashed border-zf-border-strong px-4 py-3 text-sm font-semibold text-zf-faint"
          title={oidc.note}
        >
          {oidc.label} — coming at immersion
        </button>
      )}
    </>
  );
}

export default function LoginPage() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <h1 className="text-[22px] font-semibold tracking-tight text-zf-ink">Sign in</h1>
      <p className="mt-2 text-sm leading-relaxed text-zf-muted">
        MVP password login for officers and appraisers. DBE OIDC SSO is next — same session shape once the IdP is wired.
      </p>
      <Suspense fallback={<p className="mt-8 text-sm text-zf-muted">Loading…</p>}>
        <LoginForm />
      </Suspense>
      <Link href="/" className="mt-6 text-sm font-semibold text-zf-action hover:underline">← Back to Zulu Fund</Link>
    </div>
  );
}
