# Zulu Fund — Lending Platform (Demo MVP)

**Zulu Fund** by **Zulu Tech PLC** — a clean-room lending platform demo, built
from scratch from general public lending knowledge only. It shows, end to
end, how a lender takes an application from first contact to a loan on the
book with early warning — the flow Zulu Tech is proposing for the
Development Bank of Ethiopia pilot under Kama Ethiopia.

> **Built from scratch for Zulu Tech with public loan formulas and public DBE research only.**
> No code, UI, wording, branding, or data was copied from any other product.
> Every person, project, amount, and payment in the demo is fictional.

## DBE research — why the workflow looks like this

Researched from public sources only (sources at the end of this section;
researched Dec 3, 2026, re-checked Dec 4, 2026 — Cycle 16, and again in
Cycle 21; see the Dec 4 note at the end of the sources list). Nothing here is DBE internal material, and
nothing is copied from any other product.

### Mandate, scale and priority sectors

The Development Bank of Ethiopia is Ethiopia's state-owned specialised
development finance institution (est. 1909, current name since 1994, HQ
Broz Tito Street, Kazanchis, Addis Ababa, ~100 branches — up from 77 in
2020) and the country's only specialised development lender. Its mandate
is medium- and long-term development credit to viable projects in the
government's priority areas, plus close technical support to the projects
it finances — development finance for projects underserved by the
commercial system, not retail banking.

Priority areas (Annual Report 2020/21; DBE credit policy guide):
**commercial agriculture, agro-processing, manufacturing, mining and
extractive industries, and lease financing for SMEs**. Tourism appears in
some profiles (Banks in Ethiopia) and in the interest-free channel; treat
it as secondary until confirmed with DBE.

Scale (audited FY2024 figures via Aksion): total assets **ETB 182.1
billion**, loans and advances **ETB 89 billion**, total equity **ETB 39.8
billion**, paid-up capital **ETB 28.5 billion**, profit before tax **ETB
5.3 billion**. The NBE's March 2026 Financial Stability Report puts
total assets at **ETB 183.8 billion** at end June 2025 (loans and
securities ETB 153.6 billion, deposits ETB 0.8 billion) — consistent
with the audited scale. Other profiles report capital as ~ETB 38 billion
(2023/24) and the bank's president as ~ETB 40 billion (Sep 2024) — the
headline differs by source, so the audited equity figure is the one to
quote. DBE is described in sector profiles as the country's second-largest financial institution after
the Commercial Bank of Ethiopia. As of Dec 2024 it had ~4,000 borrowers
with ETB 97 billion outstanding, 60% of it in manufacturing. The
turnaround was funded by a **ETB 21 billion** government capital
injection in May 2020 (Council of Ministers; ETB 21.02 billion in the
audited 2020/21 annual report), which raised DBE's authorised capital to
**ETB 28.5 billion** — press reports that call it a "28.5 billion
injection" describe the capital level reached, not the amount injected
(corrected Cycle 9) — plus an NBE directive requiring commercial banks
to buy DBE bonds worth 1% of their annual loans (Addis Fortune, 2024:
about **ETB 39.04 billion** raised over three years from mandatory bond
sales). Note: the mandatory 9% bond purchases ended in Dec 2024,
and DBE has since set up an External Fund Mobilization Department to
raise money from the World Bank and the African Development Bank.

### The NPL turnaround — and why early warning is the point

- **2020: near-insolvency.** Non-performing loans **57.6%**, a loss of
  ETB 345 million, and Parliament considering dissolving the bank.
- **2024: the turnaround.** NPLs fell to **6.5%** (Sep 2024, ENA) /
  **7.8%** (June 2024) — two different dates and sources, both below the
  National Bank of Ethiopia's **15%** ceiling. DBE wrote off **ETB 4.97
  billion** of unrecoverable agricultural loans in June 2024 (mainly
  Gambella, Benishangul-Gumuz and Gondar) — Banks in Ethiopia DBE profile,
  single secondary source, cite as reported, not audited. Loan collection
  was **ETB 24 billion** in FY 2024/25, 5% above target — same single
  secondary source (see Sources); the half-year figure (ETB 11.29 billion
  collected in H1 FY 2024/25, Addis Fortune, Mar 2025) is consistent with
  a ~ETB 24 billion full year but does not state it.
- **Dec 2026: the turnaround is not locked in.** Reporting on Dec 3,
  2026 put the NPL ratio back up at **13.4%** — still below the NBE 15%
  ceiling, but the direction matters. The same report has gross profit
  of **ETB 8 billion** in the first nine months of the fiscal year,
  total income **ETB 17.3 billion** (12% above target) and **ETB 15.6
  billion** of debt repaid. The ETB 8 billion nine-month profit is
  independently corroborated (News Addis, July 2026, reporting the same
  figure), and the parliamentary presentation plus the Green/Sukuk bond
  plans are corroborated by separate Dec 2026 reporting — but the
  13.4% NPL figure itself still rests on the one Addis Fortune report
  (its site refuses direct fetches, so it is cited from the indexed
  article text). A July 2026 New Business Ethiopia piece also quotes a
  "7.8% to 13.4%" band — but it attributes the data to Addis Fortune
  tracking, so it is the **same origin, not independent corroboration**.
  Do not quote 13.4% as a multi-source fact, and do not quote it in the
  submission as a confirmed current ratio: cite it only as "one Dec 2026
  report put the ratio at 13.4%". For the Kama submission, frame the
  platform as protecting the turnaround, not as fixing a bank that is
  already fixed.
- **What drove the defaults** (AADFI/DBE workshop, 2021; Addis Ababa
  University theses on DBE appraisal and default): poor project
  follow-up, shallow KYC, wrong assumptions and unreliable data in
  appraisal, improper loan structuring, over- or under-funding, wrong
  disbursement timing, loan diversion — and, at the monitoring stage,
  **failure to recognise early-warning signals when flagged by
  monitoring reports**. That list is the design brief for Zulu Fund:
  appraisals on current evidence (#3), staged disbursement, and
  monitoring that acts on signals (#1). Loan processing, use of
  technology, and monitoring/follow-up were found to be significant
  influences on default.
- **Demand is not the constraint.** DBE could not meet **ETB 180
  billion** of loan requests, including from SMEs (Addis Fortune, Sep
  2024). The problem is safe throughput: deciding faster without
  repeating 2020.

### Rates, equity and collateral — with a correction

- **Correction — the 7–13% band is the published band, not today's
  sector rates.** DBE's own site states lending rates of **7–13%**
  (FinTech Directory profile, refreshed Nov 19, 2026), and the demo
  products use that band. But Addis Fortune reported in Jan 2025 that
  DBE's board had raised rates effective Jan 1, 2025 — agriculture to
  **13%** (up 6 points) and manufacturing to **18%** (up 5 points) —
  against an NBE policy rate of 15%. And in Jan 2026 the NBE fully
  deregulated lending and deposit rates, so rates are now market-priced:
  Shega (May 2026) reports DBE's official lending range has risen from
  12% to **18%**, which corroborates 18% as the current top end for
  manufacturing. The deregulation is Directive No. **NBE/INT/13/2026**,
  signed by Governor Eyob Tekalign and effective **Jan 9, 2026**
  (StockMarket.et, direct fetch Dec 3, 2026): banks now set lending
  rates themselves, subject to board approval and NBE notification
  within five working days, and existing loan agreements are largely
  protected. So 7–13% is what DBE publishes;
  it is not necessarily what a manufacturer pays today. Demo rates are
  illustrative. **The pilot must confirm live sector rates with DBE
  before quoting any rate.** (This cycle also fixed a demo rate of 14%
  on the Yonas Haile lease application, which sat outside even the old
  band — now 13%.) Note: per-product rate ranges still render on the
  demo product cards (e.g. Project 7–13%) because they live in the demo
  data file — they are demo parameters, not DBE rates, and the
  product pages now label rates illustrative.
- **Equity, not just a deposit:** the most current wording, across
  several 2026 guides and DBE's own SME programme page (as checked
  Oct 31, 2026), puts the promoter's equity contribution at typically
  **20–30%** of total project cost, varying by risk and sector; the
  **30% minimum** is the older policy wording (DBE credit policy guide;
  US export.gov 2019: DBE lends 70%, the owner covers 30%). Demo
  products use 20–25% (lease 15%, because DBE retains title to the
  asset until the lease is paid off). All six demo applications now
  show at least 20% equity (lease 15.5%). The demo's 20–25% sits
  inside the current 20–30% range, but the project-loan floor in
  Revised Credit Policy CP/002/2022 is not public — confirm it at
  immersion before quoting any equity figure in the submission.
- **Collateral (older policy — verify at immersion):** a first-degree
  mortgage on fixed assets; urban projects **125%** of the loan
  including the project's fixed assets; rural projects **100%**
  collateral outside the project. Land in Ethiopia is state-owned —
  promoters hold leasehold rights, not freehold title — so the demo's
  "land lease" collateral is the correct framing. DBE does not normally
  finance second-hand machinery.
- **Terms:** long-term loans up to **20 years including any grace
  period**; medium-term **3–5 years**; minimum loan term 12 months
  (older policy). Term loans are typically **10–15 years with a grace
  period of several years** during construction. Repayment is set from
  the project's cash flow and the economic life of the investment — not
  from the promoter's salary (see "What the demo simplifies").

### The loan process the demo mirrors

Document screening (legal, engineering, licence, land, track record) →
due diligence (character, capacity, capital, collateral, compliance —
the "6 Cs" in DBE's own presentation) → in-depth project appraisal
(technical, market and financial viability) → loan-committee approval →
disbursement against verified milestones → supervision at
implementation and operation level → rehabilitation and loan recovery
for troubled projects. DBE credit-processing units are organised in four
teams: **Credit, Appraisal, Approval, and Rehabilitation & Loan
Recovery**. The project cycle is identification → appraisal → approval →
implementation → disbursement → monitoring → repayment — and DBE's own
NPL work stresses that monitoring must recognise early-warning signals.
That is why the watchlist is a first-class feature, not a report.

On timing: project finance took **1–3 months** for a well-prepared file
under the older guide; current guides say a well-prepared file moves in
a few months and complex proposals take longer. There is no published
current SLA — measuring the real baseline is an immersion task, not
something to assume.

### Products — what the demo's five products map to

DBE's credit products (Annual Report 2020/21): long-term loan,
medium-term loan, working capital loan for DBE-financed projects, lease
financing, co-financing / syndicate financing, guarantee services,
managed funds.

- **Lease financing** is the growth story: approvals rose from **ETB
  900 million** before the reforms to **ETB 27 billion** in FY 2023/24
  (ENA; Addis Fortune's Sep 2024 figure is ETB 24 billion — sources
  differ slightly). It serves SMEs with capital of **ETB 500,000–10
  million**; DBE procures the equipment, ownership transfers when
  repayments complete, and the machinery itself is the security. Also
  available in interest-free (Ijarah) form. Dec 1, 2026: DBE lifted the
  ban on renting leased farm machinery to third parties, to boost
  agricultural mechanisation (Addis Fortune, Dec 1, 2026, indexed
  article text — the site blocks direct fetches — quoting Teshome
  Alemayehu, DBE Vice President for SME Financing). Leased machinery
  can now also earn rental income — relevant context for the lease
  pilot slice, but it changes no demo rule; confirm the current lease
  terms at immersion.
- **Manufacturing** lending grew from under **ETB 4 billion** to **ETB
  32 billion** in FY 2023/24. Total loan approvals reached **ETB 57.8
  billion** that year (from no more than ETB 10 billion before the
  reforms), with about **ETB 20 billion** disbursed.
- **Idea financing:** for innovative Ethiopian startups holding an
  intellectual-property certificate; without one, training from the
  Ministry of Labor and Skills is required. Applicant must be an
  Ethiopian citizen or foreign national of Ethiopian origin, the idea
  must be unique and implemented in Ethiopia, the startup no more than
  five years old — and innovators agree to **share ownership with DBE**.
  The demo keeps this product inactive (PRD-IDEA): a demo choice, not a
  DBE fact.
- **TA'AWUN interest-free banking** (launched Oct 2023): Murabahah and
  Ijarah financing, Ethiopia's first Sukuk certificates, a dedicated
  Sharia supervisory board, available at all branches.
- Current policy framework: Revised Credit Policy No. **CP/002/2022**
  and Revised Lease Financing Policy No. **LFP/002/2022**.

### The SME gap — why DBE's mandate matters beyond DBE

Ethiopia has roughly **2 million MSMEs**. Only **1.9% of small
enterprises** access bank loans or lines of credit, against 6% of micro,
20.5% of medium and 35.5% of large enterprises (UNDP / National Bank of
Ethiopia Inclusive Finance report, 2021). Small firms are the "missing
middle": too small for banks, too large for microfinance. The reported
national SME finance gap is about **ETB 2.6 trillion** (Addis Ababa
Business Forum reporting, 2026 — treat as an estimate, not an audited
figure). Collateral is the binding constraint: with land state-owned,
banks demand immovable collateral while most MSME capital sits in
movable assets (machinery, equipment, vehicles, livestock, inventory).
DBE's lease channel — machinery as security — is the direct answer,
which is why lease is a first-class product in the demo, not an
afterthought.

### Digitalisation — the pilot plugs into an existing shift

As of Dec 2026 DBE is **upgrading its core banking system, introducing
online project monitoring**, pursuing Green Climate Fund accreditation
and preparing Green and Sukuk bonds (Addis Fortune, Dec 3, 2026). The
Green/Sukuk plans are independently corroborated: DBE Vice President
for External Funds and Wholesale Finance Aida Erkihun outlined a first
sustainability bond and a possible green sukuk at the Regional Capital
Markets Summit on Dec 1, 2026, under the Sustainable Securities
Framework introduced by ECMA and the Ethiopian Securities Exchange in
May 2026 (Capital; Ecofin Agency, Dec 3, 2026). The core-banking
upgrade and online project monitoring still rest on the one Addis
Fortune report — cite them as reported, not confirmed. A separate
Addis Fortune item notes DBE among banks that "also upgraded their
core banking to Temenos' T24" — past tense, undated in the fetched
text — which does not confirm the Dec 2026 upgrade /
online-monitoring claim; do not merge the two into one fact. Zulu
Fund should integrate with that monitoring shift, not propose replacing
the core. No public evidence was found of DBE having an automated
early-warning or AI appraisal system — the gap Kama's DBE challenges
name (early loan risk detection, lending decisions, appraisals) is still
open. Verify in immersion: internal tools may exist that are not public.

### Kama — the programme facts

- Launched **Nov 26, 2026** by Ethiopian Investment Holdings (EIH) with
  ALX Africa. Applications **Nov 26, 2026 – Jan 7, 2027** via
  apply.kama.et. **8 of 41** EIH-managed state enterprises take part,
  with **21 challenges**. DBE's challenge areas: **early loan risk
  detection, lending decisions, appraisals**.
- Journey: selection → **4-week immersion** in Addis Ababa
  (accommodation for regional teams, up to 3 members, in person) →
  **12-week pilot** in live operations → **3 months
  commercialisation**. An investment-ready product is expected within
  a year; the programme runs across four phased cohorts. Reported
  Cohort 1 timeline (MEA Tech Watch, Nov 27, 2026, summarising the
  programme site — the month-by-month timeline was not visible in the
  portal text fetched Dec 3, so treat as reported, not portal-verified):
  selection and onboarding Dec 2026, immersion Jan 2027, pilot
  Mar–May 2027, commercialisation Jun–Aug 2027, Demo Day Sep 2027.
  Time commitment is **unresolved in public sources**: one application
  guide reports a 20-hour-a-week minimum during immersion, while MEA
  Tech Watch reports participation is full-time during immersion,
  piloting and commercialisation. Do not quote either figure in the
  submission — confirm the commitment on the portal / with Kama before
  submitting. No application or participation fee is reported, and the
  programme takes no equity for participation (see Money below).
- Selection (per EIH CEO Brook Taye, via Capital): **problem–solution
  fit, technical and commercial feasibility, scalability, and readiness
  to serve customers beyond the initial state enterprise** — not company
  size or current revenue. No scoring weights have been published; do
  not quote any in the submission.
- Tracks (confirmed on the portal, apply.kama.et, accessed Dec 3,
  2026): **Track 1 Enterprise Open Innovation** — **Track 1A Respond
  to a Challenge** (answer one of the published challenges) and
  **Track 1B Propose an Innovation** (own proposal for an enterprise)
  — and **Track 2 National Innovation & Venture Building**. Zulu
  applies under **Track 1A** for DBE. DBE's three published challenges,
  as shown on the portal (re-checked Dec 4, 2026 — the titles were not
  retrievable in the page text fetched Dec 3, so this replaces that
  note): **01 "Trouble seen before a missed payment"** — "How can we
  see a loan heading for trouble while there is still time to help the
  borrower?"; **02 "Less waiting for a lending decision"** — "How can
  we cut the waiting in a lending decision without weakening the
  appraisal?"; **03 "Appraisals on current evidence"** — "How can every
  appraisal use today's data, and a machine value we can defend?" The
  submission's #1 / #2 / #3 are the portal's 01 / 02 / 03 in that order.
  Note challenge 03's "machine value" wording: machinery valuation is
  named in the challenge itself, which is why the appraisal-freshness
  check covers machinery as well as property.
- Money, stated carefully: **the programme itself takes no equity** for
  participation. Separately, EIH has said it will invest **$10 million
  as equity — not a grant, not a loan** — in startups that pass the
  programme, with no amount set aside per enterprise and no standard
  amount or equity percentage published. A separate African Development
  Bank $10 million youth-entrepreneurship programme is planned through
  a separate fund manager (a combined $20 million is reported).
  Selection guarantees neither funding, nor a purchase contract, nor
  adoption. Pilot funding is released on verified milestones.
- Eligibility: 18+; individual applicants must be Ethiopian citizens or
  legal residents; a team needs at least one Ethiopian citizen; a
  foreign-registered startup needs at least one Ethiopian co-founder; a
  registered startup must operate in Ethiopia and have been operating
  for less than five years; **one application per team per cycle**; a
  timed psychometric assessment; submitted applications cannot be edited
  or withdrawn. Contact on the portal: info@kama.et, +251 (0)111 70 45
  70; launch materials also list [email protected].

### Pilot plan — what Zulu proposes to do in the 4 + 12 weeks

**Immersion (weeks 1–4):** Zulu works inside DBE's credit, appraisal
and recovery teams at one or two branches plus head office.
Week 1: shadow officers and appraisers, sit in on live files, and
agree the named DBE counterpart in each team. Week 2: map the real
process end to end (screening → due diligence → appraisal → committee
→ disbursement → monitoring → rehabilitation) and log where files
actually wait. Week 3: agree baselines for decision times, appraisal
ages and watchlist practice; confirm the live rates, equity and
collateral rules (nothing quoted from published bands — see Rates
above); agree the data ask and access route. Week 4: freeze the pilot
scope in writing with DBE — branch / product line, the metric
definitions, and the go / no-go thresholds for week 12. Build on
synthetic data first, anonymised data second. Output: a workflow map,
agreed baselines, and a signed-off pilot scope.

**Pilot (weeks 1–12), one branch or one product line.** Lease is the
natural slice: high volume, clear milestones, machinery as security.

- **Phase A (weeks 1–4): historical back-test.** DBE staff: provide
  the anonymised 12–24 month repayment history and confirm what counts
  as a "first missed payment" in DBE's books. Zulu: run the
  early-warning rules over that history; score every loan weekly as the
  system would have. Measure lead time (days between first flag and
  first missed payment) and the false-positive rate. Week 4 checkpoint:
  back-test report shared with DBE — lead time and false positives
  known, rules tuned once, in writing. Success at week 4 looks like:
  a back-test covering at least 12 months, with a measured lead time
  and false-positive rate, and DBE agreeing the flag definitions.
- **Phase B (weeks 5–8): live shadow mode.** DBE staff: work
  normally; officers see Zulu Fund scores alongside their own process
  and log every case where they disagree with a score or a flag. Zulu:
  Zulu Fund makes no decision; weekly 1-hour review of every
  disagreement with the DBE counterpart, and a written log of what
  changed as a result. Week 8 checkpoint: shadow report — agreement
  rate between officers and the system, and the top three causes of
  disagreement fixed or explicitly deferred. Success at week 8 looks
  like: officers using the scores daily without extra process steps,
  and disagreements falling week on week.
- **Phase C (weeks 9–12): live assist on new applications** (sizer,
  document completeness, appraisal freshness) with officer sign-off on
  every decision — Zulu Fund never decides alone. DBE staff: officers
  run new applications through the sizer and checklist; the loan
  committee keeps full authority. Zulu: daily support in the pilot
  branch, same-day fixes for blocking issues, weekly metric review.
  Week 12: go / no-go review against the thresholds agreed at
  immersion (see below). Success at week 12 looks like: faster
  committee-ready decisions on live files, fresher appraisal evidence,
  and every at-risk loan carrying a named next action, owner and date.

**Go / no-go criteria (proposed — thresholds to be agreed with DBE at
immersion, not asserted now):** GO if (a) median days from complete
application to committee-ready decision falls against the immersion
baseline; (b) at least 70% of eventual first missed payments in the
back-test were flagged at least 30 days earlier, with a false-positive
rate DBE accepts in writing; (c) at least 80% of decisions in Phase C
use comparables no more than 6 months old; (d) 100% of at-risk loans in
the pilot slice have a named next action, owner and date; (e) officers
report the tool saves time rather than adding steps. NO-GO (or extend
by 4 weeks, by agreement) if the back-test shows no usable lead time,
if officers override the scores in most cases for reasons the data
supports, or if data extraction cannot be completed inside Phase A.
A no-go is a finding, not a failure: the report says what was learned
and what would have to change.

**Metrics** (all measured against the immersion baseline): median days
from complete application to committee-ready decision; % of decisions
using comparables no more than 6 months old; % of eventual first missed
payments flagged at least 30 days earlier; % of the active book scored
weekly; % of at-risk loans with a named next action, owner and date;
officer minutes per application spent chasing documents and looking up
status; % of applications complete at first submission.

**Data ask:** anonymised application, decision, appraisal and repayment
history (12–24 months); current product, rate, equity and collateral
rules; branch list and volumes. No customer PII in the first pass; DBE
data stays with DBE (on-premise or sandbox deployment); nothing in the
demo touches real data.

**Risks:** paper / manual records mean data quality and extraction time
are the biggest schedule risk; branch variation (the pilot branch may
not represent the network); rules move — the Jan 2025 repricing is the
precedent, so confirm rates at immersion and design for change;
leadership churn (three presidents since 2020, confirmed — Yohannes
Ayalew, Emebet Melese, Essayas Kassa — also spelled Esayas Kassa in
some outlets — since Dec 13, 2025 — re-confirm
the sponsor at immersion); NPL sensitivity
(frame as protecting the turnaround, never as an accusation); scope
creep into core banking (integrate with the reported online-monitoring
upgrade — itself single-source, see above —
do not propose replacing it); FX and inflation (ETB ~162 per USD on
Dec 3, 2026, and double-digit inflation moves project costs — another
reason appraisals go stale).

**Commercialisation (3 months after the pilot):** DBE as first
customer. If the week-12 review is a GO, the three months are: month 1
— agree the rollout (which branches and sectors, in what order), the
commercial model (annual licence, per-loan fee, or blended — as on
`/pilot`), and the data-migration and hosting route (on-premise or
sandbox, DBE data stays with DBE); month 2 — train the rollout
branches' officers, appraisers and recovery staff, and migrate the
pilot configuration (product rules, rate tables, flag thresholds) to
live DBE rules; month 3 — go live branch by branch with Zulu support
on site, and prepare the Kama Demo Day presentation (reported for Sep
2027 — see Kama timeline above). If the review is a NO-GO, the same
three months are used to report findings to DBE and Kama, fix what the
pilot showed was wrong, and agree whether a second, narrower pilot is
worthwhile. EIH equity is a separate conversation, not the pilot's
funding, and selection guarantees neither funding, nor a purchase
contract, nor adoption.

### What the demo simplifies (say so in the submission)

- **Scale:** demo applications run ETB 490,000–2,000,000 and demo
  loans ETB 900,000–1,400,000 — SME / lease scale. Loan figures are
  financed principals (requested amount minus down payment): LN-2001
  ETB 1,100,000, LN-2002 ETB 900,000, LN-2003 ETB 1,400,000, LN-2004
  ETB 900,000 (historical — it predates its linked application) — ETB
  4,300,000 in total. Real
  DBE project lending is far larger (average outstanding ~ETB 24 million
  per borrower, Dec 2024; approvals ETB 57.8 billion in FY 2023/24).
  The demo proves the workflow, not the ticket size.
- **Affordability:** the demo's "payment ≤ 50% of monthly income" uses
  promoter income as a proxy. DBE appraises project cash flow, market
  and technical viability — repayment comes from the project, not a
  salary. Do not present the income rule as DBE's rule.
- **Appraisal:** the demo values plants and workshops by comparable
  sales with a 6-month staleness flag. Real DBE appraisal is a full
  project appraisal (technical, market, financial, ESIA, site visits,
  promoter background); comparables are only one input, and industrial
  assets often have no good comparables at all. The staleness flag is
  the demo's illustration of "current evidence", not DBE's method.
- **Equity:** demo products use 20–25% (lease 15%). Older DBE policy
  set a 30% minimum; current guides say 20–30%. Confirm the live floor
  at immersion.
- **Rates:** demo uses the DBE-site 7–13% band; Jan 2025 press
  reporting put manufacturing at 18% and agriculture at 13%, and the
  NBE deregulated all lending rates in Jan 2026 — Directive
  NBE/INT/13/2026, effective Jan 9, 2026 (Shega, May 2026: DBE's
  official range now to 18%). The 7–13% band is stale on two counts.
  Confirm live sector rates at immersion.
- **FX:** the demo rate was 1 USD = 140 ETB and is now **162 ETB**
  (updated in frontend and backend in Cycles 1–2, Dec 3, 2026; labelled
  demo-only wherever it appears). It is still a fixed demo rate, not a
  live rate — the market rate was ~ETB 162 per USD on Dec 3, 2026, and
  it moves. Do not quote any FX figure in the submission as current.
- **Leadership — resolved Dec 3, 2026:** three presidents since 2020,
  now confirmed across several sources. Yohannes Ayalew (PhD), Sep 2020
  to mid-2024; Emebet Melese (PhD), Oct 2024 to Dec 2025; **Essayas
  Kassa (PhD) since Dec 13, 2025** (Brook Taye, EIH CEO, board chair
  from the same date), with Kassa presenting DBE's nine-month review to
  Parliament in Dec 2026. Some outlets spell the name "Esayas Kassa".
  Wikipedia still lists Yohannes Ayalew — it is stale, do not use it.
  The incumbent may be named in the submission as of Dec 2026, but
  re-confirm the sponsor at immersion: leadership churn is a live risk.
- **Deposits:** one profile reports DBE "total deposits" of ETB 160
  billion; audited FY2024 customer deposits are ETB 0.63 billion. The
  NBE's March 2026 Financial Stability Report likewise puts DBE
  deposits at ETB 0.8 billion (June 2025). The two figures measure
  different things — do not quote the 160 billion
  figure as customer deposits.

**Public sources used (accessed Dec 3, 2026):**

- DBE's own site, dbe.com.et, via the FinTech Directory profile
  (https://fintechdirectory.africa/directory/development-bank-of-ethiopia)
  — mandate, priority sectors, credit services (project, lease, idea and
  interest-free financing), and the 7–13% lending-rate range. Profile
  refreshed Nov 19, 2026.
- DBE credit policy guide (Scribd, "DBE New Policy Eng",
  https://www.scribd.com/document/865531869/DBENewPolicyEng) — mission,
  priority areas, appraisal before lending, technical support to clients,
  minimum equity capital of ETB 7.5 million for large-scale irrigable /
  rain-fed farms.
- DBE Annual Report 2020/21 (Scribd,
  https://www.scribd.com/document/768810404/Annual-Report-2021-DBE-2) —
  credit products (long-term, medium-term, working capital, lease,
  co-financing, guarantees, managed funds) and priority sectors. Audited
  statements: additional capital injection ETB 21,020,000 thousand
  (ETB 21.02 billion); paid-up capital ETB 32 billion at June 30, 2021,
  "mainly due to the approved paid-up of birr 21 billion capital
  injection" — the primary record behind the Cycle 9 correction that the
  injection was ETB 21 billion, not ETB 28.5 billion.
- DBE presentation, Mekelle Investment Day (Columbia University,
  http://mci.ei.columbia.edu/files/2013/10/DBE-Presentation-By-Mr.-Hadush-Gebrezgabher.pdf)
  — project-based lending, loan processing cycle, credit / appraisal /
  approval / rehabilitation teams, due-diligence factors, long-term loans
  to 20 years including grace, medium-term 3–5 years, and follow-up at
  implementation level.
- Banks in Ethiopia, DBE profile
  (https://banksethiopia.com/banks/development-bank-of-ethiopia/) — history,
  turnaround from a 57.6% non-performing-loan ratio in 2020, TA'AWUN
  interest-free banking, idea financing, lease terms for SMEs with capital
  ETB 500,000–10 million, ~100 branches, capital ~ETB 38 billion.
  Profile published Aug 15, 2024 (fetched Dec 3, 2026); also the source
  pinned in Cycle 9 for loan collection ETB 24 billion in FY 2024/25
  (5% above target), bad loans written off ETB 4.97 billion (June 2024)
  and bonds raised ETB 39.04 billion over three years. It is a secondary
  compilation of parliamentary presentations, annual reports, Addis
  Fortune, The Reporter Ethiopia and NBE Financial Stability Reports,
  with no per-figure attribution — so the 24bn and 4.97bn figures are
  single-secondary-source: cite as reported, not audited. Note: the
  profile repeats the press shorthand of a "28.5 billion injection" —
  the primary record corrects this (see the Pragma and Annual Report
  entries): the injection was ETB 21 billion, raising authorised capital
  to ETB 28.5 billion.
- Addis Fortune, "DBE Owes Dramatic Turnaround to Controversial Policies
  Fueling Its Rebound"
  (https://addisfortune.news/dbe-owes-dramatic-turnaround-to-controversial-policies-fueling-its-rebound)
  — 2024 (indexed article text; the site blocks direct fetches, the same
  limitation as other Addis Fortune citations here): "Over the past three
  years, DBE has raised about 39.04 billion Br from mandatory bond
  sales"; also the origin of the loose "capital injection of 28.5 billion
  Br" wording — see the correction in the Pragma / Annual Report entries.
  The 39.04 billion figure is single-source: cite as reported, keeping
  the "about".
- Pragma Investment Advisory, May 11, 2020
  (https://pragma-advisory.com/dbe-gets-significant-capital-injection/,
  sourcing Capital Ethiopia) — the Council of Ministers approved
  increasing DBE's authorised capital to 28.5 billion birr by adding
  21 billion birr (from 7.5 billion). This is the correction to the
  "ETB 28.5 billion injection" wording: the injection was ETB 21 billion;
  28.5 billion is the capital level reached.
- PVKnowHow, "DBE Financing for Solar in Ethiopia"
  (https://www.pvknowhow.com/countries/ethiopia/financing-renewable-energy-ethiopia/)
  — term loans 10–15 years with grace periods, lease and working-capital
  instruments, equity typically 20–30%, and the proposal → appraisal →
  due diligence → approval → disbursement application process.
- Ethiopian News Agency, Sep 1, 2024
  (https://www.ena.et/web/eng/w/eng_5080777) — NPLs down from 57% to
  6.5%, ETB 32 billion loans provided and ETB 5.5 billion profit in
  FY 2023/24, lease approvals ETB 900 million → ETB 27 billion,
  manufacturing loans under ETB 4 billion → ETB 32 billion, approvals
  ETB 57.8 billion, collections ~ETB 16 billion, capital ETB 2.2
  billion → ETB 40 billion.
- Addis Fortune, "DBE Generates 7.42 Billion Birr in Revenue; Faces
  Challenges with Non-Performing Loans Mid-Year"
  (https://addisfortune.news/dbe-generates-7-42-billion-birr-in-revenue-faces-challenges-with-non-performing-loans-mid-year)
  — amended Mar 11, 2025 (indexed article text; site blocks direct
  fetches): EIH half-year review of FY 2024/25 — DBE collected ETB 11.29
  billion in loans in H1, exceeding its target by 109.7% and up 71.2%
  year on year. Supporting context for the FY 2024/25 ETB 24 billion
  collection figure only; it does not state the full-year figure.
- Aksion, DBE audited financials FY2024
  (https://www.aksion.et/data-intelligence/bank/development-bank-of-ethiopia)
  — total assets ETB 182.1 billion, loans and advances ETB 89 billion,
  total equity ETB 39.8 billion, paid-up capital ETB 28.5 billion,
  profit before tax ETB 5.3 billion. Note: the same page says "Founded
  1901", contradicting the 1909 consensus — that field is ignored.
- Addis Fortune, Dec 3, 2026
  (https://addisfortune.news/development-bank-turns-corner-as-profit-hits-eight-billion-br)
  — gross profit ETB 8 billion in the first nine months, total income
  ETB 17.3 billion, NPL ratio 13.4% (below the NBE 15% threshold), ETB
  15.6 billion debt repaid, core-banking upgrade and online project
  monitoring, External Fund Mobilization Department. The page itself
  refuses the fetch tool (domain blocked), so these facts rest on the
  indexed article text — but the ETB 8 billion profit is independently
  corroborated by News Addis (below), and the parliamentary
  presentation plus Green/Sukuk plans by the StockMarket.et newsletter
  and the Dec 3 Capital / Ecofin reporting (below). The 13.4% NPL
  figure and the core-banking / online-monitoring claims remain
  single-source: cite as reported, not confirmed.
- News Addis, July 2026
  (https://newsaddis.com/ethiopian-banks-report-record-profit-in-2025-26/)
  — independent corroboration: DBE "last month reported" gross profit
  of ETB 8 billion in the first nine months of FY 2025/26.
- StockMarket.et, "Development Bank of Ethiopia Replaces President,
  Board Chair Amid Internal Dispute"
  (https://www.stockmarket.et/development-bank-of-ethiopia-replaces-president-board-chair-amid-internal-dispute/)
  — Essayas Kassa (PhD) appointed president Dec 13, 2025, succeeding
  Emebet Melese; Brook Taye (PhD) named board chair the same day.
  StockMarket.et's newsletter also records President Esayas Kassa
  presenting DBE's nine-month review to Parliament and the Green bond /
  Sukuk plans
  (https://www.stockmarket.et/newsletter/monday-breakfast-stories-money-from-every-direction/).
- The Reporter Ethiopia, "DBE Designates Client Credit Info As
  Permanently Classified" (https://www.thereporterethiopia.com/52220/)
  — new president Esayas Kassa (PhD), former ECMA deputy head,
  appointed Dec 2025 replacing Emebet Melese.
- Capital Ethiopia, Dec 3, 2026
  (https://capitalethiopia.com/2026/12/03/dbe-prepares-first-sustainability-bond-ahead-of-cop32/)
  and Ecofin Agency, Dec 3, 2026
  (https://www.ecofinagency.com/news-finances/0312-61474-ethiopia-s-development-bank-plans-first-sustainability-bond-considers-green-sukuk)
  — DBE VP Aida Erkihun (External Funds and Wholesale Finance) outlined
  a first sustainability bond and a possible green sukuk at the Regional
  Capital Markets Summit, Dec 1, 2026, under the Sustainable Securities
  Framework (ECMA/ESX, May 2026). Ecofin also cites the NBE March 2026
  Financial Stability Report: DBE total assets ETB 183.8 billion at end
  June 2025, loans and securities ETB 153.6 billion, deposits ETB 0.8
  billion.
- Shega, May 7, 2026
  (https://shega.co/news/ethiopia-s-factories-are-stalling-credit-costs-are-to-blame)
  — NBE fully deregulated lending and deposit rates in Jan 2026; DBE's
  official lending range has risen from 12% to 18%; high down payments
  (often 20–30%) act as a hidden collateral barrier. Corroborates the
  18% top end of DBE's current range.
- StockMarket.et
  (https://www.stockmarket.et/ethiopia-has-deregulated-interest-rates-across-its-banking-sector/)
  — direct fetch Dec 3, 2026: deregulation is Directive No.
  NBE/INT/13/2026, signed by Governor Eyob Tekalign (PhD), effective
  Jan 9, 2026; banks set lending rates subject to board approval and
  NBE notification within five working days; existing loan agreements
  largely protected.
- New Business Ethiopia, July 29, 2026
  (https://newbusinessethiopia.com/finance/development-bank-of-ethiopia-to-provide-e31-million-in-loans-to-msmes/)
  — quotes DBE's NPL ratio in a "7.8% to 13.4%" band, attributing the
  data to Addis Fortune tracking: same origin as the Dec 3 Addis
  Fortune 13.4% figure, not independent corroboration.
- MEA Tech Watch, Nov 27, 2026
  (https://meatechwatch.com/ethiopias-eih-opens-eight-state-firms-to-startup-pilots-through-kama/)
  — Kama Cohort 1 timeline as reported from the programme site
  (selection/onboarding Dec 2026, immersion Jan 2027, pilot Mar–May
  2027, commercialisation Jun–Aug 2027, Demo Day Sep 2027);
  participation reported as full-time during immersion, piloting and
  commercialisation — which conflicts with the 20-hour-a-week minimum
  in the AemeroMedia guide, so neither time figure is quoted as fact;
  no application or participation fee; "KAMA doesn't take equity from
  participating startups to be part of the program."
- KAMA portal, apply.kama.et
  (https://apply.kama.et/enterprises) — accessed Dec 3, 2026;
  re-checked Dec 4, 2026 (page crawled Dec 3, 20:54 UTC): Track 1A
  Respond to a Challenge, Track 1B Propose an Innovation, Track 2
  National Innovation & Venture Building; applications 26 Nov 2026 –
  7 Jan 2027; 21 challenges across 8 enterprises; contact info@kama.et,
  +251 (0)111 70 45 70. The Dec 4 fetch also returned the DBE challenge
  titles in full — 01 "Trouble seen before a missed payment", 02 "Less
  waiting for a lending decision", 03 "Appraisals on current evidence"
  — which the Dec 3 fetch had not; the month-by-month timeline was
  still not visible in the portal text, so it remains reported-only
  (MEA Tech Watch, Nov 27, 2026).
- Equity, current wording: PVKnowHow, "DBE Financing for Solar in
  Ethiopia"
  (https://www.pvknowhow.com/countries/ethiopia/financing-renewable-energy-ethiopia/)
  — equity typically 20–30% of total project cost; Pertama Partners,
  "Development Bank of Ethiopia SME Financing 2026"
  (https://www.pertamapartners.com/funding/development-bank-ethiopia-sme-financing-2026)
  — minimum equity typically 20–30%; GrantPilot, "Ethiopian
  Development Bank SME Loan Programme"
  (https://grantpilot.com.ng/grant/ethiopian-development-bank-sme-loan-programme/)
  — checked against DBE's official page Oct 31, 2026: 20–30% equity,
  loans ETB 500,000–50,000,000. Older 30% wording: legacy.export.gov,
  "Ethiopia — Project Financing"
  (https://legacy.export.gov/article?id=Ethiopia-Project-Financing)
  — DBE lends 70%, owner covers 30%.
- Addis Fortune, Jan 2025
  (https://addisfortune.news/banks-hike-lending-rates-as-liquidity-tightens-leaving-borrowers-in-the-lurch)
  — DBE rates raised from Jan 1, 2025: agriculture 13%, manufacturing
  18%; ~4,000 borrowers, ETB 97 billion outstanding, 60% manufacturing;
  NBE policy rate 15%. Same fetch limitation as above; the 18% top end
  is corroborated by Shega, May 2026 (DBE range risen to 18% after the
  Jan 2026 deregulation).
- Addis Fortune via The Free Library, Sep 8, 2024
  (https://www.thefreelibrary.com/From+Rescue+to+Resignation+Yohannes+Ayalew+Departs+Policy+Bank.-a0807806321)
  — Yohannes Ayalew's departure, capital ETB 39.7 billion, ETB 180
  billion of unmet loan requests including SMEs, ETB 20 billion
  disbursed in FY 2023/24.
- AADFI / DBE workshop, May 31–Jun 4, 2021 (SlideShare,
  https://www.slideshare.net/slideshow/2-aadfi-dbe-managing-msme-npl-root-causes-pptx/284091087)
  — root causes of non-performing loans by project-cycle stage, including
  failure to recognise early-warning signals flagged by monitoring
  reports.
- IRENA / DBE presentation, Sep 2024
  (https://www.irena.org/-/media/Files/IRENA/Agency/Presentations/Financing-projects/2024/Sep/LTES-webinar---Ethiopia-presentation.pdf)
  — Revised Credit Policy No. CP/002/2022 and Revised Lease Financing
  Policy No. LFP/002/2022.
- Addis Ababa University theses on DBE appraisal and default
  (https://etd.aau.edu.et/items/19937a14-8b52-4ba4-893d-1fb9b3387f8b and
  https://etd.aau.edu.et/signposting/describedby/8074711a-36cb-4f17-a954-57b4462a8828)
  — appraisal quality, monitoring and follow-up, early-warning signals
  and technology adoption as significant influences on default.
- UNDP / National Bank of Ethiopia, Oct 2022
  (https://www.undp.org/ethiopia/press-releases/undp-partners-national-bank-ethiopia-set-innovative-finance-lab)
  — ~2 million MSMEs; 1.9% of small enterprises access bank loans or
  credit lines, vs 35.5% of large enterprises; small firms as the
  "missing middle".
- Aksion, KAMA launch report
  (https://www.aksion.et/news/eih-opens-kama-programme-with-10-million-equity-for-startups-targeting-state-enterprise-pr)
  — DBE challenge areas (early loan risk detection, lending decisions,
  appraisals), 8 enterprises / 21 challenges, $10 million EIH equity
  terms, 4-week immersion / 12-week pilot / 3-month commercialisation.
- AemeroMedia, KAMA application guide
  (https://aemeromedia.com/kama-ethiopia-startup-pilots-state-owned-enterprises-register-interest/)
  — portal (apply.kama.et), eligibility, one application per team per
  cycle, 20 hours a week in immersion, psychometric assessment,
  programme takes no equity, applications close Jan 7, 2027.
- Capital Ethiopia, Nov 29, 2026
  (https://capitalethiopia.com/2026/11/29/eih-to-invest-10-million-in-startups-tackling-state-enterprise-challenges/)
  — selection on problem–solution fit, technical and commercial
  feasibility, scalability and readiness beyond the first state
  enterprise, not size or revenue.
- Ethiopian Business Review, KAMA launch
  (https://ethiopianbusinessreview.net/eih-to-invest-10-million-in-startups-that-solve-problems-at-state-enterprises/)
  — applications reviewed with the enterprises concerned; $10 million
  equity, not aid or a loan; investment-ready product within a year.
- Addis Fortune, Dec 1, 2026
  (https://addisfortune.news/policy-bank-allows-machine-rentals)
  — DBE lifted the ban on the rental of leased farm machinery to third
  parties for agricultural mechanisation, per Teshome Alemayehu, DBE
  Vice President for SME Financing. Indexed article text only; the site
  blocks direct fetches, the same limitation as other Addis Fortune
  citations here — single source, cite as reported.
- Trading Economics / Finnhub via search, Dec 3, 2026
  (https://tradingeconomics.com/ethiopia/currency) — USD/ETB
  ~161.7–162.1 on Dec 2–3, 2026.

**Dec 4, 2026 re-check (Cycle 16) — checked Dec 4, no material change
to the submission facts, two updates applied:** the Kama portal was
re-fetched (apply.kama.et/enterprises): applications still open 26 Nov
2026 – deadline 7 January 2027, Track 1A / 1B / Track 2, 21 challenges
across 8 enterprises — unchanged; the DBE challenge titles are now
retrieved in full (see the Kama section above) and replace the Dec 3
note that they were not retrievable. On DBE, Dec 2026 reporting
searched Dec 4 shows no new NPL figure, leadership change, or rate
announcement since Dec 3 — the 13.4% NPL figure, the sustainability
bond / green sukuk plans and the Essayas Kassa presidency all still
rest on the same Dec 3 sources above; the one new DBE item is the
Dec 1, 2026 lifting of the leased-machinery rental ban, noted in the
lease paragraph above. Nothing in this re-check changes Blueprint §0.

**Dec 4, 2026 re-check (Cycle 21) — no material change to the
submission facts:** the Kama portal was re-fetched (the page text
available is the same Dec 3, 20:54 UTC crawl as in Cycle 16):
applications still open 26 Nov 2026 – deadline 7 January 2027,
Track 1A / 1B / Track 2, 21 challenges across 8 enterprises, and the
exact DBE challenge titles and portal questions unchanged; independent
search results the same day confirm the deadline and tracks are still
current. On DBE, Dec 2026 reporting searched Dec 4 shows no new NPL
figure, leadership change, rate announcement, or core-banking news
since Dec 3 — the 13.4% NPL figure, the sustainability bond / green
sukuk plans and the Essayas Kassa presidency all still rest on the
same Dec 3 sources above. Nothing in this re-check changes
Blueprint §0.

**Watch item — DBE wholesale / indirect lending (added Cycle 21, coordinator decision).**
DBE is preparing a shift toward indirect (wholesale) lending: Dawan,
Oct 24, 2026 ("Development Bank of Ethiopia Plans Shift to Indirect
Lending Model") reports DBE said it was preparing a framework under
which businesses would access development finance through banks and
other financial institutions rather than applying directly to DBE, as
part of a World Bank-supported restructuring, with risk-sharing and
credit guarantees; no eligibility, pricing, or timetable published.
Corroborated in substance by DBE's own tender notice (Fortune,
Sep 6, 2026) seeking consultants to design and establish a Wholesale
(Apex) Development Finance Framework under the World Bank ADELE
project (ET-DBE-571276-CS-QCBS), and by the World Bank FSSP project
document noting DBE already uses both wholesale and direct lending.
The framework is still in design — this is a direction of travel, not
a done change, and it does not alter the three DBE challenges or the
demo. **Immersion question:** ask DBE whether the pilot should cover
direct lending only, wholesale oversight of intermediaries as well, or
both — if DBE moves wholesale-only, the platform's early-warning and
appraisal-evidence value shifts from DBE's own loan book to supervising
intermediary portfolios. Do not claim the shift in the submission.

No consumer pricing exists for DBE: the **Pilot / Partnership page**
(`/pilot`) replaces any price list — 4-week immersion, 12-week pilot,
what DBE gets, what data/access is needed, and an institutional model
(annual licence, per-loan fee, or blended) clearly marked as a proposal.

## What it does — the demo flow

1. **Dashboard** (`/`) — applications waiting, decisions ready, appraisals
   pending, loans at risk, and the six-step demo flow.
2. **Officer queue** (`/applications`) — search by name / ID / place, filter
   by status, sort oldest / most complete / largest. Create a new application
   (it starts with all five required documents incomplete).
3. **Application detail** (`/applications/[id]`) — applicant details, the
   **instant loan sizer** (amount, down payment, rate, term, extra payment →
   monthly payment, total interest, total cost, LTV, affordability; compare
   3 scenarios; amortisation table + yearly summary), the document checklist,
   **product rules** (project-loan rules: max LTV 80%, max term 20 years, min monthly income
   ETB 15,000, payment ≤ 50% of income, documents complete, appraisal Done —
   lease allows 85% LTV and lower income minimums),
   and the decision workflow.
4. **Appraisals** (`/appraisals`) — property type / location / size /
   condition, comparable sales with a **stale flag (> 6 months old)**,
   valuation summary (value, basis, date, confidence High / Medium / Low),
   status Not started / In progress / Done. A decision is **blocked until
   the linked appraisal is Done**.
5. **Decision** — Approve / Request more info / Decline, always with a
   written note. An approved application can then be **booked as a loan**.
6. **Loan book & early warning** (`/loan-book`) — payment schedule, next due
   date and amount due, mark Paid / Missed, watchlist Green / Amber / Red
   (1 missed → Amber, 2+ → Red), with reasons: missed payment, income drop
   entered manually, production delay on a financed project, and
   collateral cover to review at the next visit — and a
   follow-up note with a named next action on every at-risk loan.

Try it with **Abebe Tesfaye (ZT-1001)**: the appraisal is Done, and a fresh
database requires the five documents to be uploaded and approved before the
application is ready to decide. Or follow the Red loan **Hanna Girma
(LN-2004)** — two missed payments and a reported income drop — and see why
the watchlist matters.

For the synthetic document-review walkthrough and QA expected results, see
the [document-verification DBE demo checklist](docs/document-verification-demo.md).

### Pages — 39 routes

**Public (6):** `/` landing (hero, problems #2/#3/#1, how it works, features,
pilot CTA), `/about`, `/features`, `/how-it-works`, `/pilot` (Pilot/Partnership —
no consumer pricing), `/contact`.
**Dashboards (5):** `/dashboard`, `/admin`, `/officer`, `/borrower`, `/appraiser`.
**Applications (4):** `/applications`, `/applications/new`, `/applications/[id]`,
`/applications/[id]/edit` — plus `/documents` and `/sizer`.
**Products (3):** `/products`, `/products/new`, `/products/[id]`.
**Borrowers (2):** `/borrowers`, `/borrowers/[id]`.
**Appraisals (4):** `/appraisals`, `/appraisals/new`, `/appraisals/[id]`,
`/appraisals/comparables`.
**Loans & payments (4):** `/loan-book`, `/loans/[id]`, `/payments`, `/payments/[id]`.
**Monitoring & ops (9):** `/early-warning`, `/alerts`, `/reports`, `/reports/[id]`,
`/notifications`, `/activity`, `/settings`, `/users`, `/help`.
Every page is linked from the navigation and works with demo data; none is
an empty placeholder. Navigation (redesigned Dec 4, 2026): public pages
(Home, About, Features, How it works, Pilot, Contact) get a slim sticky
header with a mobile menu; app pages get a grouped sidebar — Overview,
Lending, Portfolio, People & products, Insight, Workspaces, System — with
active-state highlighting, breadcrumbs, a notifications bell with unread
count, and a collapsible drawer on small screens. The Role switcher and
ETB/USD toggle stay in the header on both. The design system lives in
`src/app/globals.css` (`.zf-card`, `.zf-btn-primary/secondary/ghost/danger`,
`.zf-input/.zf-select/.zf-label`, `.zf-table`, `.zf-eyebrow/.zf-h1/.zf-lede`):
consistent cards, buttons, forms, tables with right-aligned tabular money,
and Green/Amber/Red status badges with a dot and ring.

### The demo story (coherent on purpose)

The six applications and four loans are one portfolio, not random rows.
Three applicants are **repeat borrowers** already repaying a loan in the
book — Abebe (LN-2002, one delayed payment), Hanna (LN-2004, Red watchlist),
Selam (LN-2003, clean record) — and their new requests are top-ups, which
is why the officer notes point back at the loan book before any decision.
Meron Tadesse (ZT-1006) is the one already-approved application, and her
loan (LN-2001) is Green.

## Stack

| Layer | Technology |
| --- | --- |
| Frontend | Next.js 14 (App Router) + TypeScript + React 18 + Tailwind CSS 3 |
| Backend | **FastAPI (Python)** + Pydantic — see `backend/` |
| Demo store | SQLite file (`backend/zulu_fund_demo.db`, seeded on first run) |
| Loan maths | Pure typed functions in `src/lib/loan-math.ts`, Jest-tested |
| State | React context (`src/lib/store.tsx`) over the typed API client (`src/lib/api.ts`) |

## How to run

### 1. Backend (FastAPI) — in one terminal

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

API: http://localhost:8000 · Docs: http://localhost:8000/docs · Health: http://localhost:8000/health

### 2. Frontend (Next.js) — from `zulu-fund-frontend`

```bash
npm install
npm run dev
```

The frontend proxies `/api/*` requests through Next.js to
`ZULU_API_ORIGIN` (default `http://127.0.0.1:8000`). In a packaged checkout
with the sibling backend included, `npm run local` sets up and starts both
servers.

**Backend not running?** The demo still opens: the UI falls back to the
local demo data (and a `localStorage` cache) and shows an amber banner
saying so. Start the backend and refresh to get live saving again.

### 3. Verify

```bash
npm test          # Jest — loan maths
npm run build     # Next.js production build
cd backend && python -m pytest tests/ -v   # FastAPI smoke tests (in-memory DB)
```

Last verified Cycle 28, Dec 4, 2026: **Jest 157 passed** (10 suites);
**pytest 257 passed**; `npm run build` passes (39 routes); OpenAPI
**89 operations across 71 paths**. If `npm run build` fails with `ENOENT`
on Next's own manifest files, re-run it — a build-manifest read race, not
a source error (see `MORNING_CHECKLIST.md` §6). Never run two builds at
once in one checkout: concurrent builds corrupt `.next`.

## Formulas

Standard amortising-loan formula, implemented in `src/lib/loan-math.ts`
(and mirrored in `backend/zulufund/seed.py` / `store.py` for the demo data):

```
monthly payment = P · r(1+r)^n / ((1+r)^n − 1)
  r = annualRate / 12 / 100,  n = years × 12
  0% rate → payment = P / n
total cost     = monthly payment × n
total interest = total cost − principal
LTV            = loan amount / property value × 100
affordability  = monthly payment / monthly income × 100
```

Worked example (tested): **ETB 1,000,000 at 12% for 10 years →
ETB 14,347.09/month**; first month interest ETB 10,000, principal
ETB 4,347.09, balance ETB 995,652.91.

## API routes (FastAPI) — 89 operations across 71 paths (see /docs)

Full grouped table in [`backend/README.md`](backend/README.md). Groups:
auth/demo (3), applications & decisions (10), sizer & scenarios (6),
products & rules (6), borrowers (4), appraisals & comparables (8),
loans & schedule (6), payments (6), early warning / alerts / follow-ups (9),
dashboard (4), reports (7), settings (2), users (3), notifications (3),
audit trail (4), disbursement milestones (6),
plus `/health` and `/`.

Selection below — the full table is in `backend/README.md`:

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/health` | Health check |
| POST / GET | `/api/applications` | Create / list applications |
| GET / PATCH | `/api/applications/{id}` | One application / update it |
| POST | `/api/applications/{id}/decision` | Approve / Request more info / Decline + note (422 until appraisal Done, 409 if already decided) |
| POST | `/api/applications/{id}/documents` | Toggle a document complete |
| POST | `/api/applications/{id}/notes` | Add a follow-up note |
| GET / POST | `/api/appraisals` | List / create appraisals |
| GET / PATCH | `/api/appraisals/{id}` | One appraisal / update it |
| POST / GET | `/api/loans` | Book a loan from an Approved application / list loans |
| GET | `/api/loans/{id}` | One loan + payment schedule |
| POST | `/api/loans/{id}/payments` | Mark a payment Paid / Missed / Due / Upcoming (re-derives watchlist) |
| POST | `/api/loans/{id}/notes` | Add a follow-up note to a loan |

Full backend notes — including the planned PostgreSQL swap — are in
[`backend/README.md`](backend/README.md).

## What is demo vs production

**Demo (in this repo):** fictional data only; SQLite file store; no auth
(anyone can act as Officer / Borrower / Appraiser via the role switch);
the backend records an audit trail for decisions, appraisal completions,
loan bookings, payment changes, document changes and milestone events,
shown on the application and loan detail pages; ETB/USD toggle uses a labelled demo rate of 1 USD = 162 ETB
(updated Dec 3, 2026) — a fixed demo rate, not a live rate;
no document upload, credit-bureau check, bank/payment integration, or
DBE connection. The `localStorage` key `zulu-fund-demo-v2` is only a
fallback cache (an older `v1` cache is migrated in place on first load,
not wiped).

**What is NOT included:** a live database, auth provider, payments,
real customer data, real property valuations, or any connection to a
bank or to the Development Bank of Ethiopia. Nothing here makes a real
lending decision.

## Next production steps

1. **PostgreSQL + SQLAlchemy + Alembic** — replace `backend/zulufund/store.py`
   internals; keep the API shape and Pydantic schemas unchanged.
2. **Auth & roles** — JWT/session auth, role-based permissions, audit log
   for every decision and payment change.
3. **Document upload + verification** and **credit-bureau checks**.
4. **Bank/payment integration** (e.g. Telebirr / Chapa) behind the payment routes.
5. **DBE connection** — the pilot integration for the Development Bank of
   Ethiopia, once the Kama pilot scope is agreed.
6. Automated end-to-end tests for the full flow, and deletion of the demo
   seed before any real data is used.

## Cloud Run demo deployment

The Dockerfiles build the Next.js frontend and FastAPI backend as separate
Cloud Run services. `.github/workflows/deploy-cloud-run.yml` deploys both
services to `europe-west1` on pushes to `main` (or manual workflow dispatch).
It uses GitHub Actions Workload Identity Federation; no service-account key
is stored in GitHub. The public demo uses in-memory SQLite seeded with
fictional data, so changes are lost on instance restarts; do not use it for
real borrower data.

## Project layout

```
src/
  app/            39 routes: landing + public pages, 4 role dashboards,
                  applications, documents, sizer, products, borrowers,
                  appraisals, loan book, payments, early warning, alerts,
                  reports, notifications, activity, settings, users, help
  components/     Nav, StatCard, StatusBadge, Sizer, DocumentChecklist,
                  DecisionPanel, AppraisalForm, LoanTable, CurrencyToggle,
                  RoleSwitch, ApiStatusBanner, EmptyState
  lib/            types.ts, loan-math.ts (+ tests), data.ts (demo seed),
                  api.ts (typed FastAPI client), store.tsx (React context)
backend/
  main.py         FastAPI entrypoint
  zulufund/       schemas.py (Pydantic), store.py (SQLite demo store),
                  seed.py (demo data), routers/ (applications, appraisals, loans)
  tests/          FastAPI tests, incl. the full create → appraise → decide → book flow
```
