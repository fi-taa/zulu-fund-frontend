"use client";

// Zulu Fund — client store.
// Primary source of truth: the FastAPI backend, reached through the typed
// client in src/lib/api.ts (NEXT_PUBLIC_ZULU_FUND_API_URL, default
// http://localhost:8000). If the backend is not running, the store falls
// back to local demo data / the localStorage demo cache (key
// zulu-fund-demo-v2 — see src/lib/cache-migration.ts for the v1 -> v2
// migration) so the demo still opens — and says so (apiError).
// Demo-mode fallbacks are unreachable-only (Cycle 14): a write
// falls back to local state only when the backend cannot be reached
// at all. When the server answers with an error (422/409/…), the
// action surfaces it instead of recording a local change the server
// refused — see isUnreachable in src/lib/api.ts.

import {
  createContext,
  createElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  DEMO_ALERTS, DEMO_APPRAISALS, DEMO_APPLICATIONS, DEMO_BORROWERS, DEMO_LOANS,
  DEMO_NOTIFICATIONS, DEMO_PRODUCTS, DEMO_REPORTS, DEMO_SETTINGS, DEMO_TOTAL_BOOKED_ETB,
  DEMO_TOTAL_DISBURSED_ETB, DEMO_USERS,
} from "./data";
import * as api from "./api";
import { isUnreachable } from "./api";
import { loadDemoCache, saveDemoCache } from "./cache-migration";
import { buildLocalLoan } from "./local-booking";
import { rederiveWatchlist } from "./rules";
import { loanFileHref } from "./file-href";
import { fetchMe, getStoredToken, getStoredUser } from "./auth";
import type {
  AlertItem, Appraisal, Application, Borrower, Currency, DecisionOutcome,
  DemoUser, FundSettings, Loan, LoanProduct, NotificationItem, PaymentStatus,
  ReportItem, Role,
} from "./types";

export const DEMO_USD_RATE = 162; // 1 USD = 162 ETB — DEMO RATE ONLY, not a live rate. Updated Dec 3, 2026 (was 140).

interface StoreState {
  applications: Application[];
  appraisals: Appraisal[];
  loans: Loan[];
  products: LoanProduct[];
  borrowers: Borrower[];
  alerts: AlertItem[];
  notifications: NotificationItem[];
  users: DemoUser[];
  settings: FundSettings;
  reports: ReportItem[];
  /** Live cash actually disbursed across the book (sum of Disbursed
   *  tranches, GET /api/reports/summary total_disbursed_etb) — ETB
   *  600,000 at seed. Demo fallback DEMO_TOTAL_DISBURSED_ETB when
   *  the backend is unreachable. Never the booked principal. */
  disbursedEtb: number;
  /** Booked principal across the seeded reports (GET
   *  /api/reports/summary total_disbursed) — ETB 5,400,000 at seed.
   *  Demo fallback DEMO_TOTAL_BOOKED_ETB. The two figures are
   *  different and must never share a label. */
  bookedDisbursedEtb: number;
  currency: Currency;
  role: Role;
  user: DemoUser | null;
  loaded: boolean;
  apiError: string | null;
  // Last write the server REJECTED (HTTP error, not unreachable): the
  // fire-and-forget actions (document toggles, payment marks) have no
  // result for their caller to show, so the banner shows this instead.
  // Result-returning actions surface their error inline at the call
  // site and do not set this.
  actionError: string | null;
}

interface StoreActions {
  setCurrency: (c: Currency) => void;
  setSession: (user: DemoUser | null) => void;
  formatMoney: (etb: number) => string;
  updateApplication: (id: string, patch: Partial<Application>) => Promise<{ ok: boolean; error?: string }>;
  toggleDocument: (applicationId: string, documentId: string) => Promise<void>;
  setAppraisal: (appraisal: Appraisal) => Promise<{ ok: boolean; error?: string }>;
  makeDecision: (
    applicationId: string,
    outcome: DecisionOutcome,
    note: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  markPayment: (
    loanId: string,
    paymentId: string,
    status: PaymentStatus,
  ) => Promise<void>;
  addFollowUpNote: (
    kind: "application" | "loan",
    id: string,
    text: string,
    nextAction: string,
  ) => Promise<{ ok: boolean; error?: string }>;
  refresh: () => Promise<void>;
  acknowledgeAlert: (id: string) => void;
  markNotificationRead: (id: string) => Promise<{ ok: boolean; error?: string }>;
  markAllNotificationsRead: () => Promise<{ ok: boolean; error?: string }>;
  saveSettings: (settings: FundSettings) => Promise<{ ok: boolean; error?: string }>;
  changeUserRole: (id: string, role: Role) => Promise<{ ok: boolean; error?: string }>;
  addApplication: (input: {
    applicantName: string; phone: string; email: string; monthlyIncome: number;
    requestedAmount: number; downPayment: number; propertyValue: number;
    propertyType: string; location: string; termYears: number; annualRatePct: number;
    sector?: string; projectName?: string; graceYears?: number; collateral?: string; milestones?: string[];
    productId?: string | null;
  }) => Promise<{ ok: boolean; application?: Application; error?: string }>;
  bookLoan: (applicationId: string) => Promise<{ ok: boolean; loan?: Loan; error?: string }>;
}

type Store = StoreState & StoreActions;

const StoreContext = createContext<Store | null>(null);

// The message a caller shows when the server answered with an error:
// the backend's detail when there is one, else a fallback.
const errorMessage = (e: unknown, fallback: string) =>
  e instanceof Error ? e.message : fallback;


export function StoreProvider({ children }: { children: ReactNode }) {
  const [applications, setApplications] = useState<Application[]>(DEMO_APPLICATIONS);
  const [appraisals, setAppraisals] = useState<Appraisal[]>(DEMO_APPRAISALS);
  const [loans, setLoans] = useState<Loan[]>(DEMO_LOANS);
  const [products, setProducts] = useState<LoanProduct[]>(DEMO_PRODUCTS);
  const [borrowers, setBorrowers] = useState<Borrower[]>(DEMO_BORROWERS);
  const [alerts, setAlerts] = useState<AlertItem[]>(DEMO_ALERTS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(DEMO_NOTIFICATIONS);
  const [users, setUsers] = useState<DemoUser[]>(DEMO_USERS);
  const [settings, setSettings] = useState<FundSettings>(DEMO_SETTINGS);
  const [reports, setReports] = useState<ReportItem[]>(DEMO_REPORTS);
  const [disbursedEtb, setDisbursedEtb] = useState<number>(DEMO_TOTAL_DISBURSED_ETB);
  const [bookedDisbursedEtb, setBookedDisbursedEtb] = useState<number>(DEMO_TOTAL_BOOKED_ETB);
  const [currency, setCurrency] = useState<Currency>("ETB");
  const [user, setUser] = useState<DemoUser | null>(null);
  const role: Role = user?.role ?? "Officer";
  const [loaded, setLoaded] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const setSession = useCallback((next: DemoUser | null) => {
    setUser(next);
  }, []);

  const refresh = useCallback(async () => {
    try {
      const [apps, aprs, lns] = await Promise.all([
        api.getApplications(), api.getAppraisals(), api.getLoans(),
      ]);
      // Expansion collections: best-effort — the demo data above stays if any fail.
      void Promise.allSettled([
        api.getProducts().then(setProducts),
        api.getBorrowers().then(setBorrowers),
        api.getAlerts().then(setAlerts),
        api.getNotifications().then(setNotifications),
        api.getUsers().then(setUsers),
        api.getSettings().then(setSettings),
        api.getReports().then(setReports),
        // Live cash disbursed vs booked principal (Cycle 24): the
        // summary carries both figures; on failure the demo
        // constants above stay — they agree with the seed.
        api.getReportsSummary().then((s) => {
          setDisbursedEtb(s.totalDisbursedEtb);
          setBookedDisbursedEtb(s.totalDisbursedBookedEtb);
        }),
      ]);
      const me = getStoredUser();
      const scopedApps =
        me?.role === "Borrower" ? apps.filter((a) => a.applicantName === me.name) : apps;
      const scopedLoans =
        me?.role === "Borrower" ? lns.filter((l) => l.borrowerName === me.name) : lns;
      setApplications(scopedApps);
      setAppraisals(aprs);
      setLoans(scopedLoans);
      setApiError(null);
      setActionError(null);
      // Skip localStorage when the book is huge — quota blows up around ~thousands of rows.
      if (scopedApps.length <= 200) {
        saveDemoCache(localStorage, { applications: scopedApps, appraisals: aprs, loans: scopedLoans });
      }
    } catch (e) {
      setApiError(e instanceof Error ? e.message : "Zulu Fund server unavailable");
      // Fallback: localStorage cache (v2, or a v1 cache migrated in place
      // — see src/lib/cache-migration.ts), else the seeded demo data.
      const cached = loadDemoCache(localStorage);
      if (cached) {
        const me = getStoredUser();
        let apps = cached.applications ?? DEMO_APPLICATIONS;
        let lns = cached.loans ?? DEMO_LOANS;
        if (me?.role === "Borrower") {
          apps = apps.filter((a) => a.applicantName === me.name);
          lns = lns.filter((l) => l.borrowerName === me.name);
        }
        setApplications(apps);
        setAppraisals(cached.appraisals ?? DEMO_APPRAISALS);
        setLoans(lns);
      }
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  useEffect(() => {
    const stored = getStoredUser();
    if (!stored || !getStoredToken()) return;
    setUser(stored);
    void fetchMe()
      .then((live) => setUser(live))
      .catch(() => undefined);
  }, []);

  // Demo currency rate comes from settings (editable on the Settings page),
  // not the hardcoded constant — the toggle used to ignore the setting.
  const formatMoney = useCallback(
    (etb: number) => {
      if (currency === "USD")
        return `$${(etb / settings.usdRate).toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
      return `ETB ${etb.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
    },
    [currency, settings.usdRate],
  );

  const updateApplication = useCallback(async (id: string, patch: Partial<Application>) => {
    try {
      const application = await api.updateApplication(id, patch);
      setApplications((prev) => prev.map((a) => (a.id === id ? application : a)));
      return { ok: true };
    } catch (e) {
      // Cycle 14: a server rejection (422 unknown product, 409 decided
      // application) is a real error — applying the patch locally
      // would show "Saved" for a change the server refused, and the
      // next refresh would silently revert it. Only an unreachable
      // backend falls back to the local patch.
      if (!isUnreachable(e)) return { ok: false, error: errorMessage(e, "Could not update the application.") };
      setApplications((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
      return { ok: true };
    }
  }, []);

  const toggleDocument = useCallback(async (applicationId: string, documentId: string) => {
    setActionError(null);
    try {
      const application = await api.toggleDocument(applicationId, documentId);
      setApplications((prev) => prev.map((a) => (a.id === applicationId ? application : a)));
    } catch (e) {
      // Cycle 14: same unreachable-only rule — a server rejection
      // must not flip the checkbox locally (the server still says
      // the document is missing). The banner shows the rejection.
      if (!isUnreachable(e)) {
        setActionError(`Could not update the document: ${errorMessage(e, "the server rejected the change.")}`);
        return;
      }
      setApplications((prev) =>
        prev.map((a) => {
          if (a.id !== applicationId) return a;
          const documents = a.documents.map((d) => (d.id === documentId ? { ...d, complete: !d.complete } : d));
          return { ...a, documents };
        }),
      );
    }
  }, []);

  const todayIso = () => new Date().toISOString().slice(0, 10);

  // Re-fetch the live notifications list (GET /api/notifications).
  // Decisions, bookings and missed payments create a notification
  // on the server (backend Cycle 24), so the actions that trigger
  // them call this after a successful write — otherwise the new
  // notification only appears after a reload. Best-effort: a
  // failure leaves the current list in place.
  const refreshNotifications = useCallback(async () => {
    try {
      setNotifications(await api.getNotifications());
    } catch {
      // Keep the current list — the page already shows it.
    }
  }, []);

  // Next NT-nn id for a locally-created (demo-mode) notification,
  // mirroring the server's numbering: one past the highest id in
  // the list, zero-padded (NT-05 after NT-01..NT-04).
  const appendLocalNotification = useCallback(
    (note: Omit<NotificationItem, "id" | "createdAt" | "read">) => {
      setNotifications((prev) => {
        const max = prev.reduce((m, n) => {
          const num = Number(n.id.replace(/^NT-/, ""));
          return Number.isFinite(num) ? Math.max(m, num) : m;
        }, 0);
        return [...prev, { ...note, id: `NT-${String(max + 1).padStart(2, "0")}`, createdAt: todayIso(), read: false }];
      });
    },
    [],
  );

  // Creating an appraisal must link it to its application, or the
  // decision stays blocked forever: the application record carries
  // the appraisalId the decision gate checks. The API has no endpoint
  // that sets it, so the link is kept locally in the demo.
  const linkAppraisal = useCallback((appraisal: Appraisal) => {
    setApplications((prev) =>
      prev.map((a) =>
        a.id === appraisal.applicationId && !a.appraisalId
          ? { ...a, appraisalId: appraisal.id }
          : a,
      ),
    );
  }, []);

  const setAppraisal = useCallback(async (appraisal: Appraisal) => {
    const exists = appraisals.some((a) => a.id === appraisal.id);
    try {
      const saved = exists ? await api.updateAppraisal(appraisal) : await api.saveAppraisal(appraisal);
      setAppraisals((prev) => (exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [...prev, saved]));
      linkAppraisal(appraisal);
      return { ok: true };
    } catch (e) {
      // Cycle 14: a server rejection is surfaced, not saved locally
      // (and not linked — the link would unblock a decision on an
      // appraisal the server never stored). Only an unreachable
      // backend saves and links locally.
      if (!isUnreachable(e)) return { ok: false, error: errorMessage(e, "Could not save the appraisal.") };
      setAppraisals((prev) => (exists ? prev.map((a) => (a.id === appraisal.id ? appraisal : a)) : [...prev, appraisal]));
      linkAppraisal(appraisal);
      return { ok: true };
    }
  }, [appraisals, linkAppraisal]);

  const makeDecision = useCallback(
    async (applicationId: string, outcome: DecisionOutcome, note: string) => {
      try {
        const application = await api.makeDecision(applicationId, outcome, note, role);
        setApplications((prev) => prev.map((a) => (a.id === applicationId ? application : a)));
        // The server created an unread notification for this decision
        // (backend Cycle 24) — fetch it now so the notifications
        // page shows it without a reload.
        void refreshNotifications();
        return { ok: true };
      } catch (e) {
        // Cycle 14: a server rejection (e.g. the appraisal is not Done,
        // the application is already decided) must reach the caller —
        // recording it locally would show a decision the server
        // refused. Demo mode still records locally, but only when the
        // backend is genuinely unreachable.
        if (!isUnreachable(e)) return { ok: false, error: errorMessage(e, "Could not record the decision.") };
        // Demo mode: the backend is down, but a decision is the core of
        // this product — record it locally instead of failing silently.
        // Previously this returned { ok: false } with no fallback, so in
        // demo mode no decision could ever be recorded.
        const applicantName = applications.find((a) => a.id === applicationId)?.applicantName ?? applicationId;
        const title =
          outcome === "Approved"
            ? `Application approved: ${applicantName}`
            : outcome === "Declined"
              ? `Application declined: ${applicantName}`
              : `More information requested: ${applicantName}`;
        setApplications((prev) =>
          prev.map((a) =>
            a.id === applicationId
              ? {
                  ...a,
                  status: "Decided",
                  decision: { outcome, note, decidedAt: todayIso(), decidedBy: role },
                }
              : a,
          ),
        );
        // Demo mode has no server to notify — create the notification
        // locally in the server's shape (next NT-nn id, today's date,
        // unread, link to the application), or the notifications page
        // would stay silent about a decision just made.
        appendLocalNotification({ title, body: `${applicationId} — ${note}`, href: `/applications/${applicationId}` });
        return { ok: true };
      }
    },
    [role, applications, refreshNotifications, appendLocalNotification],
  );

  const markPayment = useCallback(async (loanId: string, paymentId: string, status: PaymentStatus) => {
    setActionError(null);
    // The previous status decides whether this is the transition INTO
    // Missed — the only transition the server notifies about, and the
    // only one the demo-mode fallback notifies about locally.
    const prevLoan = loans.find((l) => l.id === loanId);
    const prevPayment = prevLoan?.payments.find((p) => p.id === paymentId);
    const prevBorrower = prevLoan?.borrowerName ?? loanId;
    try {
      const loan = await api.markPayment(loanId, paymentId, status);
      setLoans((prev) => prev.map((l) => (l.id === loanId ? loan : l)));
      if (prevPayment?.status !== "Missed" && status === "Missed") void refreshNotifications();
    } catch (e) {
      // Cycle 14: same unreachable-only rule — a server rejection
      // must not flip the payment (and its watchlist badge) locally.
      // The banner shows the rejection.
      if (!isUnreachable(e)) {
        setActionError(`Could not mark the payment: ${errorMessage(e, "the server rejected the change.")}`);
        return;
      }
      // Local fallback: update the payment, stamp the paid date, and
      // re-derive the watchlist from the missed count — the loan book
      // promises "1 missed -> Amber, 2+ -> Red", which the old fallback
      // did not do, so the badge never moved in demo mode.
      setLoans((prev) =>
        prev.map((l) => {
          if (l.id !== loanId) return l;
          const payments = l.payments.map((p) =>
            p.id === paymentId
              ? {
                  ...p,
                  status,
                  paidDate: status === "Paid" ? todayIso() : undefined,
                }
              : p,
          );
          const missed = payments.filter((p) => p.status === "Missed").length;
          const { watchlist, watchReasons } = rederiveWatchlist(missed, l.watchReasons);
          return { ...l, payments, watchlist, watchReasons };
        }),
      );
      // Demo mode has no server to notify — mirror it locally, but
      // only on the transition INTO Missed (re-marking an already
      // missed payment, or catching up to Paid, notifies nobody).
      if (prevPayment?.status !== "Missed" && status === "Missed" && prevLoan) {
        appendLocalNotification({
          title: `Payment missed: ${prevBorrower}`,
          body: `${loanId} missed payment ${paymentId}.`,
          href: loanFileHref(prevLoan, "watch"),
        });
      }
    }
  }, [loans, refreshNotifications, appendLocalNotification]);

  const addFollowUpNote = useCallback(
    async (kind: "application" | "loan", id: string, text: string, nextAction: string) => {
      // Cycle 19: never create a follow-up against a parent that does
      // not exist. The server 404s on an unknown loan/application
      // since backend Cycle 18 (POST /api/follow-ups, and the notes
      // endpoints below), and the catch below already surfaces that
      // rejection — but the unreachable-only local fallback would
      // still return { ok: true } for an unknown id: the map is a
      // no-op, nothing is saved anywhere, and the caller clears the
      // user's typed text. Both call sites only ever pass ids from
      // loaded data (LoanTable's loan prop; the application page's
      // found app), so an id missing from state is a stale or bogus
      // id — refuse it up front, without touching the server.
      const exists =
        kind === "application"
          ? applications.some((a) => a.id === id)
          : loans.some((l) => l.id === id);
      if (!exists) {
        return {
          ok: false,
          error:
            kind === "application"
              ? `Application ${id} not found — the note was not saved.`
              : `Loan ${id} not found — the note was not saved.`,
        };
      }
      const note = {
        id: `n-${Date.now()}`,
        text,
        nextAction,
        createdAt: todayIso(),
        author: role,
      };
      try {
        if (kind === "application") {
          const application = await api.addApplicationNote(id, text, nextAction, role);
          setApplications((prev) => prev.map((a) => (a.id === id ? application : a)));
        } else {
          const loan = await api.addLoanNote(id, text, nextAction, role);
          setLoans((prev) => prev.map((l) => (l.id === id ? loan : l)));
        }
        return { ok: true };
      } catch (e) {
        // Cycle 14: a server rejection is surfaced — keeping the note
        // locally would show it in the audit trail when the server
        // never stored it. Only an unreachable backend keeps it
        // locally (previously the note was silently dropped).
        if (!isUnreachable(e)) return { ok: false, error: errorMessage(e, "Could not save the note.") };
        if (kind === "application") {
          setApplications((prev) =>
            prev.map((a) => (a.id === id ? { ...a, notes: [...a.notes, note] } : a)),
          );
        } else {
          setLoans((prev) =>
            prev.map((l) => (l.id === id ? { ...l, notes: [...l.notes, note] } : l)),
          );
        }
        return { ok: true };
      }
    },
    [role, applications, loans],
  );


  const acknowledgeAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, acknowledged: true } : a)));
    void fetch(`${api.API_BASE_URL}/api/alerts/${id}/acknowledge`, { method: "POST" }).catch(() => undefined);
  }, []);

  // Cycle 25: the old version fired a raw fetch and never awaited
  // it — a 404 (unknown id) or any other rejection still marked the
  // notification read locally, and the caller never knew. Now the
  // typed client call is awaited (Cycle 14 rule): a server rejection
  // reverts the optimistic update and returns { ok: false }; only an
  // unreachable backend keeps the local change (demo mode).
  const markNotificationRead = useCallback(async (id: string) => {
    const wasRead = notifications.find((n) => n.id === id)?.read ?? false;
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    try {
      const updated = await api.markNotificationRead(id);
      setNotifications((prev) => prev.map((n) => (n.id === id ? updated : n)));
      return { ok: true };
    } catch (e) {
      if (!isUnreachable(e)) {
        setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: wasRead } : n)));
        return { ok: false, error: errorMessage(e, "Could not mark the notification read.") };
      }
      return { ok: true };
    }
  }, [notifications]);

  // Mark-all-read (POST /api/notifications/read-all, backend Cycle
  // 24): same optimistic-then-revert rule as the single read.
  const markAllNotificationsRead = useCallback(async () => {
    const previous = notifications;
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    try {
      setNotifications(await api.markAllNotificationsRead());
      return { ok: true };
    } catch (e) {
      if (!isUnreachable(e)) {
        setNotifications(previous);
        return { ok: false, error: errorMessage(e, "Could not mark all notifications read.") };
      }
      return { ok: true };
    }
  }, [notifications]);

  const addApplication = useCallback(async (input: Parameters<StoreActions["addApplication"]>[0]) => {
    try {
      const application = await api.createApplication(input);
      setApplications((prev) => [...prev, application]);
      return { ok: true, application };
    } catch (e) {
      // Cycle 14: a server rejection (e.g. 422 on a bad product id)
      // is surfaced — creating the application locally would send
      // the user to a detail page for an application the server
      // never stored. Only an unreachable backend creates locally.
      if (!isUnreachable(e)) return { ok: false, error: errorMessage(e, "Could not create the application.") };
      // Demo mode: create locally so the "New application" forms work
      // without the backend. Previously this returned an error and the
      // form could never succeed in demo mode.
      const maxId = applications.reduce((m, a) => {
        const n = Number(a.id.replace(/^ZT-/, ""));
        return Number.isFinite(n) ? Math.max(m, n) : m;
      }, 1000);
      const application: Application = {
        id: `ZT-${maxId + 1}`,
        applicantName: input.applicantName,
        phone: input.phone,
        email: input.email,
        monthlyIncome: input.monthlyIncome,
        requestedAmount: input.requestedAmount,
        downPayment: input.downPayment,
        propertyValue: input.propertyValue,
        propertyType: input.propertyType,
        location: input.location,
        termYears: input.termYears,
        annualRatePct: input.annualRatePct,
        status: "New",
        createdAt: todayIso(),
        sector: input.sector,
        projectName: input.projectName,
        graceYears: input.graceYears ?? 0,
        collateral: input.collateral,
        milestones: input.milestones ?? [],
        // Demo mode: keep the linked product locally so the detail
        // page can still show it without the backend.
        productId: input.productId ?? undefined,
        documents: [
          { id: "id", label: "Promoter ID & business registration", required: true, complete: false },
          { id: "income", label: "Feasibility study & business plan", required: true, complete: false },
          { id: "bank", label: "Financial projections (3 years) & bank statements", required: true, complete: false },
          { id: "title", label: "Collateral documents (title / machinery)", required: true, complete: false },
          { id: "photo", label: "Environmental & Social Impact Assessment (ESIA)", required: true, complete: false },
        ],
        notes: [],
      };
      setApplications((prev) => [...prev, application]);
      return { ok: true, application };
    }
  }, [applications]);

  const bookLoan = useCallback(async (applicationId: string) => {
    try {
      const loan = await api.createLoan(applicationId);
      setLoans((prev) => [...prev, loan]);
      // The server created an unread notification for this booking
      // (backend Cycle 24) — fetch it now so the notifications page
      // shows it without a reload.
      void refreshNotifications();
      return { ok: true, loan };
    } catch (e) {
      // Cycle 14: the reported bug. ANY answer from the server —
      // including a 422 (e.g. "A loan already exists for this
      // application") — is a real error and is surfaced to the
      // caller. The old catch-all treated every failure like "the
      // backend is down" and booked a phantom local loan, returning
      // { ok: true } and navigating to the loan book for a loan the
      // server never saw — erased on refresh. Only a backend that
      // cannot be reached at all falls back to a local booking
      // (see buildLocalLoan in local-booking.ts).
      if (!isUnreachable(e)) {
        return { ok: false, error: errorMessage(e, "Could not book the loan.") };
      }
      const built = buildLocalLoan(applications, loans, applicationId, todayIso());
      if ("error" in built) return { ok: false, error: built.error };
      setLoans((prev) => [...prev, built.loan]);
      // Demo mode has no server to notify — create the booking
      // notification locally in the server's shape.
      appendLocalNotification({
        title: `Loan booked: ${built.loan.borrowerName}`,
        body: `${built.loan.id} booked for ${applicationId}.`,
        href: loanFileHref(built.loan, "repay"),
      });
      return { ok: true, loan: built.loan };
    }
  }, [applications, loans, refreshNotifications, appendLocalNotification]);

  const saveSettings = useCallback(async (next: FundSettings) => {
    try {
      const res = await fetch(`${api.API_BASE_URL}/api/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          max_ltv_pct: next.maxLtvPct, max_term_years: next.maxTermYears,
          min_monthly_income: next.minMonthlyIncome, max_affordability_pct: next.maxAffordabilityPct,
          default_rate_pct: next.defaultRatePct, usd_rate: next.usdRate,
          company_name: next.companyName,
        }),
      });
      if (!res.ok) throw new Error("Backend rejected the settings");
      setSettings(next);
      return { ok: true };
    } catch (e) {
      // Cycle 14: a raw fetch throws a TypeError when the server is
      // unreachable (isUnreachable covers that); anything else here
      // is a server rejection, which is surfaced and NOT applied
      // locally — the old code applied rejected settings and reported
      // success either way.
      if (!isUnreachable(e)) return { ok: false, error: errorMessage(e, "Could not save the settings.") };
      // Demo mode: keep the settings locally so the change is visible and
      // the rules panels use it; the banner already says the backend is down.
      setSettings(next);
      return { ok: true };
    }
  }, []);

  const changeUserRole = useCallback(async (id: string, role: Role) => {
    try {
      const res = await fetch(`${api.API_BASE_URL}/api/users/${id}/role`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (!res.ok) throw new Error("Backend rejected the role change");
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      return { ok: true };
    } catch (e) {
      // Cycle 14: same unreachable-only rule as saveSettings — a
      // rejected role change is surfaced, not applied locally.
      if (!isUnreachable(e)) return { ok: false, error: errorMessage(e, "Could not change the role.") };
      // Demo mode: apply locally. Previously the UI said "refresh to see
      // it", but a refresh re-fetched the demo data and lost the change.
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      return { ok: true };
    }
  }, []);

  const value = useMemo<Store>(
    () => ({
      applications, appraisals, loans, products, borrowers, alerts,
      notifications, users, settings, reports, disbursedEtb, bookedDisbursedEtb, currency, role, user, loaded, apiError, actionError,
      setCurrency, setSession, formatMoney,
      updateApplication, toggleDocument, setAppraisal, makeDecision,
      markPayment, addFollowUpNote, refresh, addApplication, bookLoan,
      acknowledgeAlert, markNotificationRead, markAllNotificationsRead, saveSettings, changeUserRole,
    }),
    [applications, appraisals, loans, products, borrowers, alerts, notifications, users, settings, reports, disbursedEtb, bookedDisbursedEtb, currency, role, user, loaded, apiError, actionError, formatMoney, setSession, updateApplication, toggleDocument, setAppraisal, makeDecision, markPayment, addFollowUpNote, refresh, addApplication, bookLoan, acknowledgeAlert, markNotificationRead, markAllNotificationsRead, saveSettings, changeUserRole],
  );

  // No JSX in this file (createElement instead): the store is
  // imported by the node-env Jest tests, and the project tsconfig
  // keeps "jsx": "preserve", which Jest cannot execute.
  return createElement(StoreContext.Provider, { value }, children);
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside <StoreProvider>");
  return ctx;
}
