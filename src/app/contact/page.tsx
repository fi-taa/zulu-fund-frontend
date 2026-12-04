"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MktCta, MktHero, MktShell } from "@/components/marketing/MktFrame";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", organisation: "", email: "", message: "" });

  return (
    <MktShell>
      <MktHero
        title="Contact"
        lede="For an MVP walkthrough, a pilot conversation, or questions about Zulu Fund."
        note="This form is part of the MVP — it does not send anything anywhere."
      />

      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-16">
        <div className="grid items-start gap-6 lg:grid-cols-2 lg:gap-10">
          <aside className="rounded-[1.5rem] border border-zf-border bg-white p-7 shadow-[0_10px_30px_rgba(16,36,31,0.05)] sm:p-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zf-ink">Zulu Tech PLC</h2>
            <p className="mt-3 text-sm leading-relaxed text-zf-muted">Addis Ababa, Ethiopia</p>
            <p className="mt-4 text-sm leading-relaxed text-zf-muted">
              Building Zulu Fund for development lending operations — project appraisal, staged disbursement, and early warning.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-zf-muted">
              Best next step: a 30-minute walkthrough of the dashboard, the sizer, and the early-warning loan book.
            </p>
            <dl className="mt-8 space-y-3 border-t border-zf-border pt-6 text-sm">
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zf-faint">Product</dt>
                <dd className="mt-1 font-medium text-zf-ink">Zulu Fund</dd>
              </div>
              <div>
                <dt className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zf-faint">Focus</dt>
                <dd className="mt-1 font-medium text-zf-ink">Decide · appraise · watch</dd>
              </div>
            </dl>
          </aside>

          <form
            className="rounded-[1.5rem] border border-zf-border bg-white p-7 shadow-[0_10px_30px_rgba(16,36,31,0.05)] sm:p-8"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <h2 className="font-display text-2xl font-semibold tracking-tight text-zf-ink">Send a message</h2>
            <p className="mt-2 text-sm text-zf-muted">MVP demo form — nothing is transmitted.</p>
            <div className="mt-6 space-y-4">
              {(
                [
                  ["Your name", "name"],
                  ["Organisation", "organisation"],
                  ["Email", "email"],
                ] as const
              ).map(([label, key]) => (
                <label key={key} className="zf-label">
                  {label}
                  <Input
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    required={key !== "organisation"}
                    className="mt-1.5"
                  />
                </label>
              ))}
              <label className="zf-label">
                Message
                <textarea
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  rows={4}
                  className="zf-input"
                  required
                />
              </label>
            </div>
            <Button type="submit" className="mt-6 h-11 rounded-full px-6">
              Send message
            </Button>
            {sent && (
              <p className="mt-3 text-sm text-zf-ok-ink" role="status">
                Thanks — MVP only, nothing was sent. In a real deployment we would reply from Zulu Tech PLC.
              </p>
            )}
          </form>
        </div>
      </div>

      <MktCta title="Or open the product now" text="Walk the MVP yourself — fictional seed data, full decide → appraise → watch path." />
    </MktShell>
  );
}
