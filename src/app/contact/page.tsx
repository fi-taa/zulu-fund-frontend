"use client";

import { useState } from "react";

export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", organisation: "", email: "", message: "" });
  return (
    <div className="space-y-8">
      <header>
        <p className="zf-eyebrow">Get in touch</p>
        <h1 className="zf-h1">Contact Zulu Tech PLC</h1>
        <p className="zf-lede">
          For the DBE pilot, an MVP walkthrough, or questions about Zulu Fund.
          This form is part of the MVP — it does not send anything anywhere.
        </p>
      </header>

      <section className="grid items-start gap-4 md:grid-cols-2">
        <div className="zf-card">
          <h2 className="text-xl font-semibold tracking-tight">Zulu Tech PLC</h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">Addis Ababa, Ethiopia</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">Building Zulu Fund for the Development Bank of Ethiopia pilot.</p>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">Zulu Tech PLC is applying to Kama Ethiopia Cohort 1, Track 1A (Respond to a Challenge) for the DBE pilot — applications close 7 January 2027.</p>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            Best next step: a 30-minute MVP walkthrough of the dashboard,
            the sizer, and the early-warning loan book.
          </p>
        </div>
        <form
          className="zf-card"
          onSubmit={(e) => { e.preventDefault(); setSent(true); }}
        >
          <h2 className="text-xl font-semibold tracking-tight">Send a message (MVP)</h2>
          <div className="mt-4 space-y-4">
            {([
              ["Your name", "name"],
              ["Organisation", "organisation"],
              ["Email", "email"],
            ] as const).map(([label, key]) => (
              <label key={key} className="zf-label">
                {label}
                <input
                  value={form[key]}
                  onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                  className="zf-input"
                  required={key !== "organisation"}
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
          <button type="submit" className="zf-btn-primary mt-5">Send message</button>
          {sent && <p className="mt-3 text-sm text-green-700">Thanks — MVP only, nothing was sent. We would reply from Zulu Tech PLC in a real deployment.</p>}
        </form>
      </section>
    </div>
  );
}
