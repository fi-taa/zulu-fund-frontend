# Morning checklist — Zulu Fund demo (Cycle 29)

For Fita, ~04:45 EAT, Dec 4, 2026. Everything below is verified against
`README.md` and `KAMA_SUBMISSION_NOTES.md` — no new claims. All people,
projects, amounts and payments in the demo are fictional.

## 1. Start the servers (two terminals)

### Terminal 1 — Backend (FastAPI, port 8000)

```bash
cd ~/workspace/zulu-tech-lending-platform/backend
source .venv/bin/activate        # .venv already exists; only run
pip install -r requirements.txt  # `python3 -m venv .venv` first if it doesn't
uvicorn main:app --reload --port 8000
```

- API: http://localhost:8000 · Docs: http://localhost:8000/docs ·
  Health: http://localhost:8000/health (expect `{"status": "ok", ...}`).
  Since Cycle 6 `/health` is a readiness check: it also reports
  `db.status`, `db.mode` (file/memory) and `db.applications`, and a DB
  failure returns HTTP 503 instead of ok.
- The demo store is the SQLite file `backend/zulu_fund_demo.db`, seeded on
  first run. For a fresh store, restart with `ZULU_FUND_DB=:memory:` or
  delete `zulu_fund_demo.db` and restart.

### Terminal 2 — Frontend (Next.js, port 3000)

```bash
cd ~/workspace/zulu-tech-lending-platform
npm install
npm run dev
```

- Open http://localhost:3000
- The frontend calls the backend at `NEXT_PUBLIC_ZULU_FUND_API_URL`
  (default `http://localhost:8000`).

**Navigation (redesigned Dec 4, 2026):** public pages have a slim header
(Home, About, Features, How it works, Pilot, Contact); app pages have a
grouped sidebar — Overview, Lending, Portfolio, People & products, Insight,
Workspaces, System — with the active page highlighted, breadcrumbs under
the top bar, a notifications bell with unread count, and a hamburger drawer
on small screens. Role and currency stay in the header. If a page looks
unreachable, check the sidebar group first — nothing was removed, only
grouped.

**If the backend is not running**, the demo still opens: the UI falls back
to local demo data and shows a slim amber "Demo mode" banner saying so. Start the backend
and refresh to get live saving again — **check for that banner first**;
anything you "save" while it is showing is local-only.

Stop both servers with `Ctrl+C` in each terminal when done — leave no
server running (see §6).

## 2. Ten-minute smoke walkthrough

| Min | Go to | What to see |
| --- | --- | --- |
| 0–1 | http://localhost:3000 (landing) | Hero, problems #2 → #3 → #1, how it works, pilot CTA. No amber banner = backend live. |
| 1–3 | `/dashboard` | Applications waiting, decisions ready, appraisals pending, loans at risk. |
| 3–6 | `/applications` → **Abebe Tesfaye (ZT-1001)** — `/applications/ZT-1001` | Teff flour mill, Bole. Requested ETB 1,200,000, down payment ETB 300,000 → financed principal ETB 900,000. 15 years at 12% (demo rate), 1-year grace, staged milestones. All five documents complete, appraisal APR-01 Done, status "Ready to decide". Officer note points back at his existing loan LN-2002 (one delayed payment) — the top-up story. In the sizer: post-grace payment **ETB 11,083/month** (ETB 9,000/month interest-only during the grace year). Try the 3-scenario compare and the amortisation table. Check the new "Loan product" row — ZT-1001 is linked to Project / Investment Loan (PRD-PROJECT). |
| 6–8 | Same page — **Decision** | Approve with a written note (a note is always required), then **book it as a loan**. Approval is blocked until the linked appraisal is Done — that gate is the point of the demo. |
| 8–9 | `/loan-book` | Four loans, portfolio **ETB 4,300,000**: LN-2001 ETB 1,100,000, LN-2002 ETB 900,000, LN-2003 ETB 1,400,000, LN-2004 ETB 900,000 (historical — it predates its linked application). |
| 9–10 | `/early-warning` → **Hanna Girma (LN-2004)** — `/loans/LN-2004` | **Red** watchlist: two missed payments and a reported income drop. Alert reads "Two missed payments — loan is Red. Income drop reported; schedule a repayment conversation." Watchlist rule: 1 missed → Amber, 2+ → Red. Check the follow-up note carries a named next action. Contrast with Meron Tadesse (LN-2001, Green) and Selam Bekele (LN-2003, clean record, no missed payments). |

Expected monthly payments (post-grace / interest-only in grace year):
LN-2001 ETB 13,546 / 11,000 · LN-2002 ETB 11,083 / 9,000 ·
LN-2003 ETB 14,664 / 12,833 · LN-2004 ETB 12,310 / 9,000.

**Note on the Abebe approve → book step (VERIFIED working live in
Cycle 14):** approving ZT-1001 works, and booking it as a loan now works
too — booked live as LN-2005 in the Cycle 14 verification (ETB 900,000,
ETB 11,082.87/month; see §14), then the demo DB was reset to seed for
the morning, so the walkthrough starts from the clean four-loan book.
The Cycle 13 422 ("A loan already exists for this application") is
fixed; a true duplicate booking still correctly 422s.

One thing that looks wrong but isn't: the saved scenario SC-01 shows
ETB 10,801.51/month for Abebe's ask while the live sizer headline shows
ETB 11,083. Both are correct — SC-01 is the **no-grace** payment on the
ETB 900,000 financed amount; the live headline is the **post-grace**
payment with the 1-year grace. Same ask, different definitions.

## 3. Top 3 things to check first

1. **Is the backend actually live?** No amber banner on the landing page,
   and http://localhost:8000/health returns ok. Everything else you test
   is local-only until this is true.
2. **The Abebe decision flow.** ZT-1001 → Approve with a note → book as a
   loan. This is the #2 story (faster lending decisions) — if the gate,
   the note or the booking misbehaves, that is the first bug to report.
   Note: this approve → book step is VERIFIED working live — booked as
   LN-2005 in the Cycle 14 verification (see §14), then reset to seed
   for the morning. The Cycle 13 422 is fixed; a true duplicate booking
   still correctly 422s.
3. **The Hanna Red watchlist.** LN-2004 shows Red with two missed payments,
   the income-drop and production-delay reasons, and a follow-up note with
   a named next action. This is the #1 story (early warning) — and check
   the loan-book amounts above match; a wrong principal here means a stale
   cache (see §4).

## 4. Known limitations — needs your live-browser eyeball

No live browser check has been possible yet (overnight subagents have no
browser). Everything so far was verified by tests, the build and the API
only. These three need your eyes:

- **Navigation redesign (Dec 4).** The old two-row header with 22 links is
  gone: check the grouped sidebar on an app page (Dashboard → Applications
  → Loan book), the breadcrumbs, the active-page highlight, the bell with
  unread count, and the mobile drawer (narrow the window until the sidebar
  collapses to a hamburger). On the landing page, check the slim public
  header and the "Open demo" button.
- **Loan-detail schedule section (new in Cycle 5).** The full grace-aware
  schedule now comes from the backend (`GET /api/loans/{id}/schedule`),
  with a locally computed fallback when the backend is down and a source
  label saying which one you are seeing. Check it renders sensibly on
  `/loans/LN-2001` (180 rows, grace months interest-only) and that the
  totals agree with the sizer.
- **Sizer "Check the server maths" (changed in Cycle 5).** It now sends the
  live inputs including grace years and compares both the monthly payment
  and total interest against the server. Check the verdict text reads
  correctly on `/sizer` and on an application page.
- **Demo cache migration v1 → v2 (Cycle 4).** An old `zulu-fund-demo-v1`
  browser cache is migrated in place on first load (decisions, notes,
  document ticks and payment statuses preserved; only principals and
  monthly payments re-derived) and then deleted. If amounts still look
  old — e.g. LN-2001 principal ETB 1,500,000, LN-2001 ETB 18,003/month,
  or scenario SC-01 ETB 14,400 — clear site data / localStorage for
  localhost:3000 and reload. Current values are in §2.
- **Loan-detail notes shown once (fixed in Cycle 22).** The loan detail
  page rendered a note twice; the `hideNotes` fix stops that. On
  `/loans/LN-2004`, check each note appears once.

Also still open, not eyeballable here: the audit trail is now shown on the
application and loan detail pages (fixed in Cycle 6 — the docs previously
said it wasn't shown); confirm it renders on `/applications/ZT-1006` and
`/loans/LN-2001`.

## 5. What NOT to claim in the Kama submission

Full table with exact hedged wording: `KAMA_SUBMISSION_NOTES.md` §1.
The short version — never state these as fact:

- **NPL 13.4%** — single source (one Dec 2026 report). Say only: "One Dec
  2026 report put the ratio at 13.4%." Quote 6.5% as Sep 2024 (ENA) and
  7.8% only with its date, June 2024.
- **Core-banking upgrade / online project monitoring** — single source,
  cite as reported, not confirmed. Do not merge with the separate,
  undated Temenos T24 item.
- **Any live DBE rate** (e.g. "manufacturing pays 18%"). The published band
  is 7–13%, but Jan 2025 press put agriculture at 13% and manufacturing
  at 18%, and the NBE deregulated all lending rates in Jan 2026
  (Directive NBE/INT/13/2026, effective Jan 9, 2026). Say: "Rates are
  confirmed with DBE at immersion; the demo uses the published 7–13%
  band as illustrative parameters only."
- **Any equity floor** ("DBE requires 30%" / "the floor is 20%"). Current
  guides say typically 20–30%; the floor in Revised Credit Policy
  CP/002/2022 is not public — confirm at immersion.
- **Leadership as "Esayas Kassa"** (bare, or from Wikipedia, which still
  lists Yohannes Ayalew — stale). Use "**Essayas Kassa (PhD), president
  since Dec 13, 2025**"; re-confirm the sponsor at immersion.
- **Any FX figure as current.** The demo rate (1 USD = 162 ETB) is fixed
  and demo-only; the market rate was ~ETB 162 per USD on Dec 3, 2026 and
  it moves.
- **"DBE has ETB 160 billion in deposits."** Audited FY2024 customer
  deposits are ETB 0.63 billion (NBE Mar 2026 report: ETB 0.8 billion,
  June 2025). The figures measure different things.
- **Time commitment** ("20 hours a week" / "full-time") — unresolved in
  public sources; confirm on the portal / with Kama.
- **"Demo Day is Sep 2027" as portal-verified** — reported timeline only
  (MEA Tech Watch, Nov 27, 2026).
- **Four turnaround figures — source-pinned in Cycle 9, still hedged:**
  loan collection ETB 24 billion in FY 2024/25 (Banks in Ethiopia DBE
  profile, single secondary source — cite only as reported); the
  "ETB 28.5 billion injection" is **corrected** — the injection was
  ETB 21 billion (May 2020), 28.5 billion is the capital level reached,
  never quote a "28.5 billion injection"; ETB 39.04 billion raised from
  the 1% bond directive (Addis Fortune, 2024 — "about 39.04 billion",
  single source); ETB 4.97 billion write-off, June 2024 (Banks in
  Ethiopia DBE profile, single secondary source — cite only as reported).
  Full sources in `README.md`; exact wording in
  `KAMA_SUBMISSION_NOTES.md` §1.
- **That no DBE automated early-warning / AI appraisal system exists.**
  No public evidence was found — but internal tools may exist that are
  not public. Frame the gap as the one Kama's DBE challenges name.
- **No processing SLA, tourism as a priority sector, or the demo's
  simplifications as DBE's rules.** The income-based affordability rule
  (payment ≤ 50% of monthly income) is a demo proxy — DBE appraises
  project cash flow. Comparable-sales appraisal with a 6-month staleness
  flag is the demo's illustration of "current evidence", not DBE's
  method. Demo loans are SME/lease scale; real DBE project lending
  averages ~ETB 24 million outstanding per borrower — the demo proves
  the workflow, not the ticket size.

**Safe to claim (audited / multi-source):** NPLs 57.6% (2020) → 6.5%
(Sep 2024, ENA), below the NBE 15% ceiling; audited FY2024 assets
ETB 182.1 billion, loans and advances ETB 89 billion, equity
ETB 39.8 billion, paid-up capital ETB 28.5 billion, profit before tax
ETB 5.3 billion; ETB 180 billion of unmet loan requests (Addis Fortune,
Sep 2024); lease approvals ETB 900 million → ETB 27 billion in FY 2023/24
(ENA); ~2 million MSMEs, only 1.9% of small enterprises accessing bank
loans (UNDP / NBE, 2021); $10 million EIH equity — not a grant, not a
loan — for startups that pass the programme, no amount set aside per
enterprise; selection guarantees neither funding, nor a purchase contract,
nor adoption.

## 6. Cycle 6 findings — build flake, concurrent builds, stray servers

Last verified baseline (Cycle 28, Dec 4, 2026): **Jest 157 passed,
pytest 257 passed**, `npm run build` passes (39 routes), OpenAPI
**89 operations across 71 paths**. If anything below disagrees with what
you see, the counts in `README.md` are the reference — not a cached page.

- **Build-manifest `ENOENT` flake — re-run the build.** In Cycles 5–6
  `npm run build` failed twice with `ENOENT` on Next's own manifest /
  types files (once also `ENOTEMPTY`) after successful compilation and
  type-checking, then passed on a clean re-run with no source change.
  It is a build-manifest read race, not a source error. If it happens:
  re-run `npm run build`; if it persists, `rm -rf .next` and rebuild
  (the Cycle 5 precedent — a stale `.next` caused the same `ENOENT` on
  `500.html` and a clean rebuild passed).
- **Never run two builds at once in one checkout.** A concurrent build
  from another worker corrupted `.next` in Cycle 6 (missing `static/`,
  chunks 500, `clientModules` errors; also the missing-types /
  build-manifest `ENOENT` and `ENOTEMPTY` failures). If a build is
  already running, wait for it to finish, then clean-rebuild
  (`rm -rf .next && npm run build`) if the first build's output looks
  wrong.
- **No servers left running.** Cycle 6 found a stale Dec 3 server holding
  port 8000 and a `next start` server from 20:36 still serving a
  pre-Cycle-6 build on port 3000 — both were stopped. Before starting,
  check nothing is already holding the ports: `curl
  http://localhost:8000/health` (if it answers, the API is already up
  and there is nothing to start) and open http://localhost:3000 (a stale
  server serves an old build — restart it). When you are done, stop both
  servers with `Ctrl+C` in each terminal and confirm both ports are free.

## 7. Cycle 7 findings — copy sweep, backend README fix, test counts confirmed

Test counts are unchanged from Cycle 6 — **Jest 89 passed (7 suites),
pytest 122 passed** — and were confirmed again in Cycle 7 (frontend ran
`npm test` 89/89; backend verified pytest 122 with no code changes).
The "Cycle 6" labels on the counts in `README.md`, `KAMA_SUBMISSION_NOTES.md`
§3 and §6 above now read Cycle 7. OpenAPI re-verified live in Cycle 7:
**89 operations across 71 paths**; `/health` returns ok. Route count
still 39 (counted `page.tsx` files, Cycle 8).

- **Copy sweep done (Frontend Cycle 7).** Every officer-visible
  "FastAPI backend" / "calculated locally" / "local — same rules" string
  across 21 files in `src/**` now reads "Zulu Fund server" vs
  "calculated in your browser" (sizer and loan pages already used that
  wording; the sweep extended it everywhere, including the landing page,
  layout footer, notifications, settings, users, help, `ApiStatusBanner`,
  `DecisionPanel`, `MilestonesSection`, `AuditTrail`, `AppraisalForm`,
  and the error strings in `lib/api.ts` / `lib/store.tsx` that reach the
  UI). Verified: `npm test` 89/89, `npx tsc --noEmit` clean, one clean
  build passed. Still open, not officer-visible: "FastAPI"/"backend"
  remain only in `src/lib` comments and test names; one standalone
  endpoint reference is left on the products/[id] rules-check; one
  post-build footer wording polish. If you still see "FastAPI backend"
  on a page, that is a stale build — restart the frontend (see §6).
- **Backend README fixed (Backend Cycle 7, docs only, no code changes).**
  The stale Cycle 4 section now correctly states that `getLoanSchedule`
  exists since Frontend Cycle 5 and the loan detail page calls it, and
  that `calculateSizer` sends the full term plus `grace_years` (the
  post-grace-term workaround is dropped; server totals include grace
  interest). Also corrected: the Cycle 4 test count (62 → 82, 20 tests);
  Cycle 3 gross-basis figures annotated as superseded by the Cycle 4
  financed-principal rescale (current: LN-2001 ETB 13,546 / 11,000
  interest-only, "of ETB 1,100,000"); the Cycle 5 grace-cap sentence
  (frontend caps grace at term − 1 month since Frontend Cycle 5).
- **smoke.sh now exists (Backend Cycle 8).** See §8 for the full record
  (28/28 PASS, how to run it, and the never-during-a-build warning).

## 8. Cycle 8 findings — live E2E 76/76, no backend bugs; smoke.sh 28/28

Test counts are now **Jest 89 passed (7 suites), pytest 124 passed**
(122 → 124 in Cycle 8: `tests/test_cycle8.py`, 2 tests — full-flow E2E
in-process + smoke.sh cleanup regression). OpenAPI unchanged, verified
live in Cycle 8: **89 operations across 71 paths**. Route count still 39.

- **Live E2E, 76/76 checks passed, no backend bugs found (Backend Cycle
  8).** Run over HTTP against uvicorn on :8001 with an in-memory DB: a
  new application ZT-1007 (ETB 1,200,000 requested / ETB 300,000 down)
  → approval blocked 422 with no appraisal → 5 documents complete →
  Ready to decide → appraisal created, linked, completed → Approved 201
  (duplicate 409) → loan LN-2005 booked at financed principal
  ETB 900,000, monthly ETB 13,665.81, 120 instalments, 12 interest-only
  at ETB 9,000, schedule totals equal to the sizer to the cent (total
  cost ETB 1,583,907.48) → milestone verify → disburse
  (disburse-before-verify 422, over-cap 422) → 1 missed payment → Amber
  / risk 30 Medium → 2nd missed → Red / 60 High → catch-up → back to
  Amber / 30 → live CSV exports, audit trail and dashboard all reflect
  the flow (portfolio ETB 5,200,000, 5 loans). The file demo DB was
  untouched. No `zulufund/` code changed in Cycle 8.
- **`scripts/smoke.sh` created (Backend Cycle 8), 28/28 PASS.** The
  script starts the backend (:8000) and frontend (`next dev`, :3000),
  waits for `/health` and the landing page, runs 28 checks (17 API + 11
  routes), prints PASS/FAIL per check, and stops both servers on exit; it
  reuses already-running servers without stopping them. Run it with
  `bash scripts/smoke.sh`. Clean run after the fix below: **28/28 PASS,
  exit 0, ports free.**
- **Script bug found and fixed in Cycle 8.** The first version recorded
  the wrapper subshell's PID, so cleanup orphaned both servers after a
  28/28 PASS; fixed with `exec` + `set -m` process-group kill + the
  direct `next` binary + a post-stop port check.
- **Never run smoke.sh during a build.** One mid-fix run scored 26/28
  only because a sibling agent's concurrent `rm -rf .next && npm run
  build` deleted the dev server's output mid-test (ENOENT
  `.next/server/app/page.js`). Same rule as §6: never run two builds at
  once in one checkout — if a build is running, wait for it to finish
  before starting smoke.sh. The 10-minute walkthrough in §2 is still the
  human smoke test.

## 9. Cycle 9 findings — E2E variant 2, walkthrough fixes, docs corrections

Test counts are now **Jest 90 passed (7 suites), pytest 127 passed**
(124 → 127 in Cycle 9: `tests/test_cycle9.py`, 3 tests — decline path,
settings bounds, rules-check; 89 → 90 in Cycle 9: `api.test.ts`, 1 test
— getFollowUps). OpenAPI unchanged: **89 operations across 71 paths**.
Route count still 39.

- **Backend E2E variant 2, 91/91 checks passed, no backend bugs found
  (Backend Cycle 9).** Decline path verified end to end (ZT-1007:
  approve-without-appraisal 422, Declined with reason, loan booking 422
  after decline, second decision / PATCH / doc-toggle all 409, decline in
  history + audit, dashboard unchanged). Low-appraisal flow verified
  (ZT-1008 → LN-2005: appraisal ETB 800,000 below requested
  ETB 1,000,000; approval still succeeds — the gate is status-only;
  booked principal ETB 750,000, monthly ETB 11,388.17; booked LTV vs
  appraised value 93.8% fails the 80% cap in rules-check). Rules-check
  verified (out-of-range fails exactly 4/6 checks, LTV 100.0; boundary
  values pass). Borrowers / notifications / settings read-update
  verified.
- **Settings-bounds bug fixed (Backend Cycle 9).** `PUT /api/settings`
  accepted `max_ltv_pct=150` and `usd_rate=-5` (200); `FundSettings` now
  has bounds (LTV/affordability 0–100, term 1–30, income ≥ 0, rate
  0–100, usd_rate > 0) — out-of-range now 422, valid PUTs unaffected.
  Same class of bug Cycle 5 fixed on products / appraisals.
- **Frontend walkthrough fixes (Frontend Cycle 9).** Footer polish
  (Cycle 7 leftover): the fragmentary "Zulu Fund server with a SQLite
  demo store — planned production: PostgreSQL" sentence is gone; the
  footer now reads "No real lending decision is made here. The currency
  toggle uses a demo rate of 1 USD = 162 ETB, not a live rate." Hanna
  next-action bug fixed: early-warning showed "Next action: none
  recorded" for LN-2004 although follow-up FU-01 carries the action —
  new `getFollowUps()` in `src/lib/api.ts` (+1 test); the page now
  resolves the next action from the latest follow-up first, then the
  loan note. Mobile 390px: tables in scroll wrappers now have min-widths
  so they scroll instead of squeezing (loan schedule 600px, sizer tables
  480–520px, LoanTable 520px); dashboard / officer-queue rows, the
  early-warning card header and reports headers now wrap instead of
  squeezing. Walkthrough verified live: all 11 routes 200, ZT-1001
  figures, sizer 11,083/9,000, LN-2004 Red 90/High, portfolio
  ETB 4,300,000; all links resolve.
- **Docs corrections (Docs Cycle 9).** The "ETB 28.5 billion injection"
  was corrected: the May 2020 injection was **ETB 21 billion**, raising
  authorised capital **to** ETB 28.5 billion — never quote a "28.5bn
  injection". Four figures pinned with hedged attribution: ETB 39.04
  billion bonds (Addis Fortune, 2024, "about", single source), ETB 24
  billion collections FY 2024/25 and ETB 4.97 billion write-off, June
  2024 (Banks in Ethiopia DBE profile, single secondary source — cite
  only as reported). Full wording in `KAMA_SUBMISSION_NOTES.md` §1 and
  `README.md`.
- **Open policy question (Backend Cycle 9, not changed unilaterally):**
  the decision gate is status-only — an approval can succeed on an
  appraisal below the requested amount and book a loan above the product
  LTV cap. Cycle 10 adds amber advisory decision warnings on the
  application detail page (warn, not block); block vs warn vs officer
  judgement remains a decision for Fita.

## 10. Cycle 10 findings — decision warnings end to end, follow-up notes fixed

Test counts are now **Jest 101 passed (8 suites), pytest 134 passed**
(127 → 134 in Cycle 10: `tests/test_cycle10.py`, 7 tests — decision
warnings, loan-note next actions; 90 → 101 in Cycle 10: +11 frontend
tests — WarningBox, notes/follow-ups merge). OpenAPI unchanged:
**89 operations across 71 paths**. Route count still 39.

- **Decision warnings, implemented end to end (Backend + Frontend
  Cycle 10).** Backend: `Application` now carries `warnings: list[str]`,
  computed on read from the linked appraisal and the fund LTV cap
  (80%): a Done appraisal below the requested amount, or the financed
  principal (requested − down payment) over the appraised value above
  the cap, each produce one warning. No warning without a linked
  appraisal, while the appraisal is not Done, or when both checks pass.
  Frontend: an amber "Check before deciding" box (WarningBox) directly
  above the decision panel on the application detail page, with advisory
  copy — the warnings do not block a decision; the officer still
  decides and explains why in the decision note if approving despite a
  warning. Loan detail page: new "Notes & follow-ups" section merging
  loan notes with follow-ups, newest first.
- **Live-verified on the ZT-1007 scenario (Frontend Cycle 10).** New
  application, requested ETB 1,000,000, appraisal Done at
  ETB 800,000 — the API returns both warnings (appraised value below
  the requested amount; LTV 93.8% vs the 80% cap), and approval still
  works (warn, not block). ZT-1001 carries no warnings, so no box
  shows there. Seeded ZT-1001 and ZT-1002 also carry no warnings.
- **FollowUpNote nextAction root cause fixed (Backend Cycle 10).**
  `FollowUpNote.nextAction` (camelCase) was fed `next_action=` at
  every construction site, which Pydantic silently dropped — every
  seeded and API-created note stored "". Fixed in store + seed.
  Embedded loan notes now also carry `nextAction` from the latest
  follow-up for that loan (LN-2004 → "Schedule a call this week;
  discuss a revised plan."); a note's own action is never overwritten.
- **Two leftovers handed to Cycle 11.** (1) `GET /api/follow-ups`
  ignores the `loan_id` query and returns all follow-ups — the
  frontend filters client-side meanwhile; the filter should be
  enforced server-side. (2) Warning numbers are unformatted
  (ETB 800000, not ETB 800,000) — the frontend displays them verbatim.
  Until the Cycle 11 backend work is confirmed, the decision-warnings
  paragraph in `KAMA_SUBMISSION_NOTES.md` §3 stays as written.

## 11. Cycle 11 findings — follow-ups filter server-side, formatted warning figures

Test counts are now **Jest 101 passed (8 suites), pytest 139 passed**
(134 → 139 in Cycle 11: `tests/test_cycle11.py`, 5 tests — follow-ups
loan filter, empty-loan filter, unfiltered, application filter, combined
filters; frontend 101/101 unchanged). OpenAPI unchanged: **89 operations
across 71 paths**. Route count still 39.

- **Follow-ups filter honoured server-side (Backend Cycle 11).**
  `GET /api/follow-ups` now honours `loan_id` and `application_id`
  (ANDed; an unfiltered call still returns all). The Cycle 10 frontend
  client-side filter is now redundant but harmless.
- **Warning figures formatted with thousands separators (Backend
  Cycle 11).** The value warning now reads "Appraised value
  (ETB 800,000) is below the requested amount (ETB 1,000,000)"; the LTV
  sentence is unchanged ("93.8%", "80%"). Cycle 10 tests updated to the
  new wording. Seeded ZT-1001/ZT-1002 still carry no warnings.
- **Other list filters swept live, all honoured (Backend Cycle 11).**
  Alerts `acknowledged`, payments `status`, notifications `unread_only`,
  audit-log `entity_type` / `entity_id` / `action` / `limit` — no
  further fixes needed. Note: the audit `action` filter is exact-match
  against display strings ("Loan booked", not "loan_booked").
- **Frontend live verification of both fixes (Frontend Cycle 11).**
  `GET /api/follow-ups?loan_id=LN-2004` returns only FU-01, and the
  recreated Cycle 9 scenario (ZT-1007, requested ETB 1,000,000,
  appraisal Done ETB 800,000) returns both warnings with formatted
  figures. Clean build passed, 39 routes.
- **smoke.sh 28/28 PASS** (Frontend Cycle 11, exit 0, ports free).
- **Kama §3 updated by the coordinator:** the decision-warnings
  paragraph in `KAMA_SUBMISSION_NOTES.md` §3 now carries the Cycle 11
  parenthetical — warning figures formatted with thousands separators
  and the follow-ups list filter enforced server-side. The paragraph
  itself is otherwise unchanged; warnings still do not block a decision.

## 12. Cycle 12 findings — product-linked LTV caps

Test counts are now **Jest 107 passed, pytest 151 passed**
(139 → 151 in Cycle 12: `tests/test_cycle12.py`, 12 tests — product-linked
LTV caps; 101 → 107 in Cycle 12: +6 frontend tests — product link).
OpenAPI unchanged: **89 operations across 71 paths**. Route count still 39.

- **Product-linked LTV caps (Backend Cycle 12).**
  `Application`, `ApplicationCreate` and `ApplicationUpdate` gained
  optional `product_id` on create and PATCH (422 if unknown or blank;
  explicit null unlinks; decided applications still 409). Decision
  warnings now use the linked product's LTV cap, otherwise the fund
  cap (80%); warning wording unchanged. Seeded links: ZT-1001, ZT-1002,
  ZT-1004, ZT-1006 → PRD-PROJECT; ZT-1005 → PRD-LEASE; ZT-1003 left
  unlinked (PRD-PROJECT vs PRD-SME ambiguous, channel unconfirmed in
  its own note).
- **Product link in the UI (Frontend Cycle 12).** The new-application
  form has a "Loan product (optional)" dropdown; the application detail
  page shows a "Loan product" row (name linked to the product page)
  only when linked. Live-verified: ZT-1007 created with PRD-PROJECT
  (round-trips via GET), ZT-1008 without a product (`product_id: null`);
  test applications deleted afterwards, DB back to 6. Clean build
  passed first try.
- **Leftovers handed to Cycle 13.** An edit-page product selector
  (PATCH support already wired) and a browser click-through of the
  detail row.

## 13. Cycle 13 findings — regression sweep clean; Abebe approve → book fails live

Test counts are now **Jest 108 passed, pytest 151 passed**
(107 → 108 in Cycle 13: +1 frontend test — edit-page product selector /
demo-seed link pin; backend 151 unchanged, no code changed).
OpenAPI unchanged: **89 operations across 71 paths**. Route count still 39.

- **Backend regression sweep, 339/339, no regressions (Backend Cycle 13).**
  Live HTTP sweep over uvicorn :8131 (`ZULU_FUND_DB=:memory:`): 339/339
  checks passed, 0 failures across all endpoint groups. End-to-end
  re-runs all pass: Cycle 8 approve path, Cycle 9 decline path, Cycle 12
  product-cap warnings. File demo DB verified read-only (integrity ok,
  md5 unchanged, 6 applications, seed product links intact). No code
  changed; pytest 151 passed (unchanged).
- **Edit-page product selector (Frontend Cycle 13).** The application
  edit page now has the same "Loan product (optional)" dropdown as the
  new-application form (active products only, "No product yet" first,
  pre-selected from the application's current product, saving via the
  already-wired PATCH `product_id`, "" → null to unlink). A linked
  inactive product stays in the list so saving doesn't silently unlink
  it; a linked id missing from the product list renders as a bare-id
  fallback option. Live-verified: PATCH round-trips ZT-1001 →
  PRD-SME → null → PRD-PROJECT and ZT-1003 null → PRD-PROJECT → null;
  unknown id 422s. This closes the Cycle 12 leftover.
- **Demo-seed links mirrored (Frontend Cycle 13).** `src/lib/data.ts`
  now carries the backend seed's product links (ZT-1001/1002/1004/1006 →
  PRD-PROJECT, ZT-1005 → PRD-LEASE, ZT-1003 unlinked) — in demo mode the
  edit selector previously pre-selected "No product yet" and a save
  would locally unlink. A new test pins the mapping so the seeds can't
  drift again.
- **HEADLINE — Abebe approve → book fails live (backend bug, being fixed
  in Cycle 14).** Approving ZT-1001 works (Decided, audit recorded), but
  booking it as a loan returns 422 "A loan already exists for this
  application": the backend treats Abebe's prior loan LN-2002 (start
  2026-10-01, predating ZT-1001 created 2026-11-20) as a duplicate
  booking. Same shape for ZT-1002 / LN-2004. The frontend already
  distinguishes a prior loan from a booking of the same application, so
  the "Book loan" button shows — the refusal is backend-side. Worse,
  the store's `bookLoan` fallback masks the 422 as a phantom local loan
  (ok:true, erased on refresh). Walkthrough step 2 (§2) cannot currently
  complete for Abebe against the live backend; in demo mode (backend
  down) the local booking works. Cycle 14 is fixing the backend
  duplicate check (prior loans don't block) and scoping the fallbacks
  to unreachable-only — check `ITERATION_LOG.md` for the fix status
  before trusting the live book step.
- **smoke.sh 28/28 PASS** (Frontend Cycle 13, exit 0, ports free).
  Clean build passed first attempt, 39 routes.

## 14. Cycle 14 findings — prior-loan booking fixed, fallbacks unreachable-only

Test counts are now **Jest 123 passed (10 suites), pytest 156 passed**
(151 → 156 in Cycle 14: `tests/test_cycle14.py`, 5 tests — prior-loan
booking shapes, true-duplicate 422, start-date boundary both ways;
108 → 123 in Cycle 14: +15 frontend tests — unreachable-only
fallbacks). OpenAPI unchanged: **89 operations across 71 paths**.
Route count still 39.

- **Prior-loan booking fix (Backend Cycle 14) — the Cycle 13
  walkthrough blocker, fixed and verified live.** `create_loan`'s
  duplicate check rejected any loan sharing the application id, so
  booking ZT-1001 422'd on its prior loan LN-2002 (start 2026-10-01,
  before ZT-1001 was created 2026-11-20). The rule now mirrors the
  frontend's `loanBookedFromApplication`: a loan counts as booked from
  an application only when its start date is on or after the
  application's `created_at`; earlier loans are prior history and do
  not block booking. Booking twice still 422s. Live-verified: ZT-1001
  approved and booked as **LN-2005** (201, ETB 900,000,
  ETB 11,082.87/month, 180 instalments, schedule totals match the
  sizer); ZT-1002 booked as **LN-2006** after completing APR-02 (201,
  ETB 660,000, ETB 9,027.40/month, 144 instalments); re-booking either
  422s. The demo DB was reset to seed afterwards, so the morning
  walkthrough starts from the clean four-loan book.
- **Demo-mode fallbacks are now unreachable-only (Frontend Cycle 14).**
  `bookLoan` no longer books a phantom local loan when the server
  answers with an error: any HTTP status (including the 422 "A loan
  already exists") is surfaced as `{ok:false, error}`, and local
  booking happens only when the backend cannot be reached at all
  (`isUnreachable` — `ApiError` status 0 or fetch `TypeError`). The
  same rule now applies to `makeDecision`, `addApplication`,
  `updateApplication`, `setAppraisal`, `addFollowUpNote`,
  `saveSettings`, `changeUserRole`, `toggleDocument` and
  `markPayment` (the last two surface rejections via a new red
  `actionError` banner); milestone actions were already scoped and
  unchanged. A rejection never shows "Saved" or navigates away.
  Live-verified end to end against the landed backend fix: ZT-1001
  approved then booked → real loan LN-2005, confirmed via
  `GET /api/loans`; re-booking still 422s.
- **smoke.sh 28/28 PASS** (Frontend Cycle 14, exit 0, ports free).
  Clean build passed, 39 routes.
- **Still open.** `toggleDocument` / `markPayment` no-local-mutation
  behaviour on HTTP errors is covered by code + banner, not by a test
  (not observable in the node test env without a DOM); a live-browser
  pass over the book flow is still worth doing once. Cycle 15 is
  verifying the file DB is back to seed and re-running the booking
  paths (backend) and rehearsing the full morning walkthrough against
  the file DB, resetting it afterwards (frontend).

## 15. Cycle 15 findings — full walkthrough rehearsed, file-DB dirt / re-seed, clean seed confirmed

Test counts unchanged from Cycle 14 — **Jest 123 passed (10 suites),
pytest 156 passed** — verified by the coordinator in Cycle 15.
OpenAPI unchanged: **89 operations across 71 paths**. Route count
still 39.

- **Full morning walkthrough rehearsed (Frontend Cycle 15).** All 10
  routes in §2 returned 200; ZT-1001 approved with a written note and
  booked live as **LN-2005**, then the demo DB was reset to seed;
  Hanna Girma (LN-2004) shows **Red, 90 / High** with two missed
  payments and the income-drop reason. **smoke.sh 28/28 PASS.**
- **File-DB dirt / re-seed incident (Cycle 15).** The live rehearsal
  against the file DB dirtied it (the LN-2005 booking); the backend
  re-seeded the file DB afterwards. **Standing rule from Cycle 15:
  any live rehearsal against the file DB must re-seed afterwards, or
  use `:memory:` instead.** Do not leave a rehearsed-against file DB
  dirty for the morning.
- **Clean seed state confirmed (Cycle 15).** After the re-seed: ZT-1001
  "Ready to decide", 5/5 documents complete, linked to PRD-PROJECT;
  loans LN-2001…LN-2004 only (portfolio ETB 4,300,000); file DB md5
  4d6f052b…. The walkthrough in §2 starts from this state.
- **Still open.** The `toggleDocument` / `markPayment` no-local-mutation
  behaviour on HTTP errors is still covered by code + banner, not by a
  test; a live-browser pass over the book flow is still worth doing
  once. Cycle 16 is docs only (research re-check, baseline labels,
  this §15).

## 16. Cycle 16 findings — docs re-check, rules-check validation, toggle/markPayment test gap closed

Test counts are now **Jest 127 passed (10 suites), pytest 159 passed**
(156 → 159 in Cycle 16: `tests/test_cycle16.py`, 3 tests — rules-check
body/path validation, audit `action` filter; 123 → 127 in Cycle 16:
+4 frontend tests — `toggleDocument` / `markPayment` error behaviour).
OpenAPI unchanged: **89 operations across 71 paths**. Route count
still 39.

- **Docs research re-check (Docs Cycle 16).** Kama portal re-fetched
  Dec 4, 2026: applications 26 Nov 2026 – 7 Jan 2027, Track 1A / 1B /
  Track 2, 21 challenges across 8 enterprises — unchanged. The DBE
  challenge titles are now quotable in full: 01 "Trouble seen before a
  missed payment", 02 "Less waiting for a lending decision", 03
  "Appraisals on current evidence". The one new DBE item is the Dec 1,
  2026 lifting of the ban on renting leased farm machinery to third
  parties (Addis Fortune, Dec 1, 2026, indexed text); it changes no
  demo rule. No new NPL figure, leadership change, or rate announcement
  since Dec 3; Blueprint §0 unchanged.
- **Backend rules-check validation + audit docs + consistency audit
  clean (Backend Cycle 16).** `POST /api/products/{id}/rules-check`
  now 422s when a body `product_id` differs from the path id (match
  and absent both 200). The audit `action` filter is documented as
  exact-match on display strings ("Loan booked", not "loan_booked")
  in `backend/README.md` and the OpenAPI description. Consistency
  audit: no TODO/FIXME/XXX/HACK/print, no debug endpoint; one stale
  comment fixed ("no audit log" — the trail exists since Cycle 1).
  File DB untouched (md5 4d6f052b…); all live checks on `:memory:`.
- **Frontend toggle/markPayment test gap closed + WarningBox
  aria-label fix (Frontend Cycle 16).** The Cycle 14 gap is closed:
  4 new tests in `src/lib/store.test.ts` verify a 422 flips no local
  document/payment and sets the exact `actionError` banner, while a
  network failure still flips locally. The duplicative `aria-label`
  was removed from `WarningBox` (`role="alert"` + identical h2 risked
  double announcement), with a regression test. Clean build passed
  first try, 39 routes.
- **smoke.sh 28/28 PASS** (Frontend Cycle 16, exit 0, ports free).
- **Still open.** A live-browser pass over the book flow is still worth
  doing once; live lease terms still to be confirmed at immersion.
  Cycle 17 was planned as docs only (baseline labels, this §16); in the
  event it also did the frontend challenge-title alignment and the
  154/154 live E2E re-run — see §17.

## 17. Cycle 17 findings — E2E re-run 154/154, challenge-title alignment

Test counts unchanged from Cycle 16 — **Jest 127 passed (10 suites),
pytest 159 passed** — verified by the coordinator in Cycle 17.
OpenAPI unchanged: **89 operations across 71 paths**. Route count
still 39.

- **Backend live E2E re-run, 154/154, no regressions (Backend Cycle
  17).** All E2E flows re-verified live; no regressions found.
- **Frontend challenge-title alignment (Frontend Cycle 17).** Four
  pages now carry the exact DBE challenge titles as published on the
  portal — 01 "Trouble seen before a missed payment", 02 "Less waiting
  for a lending decision", 03 "Appraisals on current evidence" — with
  the portal questions on `/pilot`.
- **smoke.sh 28/28 PASS** (Cycle 17, exit 0, ports free).
- **Still open.** A live-browser pass over the book flow is still worth
  doing once; live lease terms still to be confirmed at immersion.
  Cycle 18 in the event also did the backend medium sweep and bug fix
  and the frontend final copy sweep — see §18.

## 18. Cycle 18 findings — medium sweep 160/160, orphaned follow-ups fixed, final copy sweep

Test counts are now **Jest 127 passed (10 suites), pytest 164 passed**
(159 → 164 in Cycle 18: `tests/test_cycle18.py`, 5 tests — follow-ups
404 on unknown parent; frontend 127/127 unchanged). OpenAPI unchanged:
**89 operations across 71 paths**. Route count still 39.

- **Backend medium sweep, 160/160, one real bug fixed (Backend Cycle 18).**
  Live HTTP sweep over uvicorn on `:memory:`: 160 checks across all 16
  endpoint groups, 160 pass, 0 fail after the fix. **Bug:** POST
  /api/follow-ups returned 201 for a nonexistent loan/application,
  creating orphaned follow-ups; it now 404s on an unknown parent.
  Live OpenAPI re-verified: 89 operations across 71 paths. File demo DB
  untouched (md5 4d6f052b…).
- **Frontend final copy sweep (Frontend Cycle 18).** One Challenge 01
  paraphrase fixed (`src/app/early-warning/page.tsx` — "catch trouble
  while there is still time to act" → exact portal title "trouble seen
  before a missed payment"); swept `src/**` for remaining paraphrases,
  none other named a challenge. Pilot page verified in dev: `/pilot`
  200 with all three exact portal questions in the served HTML.
  Jest 127/127, clean build passed first attempt, 39 routes.
- **smoke.sh 28/28 PASS** (Frontend Cycle 18, exit 0, ports free).
- **Docs 24bn / 4.97bn decision recorded (Docs Cycle 18).** Keep the
  hedged attribution; do not downgrade to "unverified — do not quote"
  — see `KAMA_SUBMISSION_NOTES.md` §1, turnaround-figures row.
- **Still open.** A live-browser pass over the book flow is still worth
  doing once; live lease terms still to be confirmed at immersion.
  Cycle 19 in the event also did the backend post-fix verification and
  the frontend note-creation hardening — see §19.

## 19. Cycle 19 findings — follow-ups 404 fix verified live, note-creation hardening

Test counts are now **Jest 136 passed (10 suites), pytest 164 passed**
(127 → 136 in Cycle 19: +9 frontend tests — note-creation 404 hardening;
backend 164 unchanged, no code changed). OpenAPI unchanged:
**89 operations across 71 paths**. Route count still 39.

- **Backend follow-ups 404 fix verified live, 25/25, no regressions
  (Backend Cycle 19).** Cycle 18's fix re-verified over HTTP against a
  `:memory:` DB: POST /api/follow-ups 404s on unknown `loan_id`, unknown
  `application_id`, one-bad-of-two, and both-unknown; 201s on known loan
  LN-2001 and known application ZT-1002; list filters (`loan_id`,
  `application_id`, both ANDed, unknown) all correct. The early-warning
  group re-ran end to end — watchlist, risk scores (LN-2004 90 High /
  LN-2002 50 Medium / LN-2003 15 Low / LN-2001 0 Low), alerts with
  acknowledge + acknowledged filters, scoring rules intact. Full pytest
  suite: **164 passed**. File demo DB untouched (md5 4d6f052b…).
- **Frontend note-creation audit + unknown-parent guard (Frontend Cycle
  19).** Audited every note caller in `src/**`: POST /api/follow-ups has
  no frontend caller; creation goes via POST /api/loans/{id}/notes and
  POST /api/applications/{id}/notes, both already showing the error in a
  `role="alert"` and keeping the typed text on rejection; read-only
  getFollowUps callers already fail soft. One real gap fixed:
  `addFollowUpNote` in `src/lib/store.tsx` now refuses an id not in
  loaded state up front (`{ok:false, "Loan/Application {id} not found —
  the note was not saved."}`, fetch never called) — previously the
  unreachable-only local fallback returned `{ok:true}` for an unknown
  id, saving nothing anywhere while the form cleared the typed text.
  Jest 136/136, tsc clean, clean build passed first try, 39 routes.
- **smoke.sh 28/28 PASS** (Frontend Cycle 19, exit 0, ports free).
- **Still open.** A live-browser pass over the book flow is still worth
  doing once; live lease terms still to be confirmed at immersion.
  Cycle 20 is docs only (baseline labels, this §19).

## 20. Cycle 20 findings — final E2E re-run 149/149, rehearsal green, no changes

Test counts unchanged from Cycle 19 — **Jest 136 passed (10 suites),
pytest 164 passed** — verified by the coordinator in Cycle 20.
OpenAPI unchanged: **89 operations across 71 paths**. Route count
still 39.

- **Backend final E2E re-run, 149/149 live checks, no regressions, no
  bugs fixed (Backend Cycle 20).** The full end-to-end re-run passed
  all 149 live checks; nothing regressed and no code was changed.
- **Frontend walkthrough rehearsal vs `:memory:`, all green, no source
  changes (Frontend Cycle 20).** The morning walkthrough rehearsed
  against the in-memory DB passed throughout; no source changes were
  made.
- **smoke.sh 28/28 PASS** (Cycle 20, exit 0, ports free).
- **Docs research re-check (Docs Cycle 21).** Kama portal re-fetched
  Dec 4, 2026 (same Dec 3, 20:54 UTC crawl): applications 26 Nov 2026
  – 7 Jan 2027, Track 1A / 1B / Track 2, 21 challenges across
  8 enterprises, exact DBE challenge titles and portal questions
  unchanged; Dec 2026 DBE reporting searched again — no new NPL
  figure, leadership change, rate announcement, or core-banking news
  since Dec 3. Nothing new; Blueprint §0 unchanged.
- **Still open.** A live-browser pass over the book flow is still worth
  doing once; live lease terms still to be confirmed at immersion.
  Cycle 21 was planned as docs only (baseline labels, this §20); in the
  event it also did the backend validation-bug fixes, the frontend link
  audit + a11y fixes, and the docs research re-check — see §21.

## 21. Cycle 21 findings — 5 validation bugs fixed, link audit + a11y fixes, docs re-check

Test counts are now **Jest 136 passed (10 suites), pytest 179 passed**
(164 → 179 in Cycle 21: backend +15 tests — 5 validation bugs fixed;
frontend 136/136 unchanged). OpenAPI unchanged: **89 operations across
71 paths**. Route count still 39.

- **Backend validation sweep, 167/167, 5 real bugs fixed (Backend Cycle
  21).** Live sweep 167/167 checks passed after the fixes. The five:
  borrower duplicate now 409s; PATCH on application status now 400s;
  down payment above the requested amount now 422s; zero-principal
  booking now 422s; appraisal re-complete is now idempotent. Full E2E
  re-run **126/126**. File demo DB untouched (md5 4d6f052b…).
- **Frontend link audit + a11y fixes (Frontend Cycle 21).** Link audit:
  **110 hrefs, all 200.** Accessibility: `<dt>`/`<dd>` pairs wrapped in
  `<dl>` in 9 spots; `aria-pressed` added on the loan-book filters.
  Jest 136/136, clean build passed, 39 routes.
- **Docs research re-check + wholesale watch item (Docs Cycle 21).**
  Kama portal re-fetched Dec 4, 2026 (same Dec 3, 20:54 UTC crawl):
  applications 26 Nov 2026 – 7 Jan 2027, Track 1A / 1B / Track 2,
  21 challenges across 8 enterprises, exact DBE challenge titles and
  portal questions unchanged; Dec 2026 DBE reporting searched again —
  no new NPL figure, leadership change, rate announcement, or
  core-banking news since Dec 3. Nothing new; Blueprint §0 unchanged.
  New hedged watch item added to README.md and
  `KAMA_SUBMISSION_NOTES.md` §7 (coordinator decision): DBE is preparing
  a shift toward indirect (wholesale) lending (Dawan, Oct 24, 2026,
  corroborated by DBE's Sep 6, 2026 Wholesale (Apex) tender) — framework
  unpublished, no timetable — with an immersion question on whether the
  pilot covers direct lending, wholesale oversight, or both.
- **smoke.sh 28/28 PASS** (Cycle 21, exit 0, ports free).
- **Open questions handed to Cycle 22 (docs).** Deleting an application
  with a booked loan orphans the loan (unblocked by design for now —
  needs a deliberate decision); linking an inactive product is allowed
  by the API. Both recorded in `KAMA_SUBMISSION_NOTES.md` §4 as
  production/immersion questions, hedged as open decisions — nothing
  added to Blueprint §0.
- **Still open.** A live-browser pass over the book flow is still worth
  doing once; live lease terms still to be confirmed at immersion.
  Cycle 22 was planned as docs only (baseline labels, this §21); in the
  event it also did the backend sizer/early-warning audit and the
  frontend duplicate-note fix — see §22.

## 22. Cycle 22 findings — sizer/early-warning audit clean, duplicate-note fix, docs baselines

Test counts are now **Jest 136 passed (10 suites), pytest 203 passed**
(179 → 203 in Cycle 22: backend +24 tests — sizer edge cases +
early-warning scoring audit; frontend 136/136 unchanged). OpenAPI
unchanged: **89 operations across 71 paths**. Route count still 39.

- **Backend sizer/early-warning audit, 149/149 live checks, no bugs
  found (Backend Cycle 22).** The sizer edge cases and early-warning
  scoring were audited live; all 149 checks passed, no bugs found.
  Full pytest suite: **203 passed**. File demo DB untouched
  (md5 4d6f052b…).
- **Frontend duplicate-note fix + `<dl>` visual check (Frontend Cycle
  22).** The loan detail page rendered a note twice; fixed with the
  `hideNotes` prop, so each note now shows once — see the new eyeball
  check in §4. The Cycle 21 `<dl>` conversions were verified rendering
  correctly. Jest 136/136, 39 routes.
- **Docs baselines + §4 open decisions (Docs Cycle 22).** Live baselines
  updated to Cycle 21 (pytest 179); MORNING_CHECKLIST.md now Cycle 22
  with a new §21 recording the Cycle 21 findings; the Cycle 21 backend
  open questions — deleting an application with a booked loan orphans
  the loan, and linking an inactive product is allowed — recorded in
  `KAMA_SUBMISSION_NOTES.md` §4 as production/immersion questions,
  hedged as open decisions; nothing added to Blueprint §0.
- **smoke.sh 28/28 PASS** (Cycle 22, exit 0, ports free).
- **Still open.** A live-browser pass over the book flow is still worth
  doing once (headless Chromium refuses to start in this environment —
  jsdom only so far); live lease terms still to be confirmed at
  immersion. Cycle 23 was planned as docs only (baseline labels, this
  §22); in the event it also did the backend disbursement/audit sweep and
  the frontend walkthrough rehearsal — see §23.

## 23. Cycle 23 findings — disbursement/audit sweep 100/100, 3 bugs fixed; walkthrough green, demo mode verified

Test counts are now **Jest 136 passed (10 suites), pytest 211 passed**
(203 → 211 in Cycle 23: backend +8 tests; frontend 136/136 unchanged).
OpenAPI unchanged: **89 operations across 71 paths**. Route count
still 39.

- **Backend disbursement/audit sweep, 100/100, 3 real bugs fixed
  (Backend Cycle 23).** The disbursement and audit-trail sweep passed
  100/100 live checks after the fixes. The three bugs: note audit
  entries; the application audit trail missing appraisal events; and
  the live `total_disbursed_etb`. Full pytest suite: **211 passed**.
  File demo DB untouched (md5 4d6f052b…).
- **Frontend full walkthrough rehearsal green + timeline duplicate-note
  fix + demo mode verified (Frontend Cycle 23).** The full walkthrough
  rehearsal passed throughout; the duplicate note in the audit timeline
  is fixed; demo mode verified (amber banner, seed data, no blank
  pages). Jest 136/136, 39 routes.
- **Docs baselines + §4 eyeball check (Docs Cycle 23).** Live baselines
  updated to Cycle 22 (pytest 203); MORNING_CHECKLIST.md now Cycle 23
  with a new §22 recording the Cycle 22 findings; new §4 eyeball check
  added — loan-detail notes shown once (see §4).
- **smoke.sh 28/28 PASS** (Cycle 23, exit 0, ports free).
- **Disbursed-figure distinction (Cycle 23 backend, pinned here for the
  docs).** The live `total_disbursed_etb` is cash actually disbursed —
  ETB 600,000 at seed (LN-2001's first tranche only) — while the static
  `total_disbursed` (ETB 5,400,000) is booked principal. The
  ETB 4,300,000 portfolio total in §2 is likewise booked principal (the
  sum of the four financed principals), not cash disbursed.
  `KAMA_SUBMISSION_NOTES.md` §3 now says so on the LN-2001 line.
- **Still open.** A live-browser visual pass is still worth doing once
  (headless Chromium refuses to start in this environment — jsdom only
  so far); live lease terms still to be confirmed at immersion; the DBE
  wholesale-shift immersion question; Blueprint §0 team block needs
  Fita; open production decisions (delete-orphan, inactive-product
  linking, no-op submit audit gap). Cycle 24
  is docs only (baseline labels, this §23).

## 24. Cycle 24 findings — notifications gap fixed, CSV audit clean; disbursed total surfaced, timeline fix holds

Test counts are now **Jest 141 passed (10 suites), pytest 224 passed**
(211 → 224 in Cycle 24: backend +13 tests — notifications gap fixed;
frontend 136 → 141). OpenAPI unchanged: **89 operations across 71 paths**.
Route count still 39.

- **Backend notifications gap fixed + CSV exports audited clean
  (Backend Cycle 24).** Decisions, loan bookings and missed payments now
  create a notification live; +13 tests. CSV exports audited clean.
  Full pytest suite: **224 passed**. File demo DB untouched
  (md5 4d6f052b…).
- **Frontend disbursed total surfaced + timeline fix confirmed
  (Frontend Cycle 24).** The live disbursed total (cash actually
  disbursed) is now surfaced on the dashboard and reports, with cash vs
  booked principal labelled distinctly. The timeline fix is confirmed
  holding. Jest 141/141, 39 routes.
- **Docs baselines + disbursed-figure wording (Docs Cycle 24).** Live
  baselines updated to Cycle 23 (pytest 211); MORNING_CHECKLIST.md now
  Cycle 24 with a new §23 recording the Cycle 23 findings; the
  disbursed-figure wording fixed — live `total_disbursed_etb` is cash
  actually disbursed (ETB 600,000 at seed), static `total_disbursed`
  (ETB 5,400,000) is booked principal.
- **smoke.sh 28/28 PASS** (Cycle 24, exit 0, ports free).
- **Still open.** A live-browser visual pass is still worth doing once
  (headless Chromium refuses to start in this environment — jsdom only
  so far); live lease terms still to be confirmed at immersion; the DBE
  wholesale-shift immersion question; Blueprint §0 team block needs
  Fita; open production decisions (delete-orphan, inactive-product
  linking, no-op submit audit gap). Cycle 25
  was planned as docs only (baseline labels, this §24); in the event it
  also did the backend LTV-basis + affordability fixes, the frontend
  notifications wiring + 3 store fixes, and the docs baselines +
  notifications note — see §25.

## 25. Cycle 25 findings — LTV-basis + affordability fixes, notifications page wired, docs baselines

Test counts are now **Jest 154 passed (10 suites), pytest 246 passed**
(224 → 246 in Cycle 25: backend +22 tests — LTV-basis + affordability
fixes; frontend 141 → 154). OpenAPI unchanged: **89 operations across
71 paths**. Route count still 39.

- **Backend product-rules inconsistencies fixed + notifications audit
  clean (Backend Cycle 25).** Two product-rules inconsistencies fixed:
  the LTV basis mismatch, and affordability (payment ≤ 50% of monthly
  income) previously enforced nowhere. +22 tests. Notifications audited
  clean. Full pytest suite: **246 passed**. File demo DB untouched
  (md5 4d6f052b…).
- **Frontend notifications page wired + 3 store fixes (Frontend Cycle
  25).** Live notifications are now wired into the notifications page —
  unread badges, mark read / mark all read, demo-mode local
  notifications — and 3 store bugs were fixed. Jest 154/154, 39 routes.
- **Docs baselines + notifications note (Docs Cycle 25).** Live baselines
  updated to Cycle 24 (pytest 224, Jest 141); MORNING_CHECKLIST.md now
  Cycle 25 with a new §24 recording the Cycle 24 findings; a one-line
  notifications note added to `KAMA_SUBMISSION_NOTES.md` §4 (demo
  feature, not a production claim).
- **smoke.sh 28/28 PASS** (Cycle 25, exit 0, ports free).
- **Still open.** A live-browser visual pass is still worth doing once
  (headless Chromium refuses to start in this environment — jsdom only
  so far); live lease terms still to be confirmed at immersion; the DBE
  wholesale-shift immersion question; Blueprint §0 team block needs
  Fita; open production decisions (delete-orphan, inactive-product
  linking, fund LTV cap as ceiling?, no-op submit audit gap). Cycle 26 is docs only (baseline labels, this §25).

## 26. Cycle 26 findings — seeded-warnings audit clean, affordability warning renders live, docs baselines

Test counts are now **Jest 157 passed (10 suites), pytest 246 passed**
(154 → 157 in Cycle 26: frontend +3 tests — affordability warning;
backend 246 unchanged, no code changed). OpenAPI unchanged:
**89 operations across 71 paths**. Route count still 39.

- **Backend seeded-warnings audit + regression sweep, no bugs found
  (Backend Cycle 26).** All six seeded applications carry `warnings: []`
  — ZT-1001 holds, no WarningBox on its decision screen — and the
  72-check regression sweep passed with no bugs found. Full pytest
  suite: **246 passed**. File demo DB untouched
  (md5 4d6f052b…).
- **Frontend affordability warning renders live (Frontend Cycle 26).**
  The decision screen now warns live when the monthly payment exceeds
  the affordability cap: verified on a synthetic ZT-1007 at **72.0% of
  monthly income, above the 50% cap**, with the WarningBox rendering
  and the decision still advisory (warn, not block). ZT-1001 carries
  no warnings, so no box shows there. Notifications refresh confirmed
  without a reload. Jest 157/157, 39 routes.
- **Docs baselines + affordability note (Docs Cycle 26).** Live baselines
  updated to Cycle 25 (Jest 154, pytest 246); MORNING_CHECKLIST.md now
  Cycle 26 with a new §25 recording the Cycle 25 findings; a one-line
  affordability-warning note added to `KAMA_SUBMISSION_NOTES.md` §3
  (demo feature, not a production claim).
- **smoke.sh 28/28 PASS** (Cycle 26, exit 0, ports free).
- **Still open.** A live-browser visual pass is still worth doing once
  (headless Chromium refuses to start in this environment — jsdom only
  so far); live lease terms still to be confirmed at immersion; the DBE
  wholesale-shift immersion question; Blueprint §0 team block needs
  Fita; open production decisions (delete-orphan, inactive-product
  linking, fund LTV cap as ceiling?, no-op submit audit gap —
  deliberately left as-is, Cycle 27). Cycle 27 was planned as docs only
  (baseline labels, this §26); in the event it also did the backend
  285-check sweep + same-day audit-ordering fix and the frontend
  walkthrough + link audit — see §27.

## 27. Cycle 27 findings — final regression sweep 285/285, same-day audit ordering fixed, walkthrough clean

Test counts are now **Jest 157 passed (10 suites), pytest 257 passed**
(246 → 257 in Cycle 27: backend +11 tests — same-day audit ordering;
frontend 157/157 unchanged). OpenAPI unchanged: **89 operations across
71 paths**. Route count still 39.

- **Backend final regression sweep, 285/285, one real bug fixed
  (Backend Cycle 27).** The full live regression sweep passed 285/285
  checks after the fix (278/285 pre-fix), re-running the Cycle 8 approve,
  Cycle 9 decline, Cycle 12 product caps, Cycle 14 prior loans, Cycle 21
  validation highlights, Cycle 22 sizer edges, Cycle 23 disbursement
  state machine, Cycle 24 notifications and Cycle 25 rules-check
  behaviour — no regressions. **Bug fixed:** same-day audit entries had
  no stable newest-first order — `AuditEntry` carries only a date and
  ids are random uuids, so date-only sorting returned same-day entries
  in uuid order (an A, B, C insertion came back A, C, B, differently on
  a fresh DB). Fixed with no schema change: the append-only audit table's
  implicit SQLite `rowid` is the insertion sequence, and `list_audit`
  plus the application/loan audit merges now sort by (created_at, rowid),
  newest first, so same-day events interleave in true event order.
  Entry shape, API shape and OpenAPI unchanged. Full pytest suite:
  **257 passed**. File demo DB untouched (md5 4d6f052b…).
- **No-op submit deliberately left as-is (Backend Cycle 27, Cycle 23
  observation).** A no-op submit (status already "Ready to decide")
  writes no audit entry. A no-change submit is not an event — logging it
  would spam the trail on double-clicks and inflate "Application
  submitted" counts (Cycle 4 pins exactly one entry for a
  status-changing submit) — and it matches the Cycle 21 idempotent
  re-complete / Cycle 4 no-change PATCH precedent. Verified live (two
  no-op submits → 0 entries; New → Missing docs submit → exactly 1;
  submit on a Decided app → 0) and pinned in tests. It stays an open
  production decision only in the sense recorded in
  `KAMA_SUBMISSION_NOTES.md` §4; nothing to fix in the demo.
- **Frontend full walkthrough rehearsal clean, no source changes
  (Frontend Cycle 27).** Landing (exact DBE challenge titles in #2 →
  #3 → #1 order, no amber banner) → dashboard (portfolio
  ETB 4,300,000, disbursed cash ETB 600,000) → ZT-1001 (Ready to
  decide, `warnings: []`, no WarningBox) → real Approve click with a
  note → real book click → **LN-2005 booked live (ETB 900,000,
  ETB 11,082.87/month)** → loan book 5 loans / ETB 5,200,000 →
  LN-2004 Red (risk 90/100 High, two missed payments, follow-up note
  once with a named next action) → reports (cash ETB 600,000 vs booked
  ETB 5,400,000) → notifications (seed 4 total / 2 unread → 6 / 4 after
  approve + book) → pilot → settings. No real issue found. The Cycle
  24/25/26 confirmations all hold (disbursed display, notifications
  without reload, affordability warning on synthetic ZT-1007 at 72.0%
  above the 50% cap, rendered verbatim). Jest 157/157, 39 routes.
- **Link audit re-run: 110 hrefs, all 200** (Frontend Cycle 27) —
  identical to Cycle 21, zero dead, zero suspicious.
- **Docs baselines (Docs Cycle 28, this cycle).** Live baselines updated
  to Cycle 27 in all three docs (pytest 246 → 257, Jest 157 unchanged);
  MORNING_CHECKLIST.md now Cycle 28 with this §27 recording the Cycle 27
  findings; the same-day audit-ordering item is removed from the
  open-production-decisions lists in §23–§26 above and here (fixed in
  Cycle 27), and the no-op submit item is kept, marked deliberately left
  as-is (also noted in `KAMA_SUBMISSION_NOTES.md` §4).
- **smoke.sh 28/28 PASS** (Cycle 27, exit 0, ports free).
- **Still open.** A live-browser visual pass is still worth doing once
  (headless Chromium refuses to start in this environment — jsdom only
  so far); live lease terms still to be confirmed at immersion; the DBE
  wholesale-shift immersion question; Blueprint §0 team block needs
  Fita; open production decisions (delete-orphan, inactive-product
  linking, fund LTV cap as ceiling?, no-op submit audit gap —
  deliberately left as-is, Cycle 27). Cycle 28 was planned as docs only
  (baseline labels, this §27); in the event it also did the backend
  audit-ordering verification (167/167) and the frontend fallback-history
  sort fix — see §28.

## 28. Cycle 28 findings — audit-ordering fix verified 167/167, fallback history sort fixed, walkthrough clean

Test counts unchanged from Cycle 27 — **Jest 157 passed (10 suites),
pytest 257 passed** — verified by the coordinator in Cycle 28.
OpenAPI unchanged: **89 operations across 71 paths**. Route count
still 39.

- **Backend audit-ordering fix verified end to end, 167/167, no
  regressions (Backend Cycle 28).** Live verification of the Cycle 27
  fix over HTTP against a `:memory:` DB: **167/167 live checks, 0
  failed**. Full demo flow (create → submit → note → appraisal → docs
  → complete → decide → book → milestone → payment → note): app audit
  (11 entries) and loan audit (6 entries) both return exact
  reverse-insertion order, with appraisal / payment / milestone events
  interleaved in true event order, not grouped by source. Seed tie
  confirmed: AUD-SEED-02 before AUD-SEED-01; full seed order 02, 01,
  03, 04, 05. `/api/audit-log`: 22 entries newest-first; limit=1
  returns only the newest entry, limit=3 the 3 newest in order, default
  limit returns all 22; action filter exact-matches. Same flow on a
  second fresh server gave byte-identical order (determinism
  confirmed). No-op submit on a decided app still writes no audit
  entry — deliberate, left as-is. No regressions: Cycle 8 approve
  44/44, Cycle 9 decline + settings + rules-check 22/22, Cycle 12
  product caps 32/32, Cycle 14 prior loans 25/25. No backend bug found;
  no code changed. Full pytest suite: **257 passed**. File demo DB
  untouched (md5 4d6f052b…).
- **Frontend fallback File-history sort fixed + audit rendering
  verified + walkthrough clean (Frontend Cycle 28).** The Cycle 27
  audit-ordering fix verified rendering correctly live (`:memory:`
  only, jsdom post-hydration): the server trail `<ol>` on
  /applications/ZT-1007, /loans/LN-2005 and /loans/LN-2001 matched the
  API order exactly. **One real rendering bug fixed** (application
  detail page only): the fallback "File history (rebuilt in your
  browser)" sorted same-day events alphabetically by kind, so it showed
  Booking before Decision on ZT-1001 after the walkthrough approve →
  book, and Decision before Note on ZT-1007. It now sorts by date only
  (stable sort preserves the lifecycle construction order: application
  → appraisal → notes → decision → booking), matching the loan detail
  fallback; verified live after hot reload — Decision now precedes
  Booking. Observations left as-is: marking an already-Paid payment
  logs "Paid -> Paid" (backend), and the app audit excludes the Loan
  booked entry by backend design (entity_type=loan). Walkthrough
  re-run, all Cycle 27 figures hold: landing (exact DBE challenge
  titles #2 → #3 → #1, no amber banner) → dashboard (waiting 5,
  decisions ready 2, appraisals pending 1, at risk 2, portfolio
  ETB 4,300,000, disbursed cash ETB 600,000) → ZT-1001 (Ready to
  decide, ETB 1,200,000 / 300,000, ETB 11,083/mo, APR-01 Done, no
  WarningBox) → real Approve click with a note → real Book click →
  **LN-2005 booked live (ETB 900,000, ETB 11,082.87/month)** → loan
  book 5 loans / ETB 5,200,000 → LN-2004 Red (90/100 High, two missed
  payments, production-delay reason, follow-up note with a named next
  action, verbatim alert on /alerts) → reports (cash ETB 600,000 vs
  booked ETB 5,400,000) → notifications (6 total / 4 unread; NT-05
  approve + NT-06 book) → pilot → settings (USD 162). Jest 157/157,
  tsc clean, clean build passed first try, 39 routes.
- **Docs baselines + open-list cleanup (Docs Cycle 29, this cycle).**
  Live baselines updated to Cycle 28 in all three docs (pytest 257
  unchanged, Jest 157 unchanged); MORNING_CHECKLIST.md now Cycle 29
  with this §28 recording the Cycle 28 findings. No open-list changes
  needed: the same-day audit-ordering item was already removed in
  Cycle 28 (fixed in Cycle 27) and the no-op submit item stays, marked
  deliberately left as-is (also noted in `KAMA_SUBMISSION_NOTES.md`
  §4). Blueprint §0 unchanged. The §27 tail is corrected the same way
  Cycle 28 corrected §26's: Cycle 28 was planned as docs only but in
  fact also did the backend verification and the frontend fix above.
- **smoke.sh 28/28 PASS** (Cycle 28, exit 0, ports free).
- **Still open.** A live-browser visual pass is still worth doing once
  (headless Chromium refuses to start in this environment — jsdom only
  so far); live lease terms still to be confirmed at immersion; the DBE
  wholesale-shift immersion question; Blueprint §0 team block needs
  Fita; open production decisions (delete-orphan, inactive-product
  linking, fund LTV cap as ceiling?, no-op submit audit gap —
  deliberately left as-is, Cycle 27). Cycle 29 is docs only (baseline
  labels, this §28).
