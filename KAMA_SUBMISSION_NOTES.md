# Kama Submission Notes — Zulu Fund (DBE, Track 1A)

One-stop sheet for the Kama Ethiopia Cohort 1 submission. Everything below
is taken from the project README (research accessed Dec 3, 2026) — nothing
here is a new fact. Where the README hedges, this sheet hedges the same way.
**Do not paste backend/API details into the submission** — keep it lean and
problem-first: lead with Challenge #2 (faster lending decisions), then
Challenge #3 (appraisals on current evidence), then Challenge #1 (early
warning before a missed payment), as one platform in that dependency order.

Key programme facts: Kama launched Nov 26, 2026 (EIH with ALX Africa);
applications **Nov 26, 2026 – Jan 7, 2027** via apply.kama.et; **8 of 41**
EIH-managed state enterprises, **21 challenges**; Zulu applies under
**Track 1A** for the Development Bank of Ethiopia. DBE's three published
challenges (portal, re-checked Dec 4, 2026): 01 "Trouble seen before a
missed payment", 02 "Less waiting for a lending decision", 03 "Appraisals
on current evidence" — the submission's #1 / #2 / #3 in that order.
Journey: selection →
**4-week immersion** → **12-week pilot** → **3 months commercialisation**.
**One application per team per cycle.** No application or participation fee
is reported, and the programme takes no equity for participation.

---

## 0. Kama Blueprint — one-page submission outline

One page, problem-first, in this order. Every line below is drawn from
§1–§2 — no new facts, no backend detail, no DBE endorsement claimed.
Keep each block to 2–4 lines; the pilot detail lives in §2, not on the
page. Header: **Zulu Tech PLC — Track 1A, Development Bank of Ethiopia;
applications close Jan 7, 2027; one application per team per cycle.**

### 1. Problem — lead #2, then #3, then #1

- **#2 — Faster lending decisions.** Demand is not the constraint: DBE
  could not meet ETB 180 billion of loan requests, including from SMEs
  (Addis Fortune, Sep 2024). The problem is safe throughput — deciding
  faster without repeating 2020. No published current processing SLA:
  an older guide put a well-prepared file at 1–3 months, current guides
  say a few months; measuring the real baseline is an immersion task,
  not something to assume.
- **#3 — Appraisals on current evidence.** Appraisal quality is a known
  driver of default (AADFI/DBE workshop; Addis Ababa University theses):
  wrong assumptions and unreliable data in appraisal. Evidence goes
  stale — a comparable from a year ago is not current evidence. (The
  demo's 6-month staleness flag is an illustration of "current evidence",
  not DBE's method — say so if the demo is mentioned.)
- **#1 — Early warning before a missed payment.** DBE cut its
  non-performing-loan ratio from 57.6% in 2020 to 6.5% by September 2024
  (ENA), below the National Bank of Ethiopia's 15% ceiling — and the
  platform exists to protect that turnaround. One Dec 2026 report put
  the ratio at 13.4% — single source, cite only in that form. The root
  cause to name: failure to recognise early-warning signals when flagged
  by monitoring reports.

### 2. One-platform solution

- One flow, in the dependency order of the problems: application →
  instant sizer plus document-completeness check → appraisal-freshness
  check → committee-ready decision → staged disbursement against
  verified milestones → weekly scoring with a Green / Amber / Red
  watchlist and a named next action, owner and date on every at-risk
  loan.
- The officer and the loan committee keep full authority: the system
  never decides alone, and approval is blocked until the appraisal is
  done.
- Proof, honestly framed: a working demo of the full flow exists, on
  fictional data — it proves the workflow, not the ticket size (demo
  loans are SME/lease scale; real DBE project lending averages ~ETB 24
  million outstanding per borrower).
- Integration, not replacement: the platform works with DBE's reported
  move to online project monitoring (single source — cite as reported,
  not confirmed) and does not propose replacing the core banking system.

### 3. Business model

- Institutional, not consumer: annual licence, per-loan fee, or blended
  — a proposal, to be agreed with DBE at commercialisation. No consumer
  price list.
- EIH's $10 million is equity — not a grant, not a loan — for startups
  that pass the programme, with no amount set aside per enterprise and
  no standard amount or equity percentage published. It is a separate
  conversation from pilot funding, which is released on verified
  milestones. Selection guarantees neither funding, nor a purchase
  contract, nor adoption. The programme itself takes no equity for
  participation.

### 4. Market

- Ethiopia has roughly 2 million MSMEs; only 1.9% of small enterprises
  access bank loans or credit lines (UNDP / NBE, 2021). The reported
  national SME finance gap of about ETB 2.6 trillion is an estimate, not
  an audited figure — say so if used.
- DBE scale, audited FY2024: total assets ETB 182.1 billion, loans and
  advances ETB 89 billion, total equity ETB 39.8 billion, paid-up
  capital ETB 28.5 billion, profit before tax ETB 5.3 billion.
- Why DBE first, why lease: lease approvals rose from ETB 900 million
  before the reforms to ETB 27 billion in FY 2023/24 (ENA) — the growth
  channel, and machinery-as-security answers the collateral constraint
  (land is state-owned; promoters hold leasehold rights, not freehold
  title). DBE has ~100 branches.

### 5. 12-week pilot + metrics (full detail in §2)

- 4-week immersion first: shadow officers and appraisers, map the real
  process end to end, agree baselines, freeze the pilot scope in writing
  with DBE. Then, one branch or one product line (lease is the natural
  slice): Phase A weeks 1–4 historical back-test; Phase B weeks 5–8
  live shadow mode, system makes no decision; Phase C weeks 9–12 live
  assist on new applications, officer sign-off on every decision.
- Metrics, all against the immersion baseline: median days from complete
  application to committee-ready decision; % of decisions using
  comparables no more than 6 months old; % of eventual first missed
  payments flagged at least 30 days earlier; % of the active book scored
  weekly; % of at-risk loans with a named next action, owner and date;
  officer minutes per application; % of applications complete at first
  submission.
- Go / no-go (proposed — thresholds to be agreed with DBE at immersion,
  not asserted now): GO if median decision time falls, at least 70% of
  eventual first missed payments were flagged at least 30 days earlier
  with a false-positive rate DBE accepts in writing, at least 80% of
  decisions use comparables no more than 6 months old, and 100% of
  at-risk loans have a named next action, owner and date. NO-GO (or a
  4-week extension, by agreement) if the back-test shows no usable lead
  time, officers override the scores in most cases for reasons the data
  supports, or data extraction cannot be completed inside Phase A. A
  no-go is a finding, not a failure.

### 6. Data ask

- Anonymised application, decision, appraisal and repayment history
  (12–24 months); current product, rate, equity and collateral rules;
  branch list and volumes. No customer PII in the first pass; DBE data
  stays with DBE (on-premise or sandbox deployment).

### 7. Risks & mitigations

- Paper / manual records — data quality and extraction time are the
  biggest schedule risk. Mitigation: build on synthetic data first,
  anonymised data second; week-4 checkpoint.
- Branch variation — the pilot branch may not represent the network.
  Mitigation: pilot scope agreed in writing; do not generalise from one
  branch.
- Rules move — the Jan 2025 repricing is the precedent, and the NBE
  deregulated lending rates in Jan 2026. Mitigation: confirm live rates,
  equity and collateral rules at immersion; design for change.
- Leadership churn — three presidents since 2020. Mitigation: re-confirm
  the sponsor at immersion.
- NPL sensitivity — frame as protecting the turnaround, never as an
  accusation.
- Scope creep into core banking — integrate with the reported
  online-monitoring upgrade (itself single-source); do not propose
  replacing the core.
- FX and inflation — ETB ~162 per USD on Dec 3, 2026, and it moves;
  double-digit inflation moves project costs, which is another reason
  appraisals go stale. Quote no FX figure as current.
- Wholesale shift — DBE is preparing a framework to move toward
  indirect (wholesale) lending through banks and other financial
  institutions (Dawan, Oct 24, 2026; DBE tender for a Wholesale (Apex)
  Development Finance Framework, Fortune, Sep 6, 2026, under the World
  Bank ADELE project). Framework unpublished, no timetable. Mitigation:
  ask at immersion whether the pilot covers direct lending, wholesale
  oversight of intermediaries, or both; the platform's early-warning
  and appraisal-evidence value transfers to supervising intermediary
  portfolios if DBE goes wholesale-only. Do not claim the shift in the
  submission.

### 8. Team

- One short paragraph: who builds and runs the pilot, roles only — fill
  from Zulu Tech PLC's own record. Name the pilot lead and the DBE
  counterpart role (agreed at immersion, §2). Do not add advisers,
  partners or DBE staff unless confirmed, and do not claim any DBE
  endorsement.

**What stays out of the one-pager:** any backend or API detail, demo loan
maths, per-loan demo figures, any live rate / equity floor / FX figure
quoted as current, and every item in §1's do-not-claim table.

---

## 1. What to claim — and what NOT to claim

### Claim (with the exact wording to use)

- **The turnaround, protected — not a bank already fixed.** "DBE cut its
  non-performing-loan ratio from 57.6% in 2020 to 6.5% by September 2024
  (ENA), below the National Bank of Ethiopia's 15% ceiling — and Zulu Fund
  exists to protect that turnaround, by catching risk before the first
  missed payment."
- **Scale, audited figures only.** "Audited FY2024: total assets ETB 182.1
  billion, loans and advances ETB 89 billion, total equity ETB 39.8
  billion, paid-up capital ETB 28.5 billion, profit before tax ETB 5.3
  billion." (Aksion, audited FY2024.) Quote the audited **equity ETB 39.8
  billion** — not the ~ETB 38 billion or ~ETB 40 billion headline figures
  from other profiles.
- **Demand is not the constraint.** "DBE could not meet ETB 180 billion of
  loan requests, including from SMEs (Addis Fortune, Sep 2024). The problem
  is safe throughput: deciding faster without repeating 2020."
- **The SME gap.** "Ethiopia has roughly 2 million MSMEs; only 1.9% of
  small enterprises access bank loans or credit lines (UNDP / NBE, 2021)."
  The reported national SME finance gap of about ETB 2.6 trillion is an
  **estimate, not an audited figure** — say so if you use it.
- **Lease is the growth channel.** "Lease approvals rose from ETB 900
  million before the reforms to ETB 27 billion in FY 2023/24 (ENA)."
  (Addis Fortune's Sep 2024 figure is ETB 24 billion — sources differ
  slightly; quote the ENA figure and do not present the two as one fact.)
- **The $10 million, stated carefully.** "EIH has said it will invest $10
  million as equity — not a grant, not a loan — in startups that pass the
  programme, with no amount set aside per enterprise and no standard amount
  or equity percentage published." And: "Selection guarantees neither
  funding, nor a purchase contract, nor adoption. Pilot funding is released
  on verified milestones."
- **Selection criteria (per EIH CEO Brook Taye, via Capital).**
  "Problem–solution fit, technical and commercial feasibility, scalability,
  and readiness to serve customers beyond the initial state enterprise —
  not company size or current revenue." No scoring weights have been
  published — **do not quote any**.

### Do NOT claim — single-source or unresolved items, with the hedged wording

| Item | Do NOT say | Say instead (or say nothing) |
| --- | --- | --- |
| **NPL 13.4%** (Dec 2026) | "DBE's NPL ratio is 13.4%" | "One Dec 2026 report put the ratio at 13.4%." Single source (Addis Fortune, Dec 3, 2026; site refuses direct fetches). A July 2026 piece quoting a "7.8% to 13.4%" band attributes the data to the same Addis Fortune tracking — same origin, **not** independent corroboration. |
| **Core upgrade / online monitoring** | "DBE is upgrading its core banking system and introducing online project monitoring" (as confirmed fact) | "DBE is reported to be upgrading its core banking system and introducing online project monitoring (Addis Fortune, Dec 3, 2026)." Single source — cite as reported, not confirmed. Do **not** merge this with the separate, undated item that DBE "also upgraded their core banking to Temenos' T24" — that is a different, past-tense claim. Zulu Fund integrates with the reported monitoring shift; it does not propose replacing the core. |
| **Live rates** | Any current DBE rate (e.g. "manufacturing pays 18%") | Quote **no** live rate. The published band is 7–13% (DBE's own site), but Jan 2025 press reporting put agriculture at 13% and manufacturing at 18% from Jan 1, 2025, and the NBE fully deregulated lending rates in Jan 2026 (Directive No. NBE/INT/13/2026, effective Jan 9, 2026). Shega (May 2026) reports DBE's official range has risen to 18%. Wording: "Rates are confirmed with DBE at immersion; the demo uses the published 7–13% band as illustrative parameters only." |
| **Equity floor** | "DBE requires 30% equity" or "the floor is 20%" | "Current guides put the promoter's equity contribution at typically 20–30% of total project cost, varying by risk and sector; the 30% minimum is the older policy wording. The project-loan floor in Revised Credit Policy CP/002/2022 is not public — confirm it at immersion before quoting any equity figure." |
| **Leadership spelling** | "Esayas Kassa" (bare, or copied from Wikipedia) | "**Essayas Kassa (PhD), president since Dec 13, 2025**" (Brook Taye, EIH CEO, became board chair the same day). Some outlets spell it "Esayas Kassa". Wikipedia still lists Yohannes Ayalew — it is stale, do not use it. Sequence since 2020: Yohannes Ayalew (Sep 2020 – mid-2024), Emebet Melese (Oct 2024 – Dec 2025), Essayas Kassa (since Dec 13, 2025). Re-confirm the sponsor at immersion — leadership churn is a live risk. |
| **FX** | Any FX figure as current | Do not quote any FX figure in the submission as current. The demo rate (1 USD = 162 ETB) is fixed and demo-only; the market rate was ~ETB 162 per USD on Dec 3, 2026 and it moves. |
| **Deposits** | "DBE has ETB 160 billion in deposits" | Do not quote the 160 billion figure as customer deposits. Audited FY2024 customer deposits are ETB 0.63 billion; the NBE's March 2026 Financial Stability Report puts DBE deposits at ETB 0.8 billion (June 2025). The figures measure different things. |
| **Time commitment** | "20 hours a week" or "full-time" | **Unresolved in public sources** — one guide reports a 20-hour-a-week minimum during immersion, another reports full-time participation during immersion, piloting and commercialisation. Quote neither; confirm on the portal / with Kama before submitting. |
| **Kama timeline** | "Demo Day is Sep 2027" (as portal-verified) | Reported timeline only (MEA Tech Watch, Nov 27, 2026): selection/onboarding Dec 2026, immersion Jan 2027, pilot Mar–May 2027, commercialisation Jun–Aug 2027, Demo Day Sep 2027. The month-by-month timeline was not visible in the portal text fetched Dec 3 — treat as reported, not portal-verified. |
| **NPL 7.8%** | "NPLs are 7.8%" (bare) | Always with its date: "7.8% (June 2024)". The 6.5% figure is Sep 2024 (ENA). |
| **Turnaround figures — source-pinned Cycle 9** | Quote any of these as established fact | **Collections:** Banks in Ethiopia's DBE profile reports loan collection of ETB 24 billion in FY 2024/25, 5% above target — single secondary source; say only in that attributed form, never as an audited fact. **Injection — CORRECTED:** do not quote a "28.5 billion injection". The May 2020 Council of Ministers decision added ETB 21 billion (ETB 21.02 billion in the audited 2020/21 annual report) and raised authorised capital TO ETB 28.5 billion. **Bonds:** Addis Fortune (2024) reported "about ETB 39.04 billion" raised from mandatory bond sales over three years — single source, keep the "about". **Write-off:** Banks in Ethiopia's DBE profile reports a ETB 4.97 billion write-off of unrecoverable agricultural loans in June 2024 — single secondary source; say only in that attributed form. Full sources in README.md. **Decision, Cycle 18 (Dec 4, 2026) — keep the hedged attribution; do not downgrade to "unverified — do not quote".** Both figures are plausibility-checked against independent context: H1 FY2024/25 collections of ETB 11.29 billion (Addis Fortune, Mar 2025) are consistent with a ~ETB 24 billion full year, and the June 2024 parliamentary NPL book of ETB 6.8 billion is consistent with a ETB 4.97 billion write-off. Each figure stays attributed to its single source (Banks in Ethiopia DBE profile) in the docs, and neither appears in Blueprint §0 or on any user-facing page, so the submission carries no risk from them. This decision changes only if a contradicting audited figure appears, or Fita decides otherwise. |

### Also do not claim

- **No DBE automated early-warning / AI appraisal system exists.** No public
  evidence was found of one — but verify in immersion, because internal
  tools may exist that are not public. Frame the gap as the one Kama's DBE
  challenges name, not as a proven absence.
- **No current processing SLA.** Project finance took 1–3 months for a
  well-prepared file under the older guide; current guides say a few
  months, longer for complex proposals. Measuring the real baseline is an
  immersion task, not something to assume.
- **Tourism as a priority sector.** It appears in some profiles and in the
  interest-free channel; treat as secondary until confirmed with DBE.
- **The demo's simplifications as DBE's rules.** The income-based
  affordability rule (payment ≤ 50% of monthly income) is a demo proxy —
  DBE appraises project cash flow, market and technical viability.
  Comparable-sales appraisal with a 6-month staleness flag is the demo's
  illustration of "current evidence", not DBE's method. Demo loans are
  ETB 490,000–2,000,000 (applications) / ETB 900,000–1,400,000 (loans,
  financed principals — requested amount minus down payment: LN-2001
  ETB 1,100,000, LN-2002 ETB 900,000, LN-2003 ETB 1,400,000, LN-2004
  ETB 900,000 historical) —
  SME/lease scale; real DBE project lending averages ~ETB 24 million
  outstanding per borrower. The demo proves the workflow, not the ticket
  size.

---

## 2. Pilot plan summary (4 + 12 weeks, then 3 months)

### Immersion — weeks 1–4 (inside DBE's credit, appraisal and recovery teams, one or two branches plus head office)

- **Week 1:** Shadow officers and appraisers, sit in on live files, agree
  the named DBE counterpart in each team.
- **Week 2:** Map the real process end to end (screening → due diligence →
  appraisal → committee → disbursement → monitoring → rehabilitation) and
  log where files actually wait.
- **Week 3:** Agree baselines for decision times, appraisal ages and
  watchlist practice; confirm the live rates, equity and collateral rules
  (nothing quoted from published bands); agree the data ask and access route.
- **Week 4:** Freeze the pilot scope in writing with DBE — branch / product
  line, metric definitions, and the go / no-go thresholds for week 12.
  Build on synthetic data first, anonymised data second.
- **Output:** a workflow map, agreed baselines, and a signed-off pilot scope.

### Pilot — weeks 1–12, one branch or one product line (lease is the natural slice: high volume, clear milestones, machinery as security)

- **Phase A (weeks 1–4): historical back-test.** DBE provides the anonymised
  12–24 month repayment history and confirms what counts as a "first missed
  payment". Zulu runs the early-warning rules over that history, scoring
  every loan weekly as the system would have. Measure lead time (days
  between first flag and first missed payment) and the false-positive rate.
  Week 4 checkpoint: back-test report shared with DBE; rules tuned once, in
  writing. Success looks like: a back-test covering at least 12 months,
  with a measured lead time and false-positive rate, and DBE agreeing the
  flag definitions.
- **Phase B (weeks 5–8): live shadow mode.** Officers work normally and see
  Zulu Fund scores alongside their own process, logging every case where
  they disagree with a score or a flag. Zulu Fund makes no decision. Weekly
  1-hour review of every disagreement with the DBE counterpart; a written
  log of what changed. Week 8 checkpoint: shadow report — agreement rate
  between officers and the system, and the top three causes of disagreement
  fixed or explicitly deferred. Success looks like: officers using the
  scores daily without extra process steps, and disagreements falling week
  on week.
- **Phase C (weeks 9–12): live assist on new applications** (sizer, document
  completeness, appraisal freshness) with officer sign-off on every
  decision — Zulu Fund never decides alone. Officers run new applications
  through the sizer and checklist; the loan committee keeps full authority.
  Zulu: daily support in the pilot branch, same-day fixes for blocking
  issues, weekly metric review. Week 12: go / no-go review against the
  thresholds agreed at immersion.

### Go / no-go criteria (proposed — thresholds to be agreed with DBE at immersion, not asserted now)

**GO** if (a) median days from complete application to committee-ready
decision falls against the immersion baseline; (b) at least **70%** of
eventual first missed payments in the back-test were flagged at least
**30 days** earlier, with a false-positive rate DBE accepts in writing;
(c) at least **80%** of decisions in Phase C use comparables no more than
**6 months** old; (d) **100%** of at-risk loans in the pilot slice have a
named next action, owner and date; (e) officers report the tool saves time
rather than adding steps.

**NO-GO** (or extend by 4 weeks, by agreement) if the back-test shows no
usable lead time, if officers override the scores in most cases for reasons
the data supports, or if data extraction cannot be completed inside Phase A.
**A no-go is a finding, not a failure:** the report says what was learned
and what would have to change.

**Metrics** (all measured against the immersion baseline): median days from
complete application to committee-ready decision; % of decisions using
comparables no more than 6 months old; % of eventual first missed payments
flagged at least 30 days earlier; % of the active book scored weekly; % of
at-risk loans with a named next action, owner and date; officer minutes per
application spent chasing documents and looking up status; % of applications
complete at first submission.

**Data ask:** anonymised application, decision, appraisal and repayment
history (12–24 months); current product, rate, equity and collateral rules;
branch list and volumes. No customer PII in the first pass; DBE data stays
with DBE (on-premise or sandbox deployment); nothing in the demo touches
real data.

**Risks to name in the submission:** paper / manual records (data quality
and extraction time are the biggest schedule risk); branch variation (the
pilot branch may not represent the network); rules move (the Jan 2025
repricing is the precedent — confirm rates at immersion and design for
change); leadership churn (three presidents since 2020 — re-confirm the
sponsor at immersion); NPL sensitivity (frame as protecting the turnaround,
never as an accusation); scope creep into core banking (integrate with the
reported online-monitoring upgrade — itself single-source — do not propose
replacing it); FX and inflation (ETB ~162 per USD on Dec 3, 2026, and
double-digit inflation moves project costs — another reason appraisals go
stale).

### Commercialisation — 3 months after the pilot

DBE as first customer. If the week-12 review is a **GO**: month 1 — agree
the rollout (which branches and sectors, in what order), the commercial
model (annual licence, per-loan fee, or blended — as on `/pilot`), and the
data-migration and hosting route (on-premise or sandbox, DBE data stays
with DBE); month 2 — train the rollout branches' officers, appraisers and
recovery staff, and migrate the pilot configuration (product rules, rate
tables, flag thresholds) to live DBE rules; month 3 — go live branch by
branch with Zulu support on site, and prepare the Kama Demo Day
presentation (reported for Sep 2027). If the review is a **NO-GO**, the
same three months are used to report findings to DBE and Kama, fix what the
pilot showed was wrong, and agree whether a second, narrower pilot is
worthwhile. EIH equity is a separate conversation, not the pilot's funding,
and selection guarantees neither funding, nor a purchase contract, nor
adoption.

---

## 3. Demo walkthrough (what to show, in order)

Run: backend on http://localhost:8000, frontend on http://localhost:3000.
If the backend is not running, the UI falls back to local demo data and
shows an amber banner saying so. All people, projects, amounts and payments
are fictional demo data.

**The full flow (6 steps):** Dashboard (`/`) → Officer queue
(`/applications`) → Application detail (`/applications/[id]`, with the
instant loan sizer, document checklist, product rules and decision
workflow) → Appraisals (`/appraisals`, comparables with the >6-month stale
flag) → Decision (Approve / Request more info / Decline, always with a
written note; **approval is blocked until the linked appraisal is Done**)
→ Book as a loan → Loan book & early warning (`/loan-book`: payment
schedule, mark Paid / Missed, Green / Amber / Red watchlist, follow-up note
with a named next action on every at-risk loan).

**Decision warnings (Cycle 10, demo feature):** on the application
detail page, once the linked appraisal is Done, the system shows an
amber advisory warning if the appraised value is below the requested
amount, or if the financed LTV against the appraised value exceeds the
product cap (80% for a project loan). The warning flags the mismatch
for the officer — it does not block the decision, and the officer and
the loan committee still decide. It is a warning display, not an
automated control: nothing in the decide / book flow enforces the cap.
(Cycle 11: warning figures are formatted with thousands separators,
e.g. "ETB 800,000", and the follow-ups list filter is enforced
server-side. Cycle 12: applications can be linked to a loan product;
the warning then uses the linked product's LTV cap, otherwise the
fund cap. Cycle 25: the decision screen also warns when the monthly
payment exceeds the affordability cap, alongside the LTV warnings —
advisory only, it does not block the decision.)

### Best application to show — Abebe Tesfaye (ZT-1001)

- Teff flour mill (agro-processing), Bole, Addis Ababa. Requested
  ETB 1,200,000, down payment ETB 300,000 — financed principal
  ETB 900,000 — 15 years at 12% (demo rate),
  1-year grace, staged milestones: site prepared → machinery installed →
  production started. Post-grace payment ETB 11,083/month (ETB 9,000/month
  interest-only during the grace year).
- **Why him:** documents complete (all five), appraisal APR-01 Done, status
  "Ready to decide". He is a repeat borrower already repaying loan LN-2002
  apart from one delayed payment — the officer note points back at the loan
  book before any decision, which is the top-up story.
- **Show:** the sizer (amount, down payment, rate, term, extra payment →
  monthly payment, total interest, total cost, LTV, affordability; compare
  3 scenarios; amortisation table + yearly summary), then Approve with a
  written note, then book it as a loan.

### Best loan to show — Hanna Girma (LN-2004, Red)

- Garment workshop (manufacturing), CMC, Addis Ababa. ETB 900,000, 12 years
  at 12% (demo rate), 1-year grace. Post-grace payment ETB 12,310/month
  (ETB 9,000/month interest-only during the grace year). **Two missed payments** and a reported
  income drop — Red watchlist. Her new application ZT-1002 (ETB 880,000)
  is "Missing docs" and its officer note says to review LN-2004 before any
  decision.
- **Show:** the watchlist rule (1 missed → Amber, 2+ → Red), the reasons
  (missed payment, income drop entered manually, production delay on the
  financed project), the follow-up note with a named next action, and the
  alert "Two missed payments — loan is Red. Income drop reported; schedule
  a repayment conversation."
- **Contrast with:** Meron Tadesse (LN-2001, Green — the one already-approved
  application, ZT-1006: requested ETB 1,500,000, down payment ETB 400,000,
  financed principal ETB 1,100,000, post-grace payment ETB 13,546/month
  — ETB 11,000/month interest-only during the grace year — staged
  disbursement in 3 tranches of ETB 600,000 + ETB 300,000 + ETB 200,000,
  only the first ETB 600,000 disbursed so far — cash actually disbursed,
  i.e. the live `total_disbursed_etb` (ETB 600,000 at seed); the
  ETB 4,300,000 portfolio total is booked principal, not cash disbursed)
  and Selam Bekele (LN-2003, ETB 1,400,000, post-grace payment
  ETB 14,664/month — ETB 12,833/month interest-only during the grace year —
  clean record, no missed payments).

### The demo story (coherent on purpose)

Six applications and four loans, one portfolio. Three applicants are repeat
borrowers already repaying a loan — Abebe (LN-2002, one delayed payment),
Hanna (LN-2004, Red), Selam (LN-2003, clean) — and their new requests are
top-ups. Meron (ZT-1006) is the one already-approved application, and her
loan (LN-2001) is Green. The other two applications: Dawit Alemu (ZT-1003,
irrigated wheat farm, Adama, ETB 720,000, new, one document) and Yonas
Haile (ZT-1005, bakery equipment lease, Hawassa, ETB 490,000, new, no
documents yet, 13% demo rate, 15.5% equity — inside the demo lease limits).

**Demo scale (39 routes, verified Dec 3–4, 2026):** 6 public pages, 5
dashboards, 6 application routes (incl. `/documents` and `/sizer`),
3 product routes, 2 borrower routes, 4 appraisal routes, 4 loans &
payments routes, 9 monitoring & ops routes. Backend: **89 operations
across 71 paths** (FastAPI, verified live from the OpenAPI spec Dec 3–4,
2026). Tests, last verified Cycle 28, Dec 4, 2026: **Jest 157 passed,
pytest 257 passed**. Loan maths: standard amortising formula, Jest-tested — worked
example ETB 1,000,000 at 12% for 10 years → ETB 14,347.09/month.

---

## 4. What is demo vs production

**Demo (in this repo):** fictional data only; SQLite file store; no auth
(anyone can act as Officer / Borrower / Appraiser via the role switch);
the backend records an audit trail for decisions, payments and milestones,
shown on the application and loan detail pages; decisions, loan bookings
and missed payments also create a notification live in the demo (Cycle 24
backend fix — a demo feature, not a production claim), visible on
`/notifications`; ETB/USD toggle uses a labelled
demo rate of 1 USD = 162 ETB (fixed demo rate, not a live rate); no
document upload, credit-bureau check, bank/payment integration, or DBE
connection. The `localStorage` key `zulu-fund-demo-v2` is only a fallback
cache (an older `v1` cache is migrated in place on first load, not wiped).

**NOT included:** a live database, auth provider, payments, real customer
data, real property valuations, or any connection to a bank or to the
Development Bank of Ethiopia. Nothing here makes a real lending decision.

**Open production decisions (from the Cycle 21 backend work — decide at
immersion / production design, not demo claims):** deleting an application
that already has a booked loan currently leaves the loan without its
application (the loan is orphaned) — whether deletion should be blocked,
cascaded, or kept unblocked is a deliberate decision still to be made.
Separately, the API currently allows linking an application to an inactive
product — whether that should be rejected or kept is likewise undecided.
A no-op submit (status already "Ready to decide") writes no audit entry —
deliberately left as-is in Cycle 27: a no-change submit is not an event,
and logging it would spam the trail on double-clicks. Neither affects the
demo walkthrough or the submission.

**Next production steps (in order):** 1. PostgreSQL + SQLAlchemy + Alembic
(replace the store internals; keep the API shape and schemas unchanged).
2. Auth & roles — JWT/session auth, role-based permissions, audit log for
every decision and payment change. 3. Document upload + verification and
credit-bureau checks. 4. Bank/payment integration (e.g. Telebirr / Chapa)
behind the payment routes. 5. DBE connection — the pilot integration, once
the Kama pilot scope is agreed. 6. Automated end-to-end tests for the full
flow, and deletion of the demo seed before any real data is used.

---

*Sources: project README.md ("DBE research" section, public sources
accessed Dec 3, 2026). Prepared Dec 3, 2026 — Cycle 4 overnight iteration;
consistency-checked Dec 4, 2026 (Cycle 7): test counts added (Jest 89,
pytest 122, verified Cycle 6, re-verified Cycle 7), Cycle 6 build/server findings recorded in
the morning checklist. Cycle 8: Kama Blueprint one-page outline added (§0).
Cycle 9: test counts updated (pytest 122 → 124, verified from the Cycle 8
log); the four "reported" figures source-pinned — ETB 21 billion injection
correction (28.5 billion is the capital level reached), ETB 39.04 billion
bonds pinned to Addis Fortune 2024, ETB 24 billion collections and ETB 4.97
billion write-off pinned to the Banks in Ethiopia DBE profile as
single-secondary-source.*
Cycle 10: live test baselines corrected (pytest 124 → 127, Jest 89 → 90,
verified from the Cycle 9 log: backend test_cycle9.py added 3 tests,
frontend api.test.ts added 1 getFollowUps test); decision-warnings
paragraph added to §3; MORNING_CHECKLIST.md now Cycle 10 with a new §9
recording the Cycle 9 findings.
Cycle 11: live test baselines updated (pytest 127 → 134, Jest 90 → 101,
verified from the Cycle 10 log: backend test_cycle10.py, 7 tests;
frontend +11 tests, 8 suites); MORNING_CHECKLIST.md now Cycle 11 with a
new §10 recording the Cycle 10 findings (decision warnings end to end,
FollowUpNote nextAction root cause fixed, two leftovers to Cycle 11).
The §3 decision-warnings paragraph is unchanged: the Cycle 11 backend
leftovers (server-side follow-ups filter, formatted warning numbers)
are not yet confirmed, so they stay pending.
Cycle 12: live test baselines updated (pytest 134 → 139, Jest 101
unchanged, verified from the Cycle 11 log: backend test_cycle11.py,
5 tests; frontend 101/101, 8 suites); MORNING_CHECKLIST.md now Cycle 12
with a new §11 recording the Cycle 11 findings (follow-ups filter
server-side, formatted warning figures, other list filters swept and
all honoured, frontend live verification, smoke.sh 28/28 PASS, Kama §3
one-line update applied by the coordinator). The §3 decision-warnings
paragraph is unchanged on the Cycle 12 product link: no Cycle 12
backend/frontend report was available to confirm it, so the product-link
line stays pending for the coordinator.
Cycle 13: live test baselines updated (pytest 139 → 151, Jest 101 → 107,
verified from the Cycle 12 log: backend test_cycle12.py, 12 tests;
frontend +6 tests); MORNING_CHECKLIST.md now Cycle 13 with a new §12
recording the Cycle 12 findings (product-linked LTV caps — backend
product_id on create/PATCH, seeded links, warnings use the linked
product's cap; frontend dropdown + detail row; live verification ZT-1007
with PRD-PROJECT, ZT-1008 without, test apps deleted, DB back to 6).
The §3 decision-warnings paragraph's Cycle 12 product-link line is now
confirmed by the Cycle 12 backend/frontend reports, so it stays as
written.
Cycle 14: live test baselines updated (pytest 151 unchanged, Jest 107 → 108,
verified from the Cycle 13 log: frontend +1 test — edit-page product
selector / demo-seed link pin; backend 151 unchanged, no code changed,
regression sweep 339/339); MORNING_CHECKLIST.md now Cycle 14 with a
new §13 recording the Cycle 13 findings (backend regression sweep
339/339, frontend edit-page product selector + demo-seed links mirrored,
smoke.sh 28/28, headline ZT-1001 approve-works / book-422s bug being
fixed in Cycle 14) and a note in §2/§3 on the Abebe approve → book step.
Cycle 15: live test baselines updated (pytest 151 → 156, Jest 108 → 123,
verified from the Cycle 14 log: backend test_cycle14.py, 5 tests;
frontend +15 tests, 10 suites); MORNING_CHECKLIST.md now Cycle 15 with a
new §14 recording the Cycle 14 findings (prior-loan booking fix verified
live — ZT-1001 booked as LN-2005, ZT-1002 as LN-2006, true duplicate
still 422s; frontend fallbacks now unreachable-only, phantom-loan
masking gone; demo DB reset to seed) and the §2/§3 Abebe approve → book
note updated to confirmed working live.
Cycle 16: research re-checked Dec 4, 2026 (portal re-fetched;
Dec 2026 DBE reporting searched) — no material change to the submission
facts. Kama portal unchanged: applications 26 Nov 2026 – 7 Jan 2027,
Track 1A / 1B / Track 2, 21 challenges across 8 enterprises; the DBE
challenge titles are now retrieved in full (01 "Trouble seen before a
missed payment", 02 "Less waiting for a lending decision", 03 "Appraisals
on current evidence") and replace the Dec 3 note that they were not
retrievable — added to the key programme facts above and to README.md,
with the "machine value" wording in challenge 03 noted there. No new
DBE NPL figure, leadership change, or rate announcement found since
Dec 3; the one new DBE item is the Dec 1, 2026 lifting of the ban on
renting leased farm machinery to third parties (Addis Fortune, Dec 1,
2026, indexed text — site blocks direct fetches), noted in the README
lease paragraph. Blueprint §0 unchanged — nothing in the re-check
corrects a fact there. Test baselines unchanged (Jest 123, pytest 156,
verified Cycle 15); the "last verified Cycle 14" labels in README.md,
§3 below and MORNING_CHECKLIST.md §6 now read Cycle 15.
MORNING_CHECKLIST.md now Cycle 16 with a new §15 recording the Cycle 15
findings (full walkthrough rehearsal, file-DB dirt / re-seed and the
standing rule, clean seed state).
Cycle 17: live test baselines updated (pytest 156 → 159, Jest 123 → 127,
verified from the Cycle 16 log: backend test_cycle16.py, 3 tests;
frontend +4 tests, 10 suites); MORNING_CHECKLIST.md now Cycle 17 with a
new §16 recording the Cycle 16 findings (docs research re-check — exact
DBE challenge titles now quotable, Dec 1 machine-rentals lift, no other
material change; backend rules-check validation + audit docs +
consistency audit clean; frontend toggle/markPayment test gap closed +
WarningBox aria-label fix; smoke.sh 28/28). The "last verified Cycle 15"
labels in README.md, §3 above and MORNING_CHECKLIST.md §6 now read
Cycle 16.
Cycle 18: live test baselines unchanged (Jest 127, pytest 159,
verified Cycle 17 — coordinator-verified: Jest 127/127, pytest 159
passed); the "last verified Cycle 16" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 17. MORNING_CHECKLIST.md now
Cycle 18 with a new §17 recording the Cycle 17 findings (backend 154/154
live E2E re-run, no regressions; frontend challenge-title alignment —
4 pages, exact DBE challenge titles + portal questions on /pilot;
smoke.sh 28/28). The 24bn / 4.97bn question is settled in §1 above:
decision Cycle 18, keep the hedged attribution — see the
turnaround-figures row.
Cycle 19: live test baselines updated (pytest 159 → 164, Jest 127
unchanged, verified from the Cycle 18 log: backend test_cycle18.py,
5 tests — follow-ups 404 on unknown parent; frontend 127/127
unchanged); MORNING_CHECKLIST.md now Cycle 19 with a new §18 recording
the Cycle 18 findings (backend medium sweep 160/160 with one real bug
fixed — orphaned follow-ups → 404; frontend final copy sweep — one
Challenge 01 paraphrase fixed, pilot questions verified in HTML; docs
24bn / 4.97bn decision recorded). The "last verified Cycle 17" labels
in README.md, §3 above and MORNING_CHECKLIST.md §6 now read Cycle 18.
Cycle 20: live test baselines updated (pytest 164 unchanged, Jest 127 →
136, verified from the Cycle 19 log: frontend +9 tests — note-creation
404 hardening, unknown-parent guard in addFollowUpNote; backend 164
unchanged, post-fix verification only, no code changed);
MORNING_CHECKLIST.md now Cycle 20 with a new §19 recording the Cycle 19
findings (backend follow-ups 404 fix verified live 25/25, no regressions;
frontend note-creation audit + unknown-parent guard; smoke.sh 28/28).
The "last verified Cycle 18" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 19.
Cycle 21: live test baselines unchanged (Jest 136, pytest 164,
verified Cycle 20 — coordinator-verified: Jest 136/136, pytest 164
passed); the "last verified Cycle 19" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 20. MORNING_CHECKLIST.md now
Cycle 21 with a new §20 recording the Cycle 20 findings (backend final
E2E re-run 149/149 live checks, no regressions, no bugs fixed;
frontend walkthrough rehearsal vs :memory: all green, no source
changes; smoke.sh 28/28). Research re-checked Dec 4, 2026 (Cycle 21):
Kama portal re-fetched (same Dec 3, 20:54 UTC crawl — applications
26 Nov 2026 – 7 Jan 2027, Track 1A / 1B / Track 2, 21 challenges across
8 enterprises, exact DBE challenge titles and portal questions
unchanged) and Dec 2026 DBE reporting searched again — no new NPL
figure, leadership change, rate announcement, or core-banking news
since Dec 3. Blueprint §0 unchanged.
Cycle 22: live test baselines updated (pytest 164 → 179, Jest 136
unchanged, verified Cycle 21 — coordinator-verified: Jest 136/136,
pytest 179 passed); the "last verified Cycle 20" labels in README.md,
§3 above and MORNING_CHECKLIST.md §6 now read Cycle 21. The Cycle 21
entry above said baselines were unchanged at pytest 164 — that was
written before the Cycle 21 backend work was coordinator-verified; the
verified Cycle 21 state is pytest 179 (backend +15 tests, 5 validation
bugs fixed — see MORNING_CHECKLIST.md §21), so this entry supersedes
that line. MORNING_CHECKLIST.md now Cycle 22 with a new §21 recording
the Cycle 21 findings (backend validation sweep 167/167 and E2E
126/126; frontend link audit 110 hrefs all 200 + a11y fixes; docs
research re-check + wholesale watch item; smoke.sh 28/28). The Cycle 21
backend open questions — deleting an application with a booked loan
orphans the loan, and linking an inactive product is allowed — are
recorded in §4 above as production/immersion questions, hedged as open
decisions; nothing added to Blueprint §0.
Cycle 23: live test baselines updated (pytest 179 → 203, Jest 136
unchanged, verified Cycle 22 — coordinator-verified: Jest 136/136,
pytest 203 passed); the "last verified Cycle 21" labels in README.md,
§3 above and MORNING_CHECKLIST.md §6 now read Cycle 22.
MORNING_CHECKLIST.md now Cycle 23 with a new §22 recording the Cycle 22
findings (backend sizer/early-warning audit 149/149, no bugs, +24 tests;
frontend duplicate-note fix + `<dl>` visual check; docs baselines + §4
open decisions; smoke.sh 28/28). Blueprint §0 unchanged.
Cycle 24: live test baselines updated (pytest 203 → 211, Jest 136
unchanged, verified Cycle 23 — coordinator-verified: Jest 136/136,
pytest 211 passed); the "last verified Cycle 22" labels in README.md,
§3 above and MORNING_CHECKLIST.md §6 now read Cycle 23.
MORNING_CHECKLIST.md now Cycle 24 with a new §23 recording the Cycle 23
findings (backend disbursement/audit sweep 100/100, 3 bugs fixed — note
audit entries, application audit missing appraisal events, live
total_disbursed_etb; frontend full walkthrough rehearsal green +
duplicate note in the audit timeline fixed + demo mode verified; docs
baselines + §4 eyeball check; smoke.sh 28/28). Blueprint §0 unchanged.
The §3 LN-2001 disbursement line now pins the cash-vs-booked-principal
distinction: only ETB 600,000 cash disbursed so far (live
total_disbursed_etb at seed) vs the ETB 4,300,000 portfolio total, which
is booked principal.
Cycle 25: live test baselines updated (pytest 211 → 224, Jest 136 → 141,
verified Cycle 24 — coordinator-verified: Jest 141/141, pytest 224
passed); the "last verified Cycle 23" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 24. MORNING_CHECKLIST.md now
Cycle 25 with a new §24 recording the Cycle 24 findings (backend CSV
exports audited clean + notifications gap fixed — decisions, bookings
and missed payments now create notifications; frontend disbursed total
surfaced + timeline fix confirmed; docs baselines + disbursed-figure
wording; smoke.sh 28/28). Blueprint §0 unchanged. A one-line
notifications note added to §4 above (demo feature, not a production
claim).
Cycle 26: live test baselines updated (pytest 224 → 246, Jest 141 → 154,
verified Cycle 25 — coordinator-verified: Jest 154/154, pytest 246
passed); the "last verified Cycle 24" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 25. MORNING_CHECKLIST.md now
Cycle 26 with a new §25 recording the Cycle 25 findings (backend
LTV-basis + affordability fixes, notifications audit clean; frontend
notifications page wired + 3 store fixes; docs baselines +
notifications note; smoke.sh 28/28). Blueprint §0 unchanged. A
one-line affordability-warning note added to §3 above (demo feature,
not a production claim): the decision screen now warns when the monthly
payment exceeds the affordability cap, alongside the LTV warnings —
advisory, does not block.
Cycle 27: live test baselines updated (pytest 246 unchanged, Jest 154 →
157, verified Cycle 26 — coordinator-verified: Jest 157/157, pytest 246
passed); the "last verified Cycle 25" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 26. MORNING_CHECKLIST.md now
Cycle 27 with a new §26 recording the Cycle 26 findings (backend
seeded-warnings audit — all six seeded applications warnings [], ZT-1001
holds — + 72-check regression sweep, no bugs; frontend affordability
warning renders live on synthetic ZT-1007 at 72.0% above the 50% cap,
ZT-1001 no WarningBox, notifications refresh confirmed without reload;
docs baselines + affordability note; smoke.sh 28/28). Blueprint §0
unchanged.
Cycle 28: live test baselines updated (pytest 246 → 257, Jest 157
unchanged, verified Cycle 27 — coordinator-verified: Jest 157/157, pytest
257 passed); the "last verified Cycle 26" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 27. MORNING_CHECKLIST.md now
Cycle 28 with a new §27 recording the Cycle 27 findings (backend final
285-check regression sweep + same-day audit-ordering fix, no-op submit
deliberately left as-is; frontend full walkthrough clean + link audit
110/110; docs baselines; smoke.sh 28/28). The same-day audit-ordering
item is removed from the open-production-decisions lists (fixed in
Cycle 27); the no-op submit item is kept, marked deliberately left as-is
(also noted in §4 above). Blueprint §0 unchanged.
Cycle 29: live test baselines unchanged (Jest 157, pytest 257,
verified Cycle 28 — coordinator-verified: Jest 157/157, pytest 257
passed); the "last verified Cycle 27" labels in README.md, §3 above and
MORNING_CHECKLIST.md §6 now read Cycle 28. MORNING_CHECKLIST.md now
Cycle 29 with a new §28 recording the Cycle 28 findings (backend
audit-ordering fix verified end to end 167/167, no regressions; frontend
fallback File-history sort fix + walkthrough clean; docs baselines +
open-list cleanup; smoke.sh 28/28). Blueprint §0 unchanged.
