"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { PasswordField, authControlClass } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registerAccount } from "@/lib/auth";
import { signUpErrors } from "@/lib/auth-form";
import { ROLE_HOME } from "@/lib/roles";
import { useStore } from "@/lib/store";

type Fields = { name?: string; email?: string; password?: string; confirm?: string };

export default function SignUpPage() {
  const router = useRouter();
  const { setSession, refresh } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Fields>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const clear = (key: keyof Fields) => {
    if (fieldErrors[key]) setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const nextErrors = signUpErrors({ name, email, password, confirm });
    setFieldErrors(nextErrors);
    setError(null);
    if (Object.values(nextErrors).some(Boolean)) return;
    setBusy(true);
    try {
      const result = await registerAccount(name.trim(), email.trim(), password);
      setSession(result.user);
      await refresh();
      router.replace(ROLE_HOME[result.user.role]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-zf-ink">Create account</h1>
      <form onSubmit={(e) => void submit(e)} className="mt-8 space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="name">Full name</Label>
          <Input
            id="name"
            autoComplete="name"
            value={name}
            disabled={busy}
            aria-invalid={fieldErrors.name ? true : undefined}
            onChange={(e) => {
              setName(e.target.value);
              clear("name");
            }}
            className={authControlClass}
          />
          {fieldErrors.name ? <p className="text-xs text-zf-danger-ink" role="alert">{fieldErrors.name}</p> : null}
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            autoCapitalize="none"
            value={email}
            disabled={busy}
            aria-invalid={fieldErrors.email ? true : undefined}
            onChange={(e) => {
              setEmail(e.target.value);
              clear("email");
            }}
            className={authControlClass}
          />
          {fieldErrors.email ? <p className="text-xs text-zf-danger-ink" role="alert">{fieldErrors.email}</p> : null}
        </div>
        <PasswordField
          id="password"
          label="Password"
          autoComplete="new-password"
          value={password}
          disabled={busy}
          error={fieldErrors.password}
          onChange={(value) => {
            setPassword(value);
            clear("password");
          }}
        />
        <PasswordField
          id="confirm"
          label="Confirm password"
          autoComplete="new-password"
          value={confirm}
          disabled={busy}
          error={fieldErrors.confirm}
          onChange={(value) => {
            setConfirm(value);
            clear("confirm");
          }}
        />
        {error ? <p className="text-sm text-zf-danger-ink" role="alert">{error}</p> : null}
        <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl text-base">
          {busy ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-zf-muted">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-zf-action">
          Sign in
        </Link>
      </p>
    </>
  );
}
