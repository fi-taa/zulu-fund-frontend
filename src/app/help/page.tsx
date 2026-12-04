import Link from "next/link";

const FAQS = [
  ["Is this a real bank?", "No. Zulu Fund is an MVP by Zulu Tech PLC. Every person, project, amount and payment is fictional, and nothing here makes a real lending decision."],
  ["What is DBE?", "The Development Bank of Ethiopia — Ethiopia's state-owned specialised development finance institution (est. 1909), headquartered in Kazanchis, Addis Ababa. It lends medium- and long-term to viable projects in priority sectors: commercial agriculture, agro-processing, manufacturing, mining, and SME lease financing."],
  ["Why is there no pricing page?", "DBE is an institution, not a retail customer. Instead of consumer prices, Zulu Fund proposes a pilot and an institutional model — annual licence, per-loan fee, or blended — agreed after the pilot."],
  ["How does the loan sizer work?", "Standard amortising-loan maths: payment = P·r(1+r)^n / ((1+r)^n − 1). A grace period is interest-only while the project is built. The same calculation runs on the Zulu Fund server."],
  ["Why is a decision blocked?", "A decision needs the linked appraisal to be Done first. That is deliberate: no decision should rest on an unfinished valuation."],
  ["What puts a loan on the watchlist?", "One missed payment → Amber. Two or more → Red. Income drops and appraisal value below the loan balance are also flagged, with a named next action."],
  ["What if the server is down?", "The MVP still opens on seed data, with a banner. Start the server and refresh to save changes."],
  ["Where do I start?", "Open the dashboard, then Abebe Tesfaye (ZT-1001) — documents complete, appraisal Done, ready to decide."],
];

export default function HelpPage() {
  return (
    <div className="space-y-4">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Help</h1>
          <p className="zf-lede">How Zulu Fund works, and where to start.</p>
        </div>
      </header>

      <div className="space-y-2">
        {FAQS.map(([q, a]) => (
          <details key={q} className="group rounded-zf-lg border border-zf-border bg-zf-surface shadow-zf open:border-zf-action/30">
            <summary className="cursor-pointer list-none px-4 py-3 text-[14px] font-semibold text-zf-ink marker:content-none [&::-webkit-details-marker]:hidden">
              <span className="flex items-center justify-between gap-3">
                {q}
                <span className="text-zf-muted transition group-open:rotate-45" aria-hidden>
                  +
                </span>
              </span>
            </summary>
            <p className="border-t border-zf-border px-4 py-3 text-[13px] leading-relaxed text-zf-muted">{a}</p>
          </details>
        ))}
      </div>

      <p className="text-[13px] text-zf-muted">
        <Link href="/contact" className="font-semibold text-zf-action hover:underline">
          Still stuck? Contact us →
        </Link>
      </p>
    </div>
  );
}
