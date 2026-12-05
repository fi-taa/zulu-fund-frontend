"use client";

import { FormEvent, Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { PasswordField, authControlClass } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { fetchAuthProviders, loginWithPassword, type AuthProviderInfo } from "@/lib/auth";
import { signInErrors } from "@/lib/auth-form";
import { canAccessPath, ROLE_HOME } from "@/lib/roles";
import { useStore } from "@/lib/store";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const nextParam = params.get("next");
  const { setSession, refresh } = useStore();
  const [email, setEmail] = useState("officer.demo@zulufund.et");
  const [password, setPassword] = useState("demo-pass");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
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
    const nextErrors = signInErrors(email, password);
    setFieldErrors(nextErrors);
    setError(null);
    if (nextErrors.email || nextErrors.password) return;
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
      <h1 className="text-center text-2xl font-semibold tracking-tight text-zf-ink">Sign in</h1>
      <form onSubmit={(e) => void submit(e)} className="mt-8 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="username"
            autoCapitalize="none"
            value={email}
            disabled={busy}
            aria-invalid={fieldErrors.email ? true : undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
            }}
            className={authControlClass}
          />
          {fieldErrors.email ? <p className="text-xs text-zf-danger-ink" role="alert">{fieldErrors.email}</p> : null}
        </div>
        <PasswordField
          id="password"
          label="Password"
          autoComplete="current-password"
          value={password}
          disabled={busy}
          error={fieldErrors.password}
          onChange={(value) => {
            setPassword(value);
            if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: undefined }));
          }}
          aside={
            <Link href="/forgot-password" className="text-xs font-semibold text-zf-action">
              Forgot password?
            </Link>
          }
        />
        {error ? <p className="text-sm text-zf-danger-ink" role="alert">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl text-base">
          {busy ? "Signing in…" : "Sign in"}
        </Button>
      </form>

      {oidc ? (
        <button
          type="button"
          disabled
          className="mt-3 h-12 w-full rounded-xl border border-dashed border-zf-border-strong text-sm font-semibold text-zf-faint"
          title={oidc.note}
        >
          {oidc.label}
        </button>
      ) : null}

      <p className="mt-6 text-center text-sm text-zf-muted">
        Need an account?{" "}
        <Link href="/signup" className="font-semibold text-zf-action">
          Create one
        </Link>
      </p>

      <details className="mt-6 text-xs leading-relaxed text-zf-muted">
        <summary className="cursor-pointer font-semibold text-zf-ink">Demo accounts</summary>
        <ul className="mt-2 space-y-1">
          <li>officer.demo@zulufund.et · Officer</li>
          <li>appraiser.demo@zulufund.et · Appraiser</li>
          <li>borrower.demo@zulufund.et · Borrower</li>
          <li>credit.demo@zulufund.et · Officer</li>
        </ul>
        <p className="mt-2">
          Password for all: <code className="rounded bg-white px-1.5 py-0.5 font-mono text-zf-ink">demo-pass</code>
        </p>
      </details>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-center text-sm text-zf-muted">Loading…</p>}>
      <LoginForm />
    </Suspense>
  );
}
