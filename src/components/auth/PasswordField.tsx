"use client";

import { useId, useState, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const authControlClass = "h-12 rounded-xl px-3.5 text-base";

export function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  error,
  disabled,
  aside,
}: {
  id?: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  error?: string;
  disabled?: boolean;
  aside?: ReactNode;
}) {
  const generatedId = useId();
  const fieldId = id ?? generatedId;
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={fieldId}>{label}</Label>
        {aside}
      </div>
      <div className="relative">
        <Input
          id={fieldId}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          value={value}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          onChange={(e) => onChange(e.target.value)}
          className={`${authControlClass} pr-12`}
        />
        <button
          type="button"
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-zf-faint hover:text-zf-ink"
          aria-label={visible ? "Hide password" : "Show password"}
          aria-pressed={visible}
          onClick={() => setVisible((v) => !v)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      </div>
      {error ? <p className="text-xs text-zf-danger-ink" role="alert">{error}</p> : null}
    </div>
  );
}

function EyeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.75" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M4 5.5 19.5 19" strokeLinecap="round" />
      <path d="M9.2 9.4A3 3 0 0 0 12 15a2.9 2.9 0 0 0 2.6-1.5" strokeLinecap="round" />
      <path d="M6.2 7.6C4.2 9 2.8 12 2.8 12S6.1 17.5 12 17.5c1.3 0 2.5-.3 3.5-.8M10 6.7c.6-.1 1.3-.2 2-.2 5.9 0 9.2 5.5 9.2 5.5s-.7 1.2-2 2.4" strokeLinecap="round" />
    </svg>
  );
}
