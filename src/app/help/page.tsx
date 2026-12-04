import Link from "next/link";

const FAQS = [
  ["Is this a real bank?", "No. Zulu Fund is an MVP by Zulu Tech PLC. Every person, project, amount and payment is fictional, and nothing here makes a real lending decision."],
  ["What is DBE?", "The Development Bank of Ethiopia — Ethiopia's state-owned specialised development finance institution (est. 1909), headquartered in Kazanchis, Addis Ababa. It lends medium- and long-term to viable projects in priority sectors: commercial agriculture, agro-processing, manufacturing, mining, and SME lease financing."],
  ["Why is there no pricing page?", "DBE is an institution, not a retail customer. Instead of consumer prices, Zulu Fund proposes a pilot (4-week immersion, 12-week pilot) and an institutional model — annual licence, per-loan fee, or blended — agreed after the pilot. See the Pilot page."],
  ["How does the loan sizer work?", "Standard amortising-loan maths: payment = P·r(1+r)^n / ((1+r)^n − 1), with r the monthly rate and n the months. A grace period is interest-only while the project is built. The same calculation runs on the Zulu Fund server — try it on the Sizer page."],
  ["Why is a decision blocked?", "A decision needs the linked appraisal to be Done first. That is deliberate: no decision should rest on an unfinished valuation."],
  ["What puts a loan on the watchlist?", "One missed payment → Amber. Two or more → Red. Income drops and appraisal value below the loan balance are also flagged, with a named next action."],
  ["What happens if the Zulu Fund server is not running?", "The MVP still opens on MVP seed data, with an amber banner saying so. Start the Zulu Fund server and refresh to save changes to the server."],
  ["Where do I start?", "The landing page explains the three problems. The dashboard shows the live MVP. The best single walkthrough: Abebe Tesfaye (ZT-1001) — documents complete, appraisal Done, ready to decide."],
];

export default function HelpPage() {
  return (
    <div className="space-y-6">
      <header className="zf-page-head">
        <div>
          <h1 className="zf-h1">Help &amp; FAQ</h1>
          <p className="zf-lede">How Zulu Fund works, what DBE is, and where to start.</p>
        </div>
      </header>
      <div className="space-y-3">
        {FAQS.map(([q, a]) => (
          <article key={q} className="zf-card">
            <h2 className="font-semibold">{q}</h2>
            <p className="mt-1 text-sm text-slate-600">{a}</p>
          </article>
        ))}
      </div>
      <p className="text-sm text-slate-500"><Link href="/contact" className="font-semibold hover:underline">Still stuck? Contact us →</Link></p>
    </div>
  );
}
