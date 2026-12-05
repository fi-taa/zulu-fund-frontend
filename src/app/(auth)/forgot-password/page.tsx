"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { authControlClass } from "@/components/auth/PasswordField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { emailError } from "@/lib/auth-form";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const message = emailError(email);
    setFieldError(message);
    if (message) return;
    setSent(true);
  };

  return (
    <>
      <h1 className="text-center text-2xl font-semibold tracking-tight text-zf-ink">Reset password</h1>
      {sent ? (
        <div className="mt-8 space-y-4 text-center">
          <p className="text-sm leading-relaxed text-zf-muted">
            Email reset is not connected in this MVP. Demo accounts use the password demo-pass.
          </p>
          <Button asChild className="h-12 w-full rounded-xl text-base">
            <Link href="/login">Back to sign in</Link>
          </Button>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              value={email}
              aria-invalid={fieldError ? true : undefined}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldError) setFieldError(null);
              }}
              className={authControlClass}
            />
            {fieldError ? <p className="text-xs text-zf-danger-ink" role="alert">{fieldError}</p> : null}
          </div>
          <Button type="submit" className="h-12 w-full rounded-xl text-base">
            Continue
          </Button>
        </form>
      )}
      {!sent ? (
        <p className="mt-6 text-center text-sm text-zf-muted">
          <Link href="/login" className="font-semibold text-zf-action">
            Back to sign in
          </Link>
        </p>
      ) : null}
    </>
  );
}
