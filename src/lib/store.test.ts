// Store demo-mode fallbacks (Cycle 14): a write falls back to local
// demo state ONLY when the backend is unreachable. When the server
// answers with an error (422/409/…) the action surfaces it instead
// of recording a local change the server refused.
//
// The store is rendered with renderToString (no DOM in this repo's
// node test env): effects do not run, so the captured store holds the
// seeded demo state — ZT-1006 is Approved in the seed, ZT-1001 is
// not decided. fetch is stubbed per test: an HTTP error response vs
// a network failure (fetch rejects).
//
// Cycle 16: toggleDocument / markPayment return void, so their only
// observable effect is the React state updates they perform — and a
// renderToString snapshot goes stale the moment an update lands.
// They are observed here through a partial mock of "react" that
// delegates to the real useState and records every setter call
// (the seed value it was created with + the argument passed).
// Setters are identified by the seed value they were created with
// (DEMO_APPLICATIONS / DEMO_LOANS by reference), never by hook
// order, and the banner by its message text. The updater functions
// the store passes to the setters are then applied to the real seed
// data, so the tests verify the actual next state — a flipped
// document / payment, or no flip at all — not a stubbed result.
// A plain jest.spyOn(React, "useState") does NOT work here: the
// React namespace object is non-configurable ("Cannot redefine
// property: useState"), which is what first blocked this in Cycle 14.
const mockSetterCalls: { initial: unknown; arg: unknown }[] = [];

jest.mock("react", () => {
  const actual = jest.requireActual("react");
  return {
    ...actual,
    useState: (initial: unknown) => {
      const result = actual.useState(initial);
      const realSetter = result[1] as (a: unknown) => void;
      const wrapped = (arg: unknown) => {
        mockSetterCalls.push({ initial, arg });
        realSetter(arg);
      };
      return [result[0], wrapped];
    },
  };
});

import * as React from "react";
import { renderToString } from "react-dom/server";
import { StoreProvider, useStore } from "./store";
import { DEMO_APPLICATIONS, DEMO_LOANS, DEMO_NOTIFICATIONS } from "./data";
import * as localBooking from "./local-booking";

const originalFetch = global.fetch;

function captureStore(): ReturnType<typeof useStore> {
  let captured: ReturnType<typeof useStore> | null = null;
  function Probe() {
    captured = useStore();
    return null;
  }
  renderToString(React.createElement(StoreProvider, null, React.createElement(Probe)));
  if (!captured) throw new Error("store was not captured");
  return captured;
}

/** The server answered with an HTTP error. */
function mockHttpError(status: number, detail: string) {
  global.fetch = jest.fn(async () => ({
    ok: false,
    status,
    json: async () => ({ detail }),
  })) as unknown as typeof fetch;
}

/** The server could not be reached at all (fetch rejects). */
function mockUnreachable() {
  global.fetch = jest.fn(async () => {
    throw new TypeError("fetch failed");
  }) as unknown as typeof fetch;
}

afterEach(() => {
  global.fetch = originalFetch;
  jest.restoreAllMocks();
});

/** Setter calls recorded since the last reset, for the state seeded with `initial`. */
function setterCallsFor(initial: unknown) {
  return mockSetterCalls.filter((c) => c.initial === initial);
}

/** Recorded setter calls whose argument is a string containing `fragment` (the actionError banner). */
function bannerCalls(fragment: string) {
  return mockSetterCalls.filter((c) => typeof c.arg === "string" && (c.arg as string).includes(fragment));
}

/** Clear the recorded setter calls — call after captureStore(), before the action under test. */
function resetSetterCalls() {
  mockSetterCalls.length = 0;
}

describe("bookLoan — unreachable-only local fallback (Cycle 14)", () => {
  it("a 422 response returns the error and builds NO local loan", async () => {
    mockHttpError(422, "A loan already exists for this application");
    const buildSpy = jest.spyOn(localBooking, "buildLocalLoan");
    const store = captureStore();
    // ZT-1006 is Approved, so the old catch-all WOULD have booked a
    // phantom local loan and returned { ok: true } here.
    const r = await store.bookLoan("ZT-1006");
    expect(r.ok).toBe(false);
    expect(r.error).toBe("A loan already exists for this application");
    expect(r.loan).toBeUndefined();
    expect(buildSpy).not.toHaveBeenCalled();
  });

  it("a network failure still books locally (demo mode keeps working offline)", async () => {
    mockUnreachable();
    const buildSpy = jest.spyOn(localBooking, "buildLocalLoan");
    const store = captureStore();
    const r = await store.bookLoan("ZT-1006");
    expect(r.ok).toBe(true);
    expect(buildSpy).toHaveBeenCalledTimes(1);
    expect(r.loan).toBeDefined();
    // Financed principal: 1,500,000 requested − 400,000 down.
    expect(r.loan?.id).toBe("LN-2005");
    expect(r.loan?.principal).toBe(1100000);
    expect(r.loan?.payments).toHaveLength(180);
    expect(r.loan?.applicationId).toBe("ZT-1006");
  });

  it("a network failure still refuses an unapproved application", async () => {
    mockUnreachable();
    const store = captureStore();
    const r = await store.bookLoan("ZT-1001");
    expect(r).toEqual({ ok: false, error: "Only an approved application can be booked as a loan." });
  });
});

describe("makeDecision — unreachable-only local fallback", () => {
  it("a 422 response returns the error and records no local decision", async () => {
    mockHttpError(422, "Application already decided");
    const store = captureStore();
    const r = await store.makeDecision("ZT-1001", "Approved", "All checks pass.");
    expect(r.ok).toBe(false);
    expect(r.error).toBe("Application already decided");
  });

  it("a network failure still records the decision locally", async () => {
    mockUnreachable();
    const store = captureStore();
    const r = await store.makeDecision("ZT-1001", "Approved", "All checks pass.");
    expect(r).toEqual({ ok: true });
  });
});

describe("addApplication / updateApplication — unreachable-only local fallback", () => {
  const input = {
    applicantName: "Test Borrower", phone: "+251 911 000 000", email: "test@example.et",
    monthlyIncome: 50000, requestedAmount: 500000, downPayment: 100000,
    propertyValue: 600000, propertyType: "Test project", location: "Addis Ababa",
    termYears: 10, annualRatePct: 12,
  };

  it("a 422 response returns the error and creates no local application", async () => {
    mockHttpError(422, "Unknown product id");
    const store = captureStore();
    const r = await store.addApplication(input);
    expect(r.ok).toBe(false);
    expect(r.error).toBe("Unknown product id");
    expect(r.application).toBeUndefined();
  });

  it("a network failure still creates the application locally", async () => {
    mockUnreachable();
    const store = captureStore();
    const r = await store.addApplication(input);
    expect(r.ok).toBe(true);
    expect(r.application?.applicantName).toBe("Test Borrower");
    expect(r.application?.id).toMatch(/^ZT-/);
  });

  it("a 409 response on update returns the error instead of patching locally", async () => {
    mockHttpError(409, "Decided applications cannot be edited");
    const store = captureStore();
    const r = await store.updateApplication("ZT-1006", { termYears: 11 });
    expect(r.ok).toBe(false);
    expect(r.error).toBe("Decided applications cannot be edited");
  });
});

describe("toggleDocument — unreachable-only local fallback (Cycle 16)", () => {
  // ZT-1001 has all 5 documents complete in the seed; toggling "id"
  // flips it to incomplete. toggleDocument returns void, so the
  // assertions read the state updates it performed (see the header
  // comment for how those are observed in this env).

  it("a 422 response flips NO local document and sets the action-error banner", async () => {
    mockHttpError(422, "Document is locked");
    const store = captureStore();
    resetSetterCalls();
    await store.toggleDocument("ZT-1001", "id");
    // No local flip: setApplications was never called.
    expect(setterCallsFor(DEMO_APPLICATIONS)).toHaveLength(0);
    // The red banner shows the rejection, with the server's detail.
    const banner = bannerCalls("Could not update the document:");
    expect(banner).toHaveLength(1);
    expect(banner[0].arg).toBe("Could not update the document: Document is locked");
  });

  it("a network failure still flips the document locally and sets no banner", async () => {
    mockUnreachable();
    const store = captureStore();
    resetSetterCalls();
    await store.toggleDocument("ZT-1001", "id");
    const appCalls = setterCallsFor(DEMO_APPLICATIONS);
    expect(appCalls).toHaveLength(1);
    // Apply the real updater the store passed to the real seed data:
    // "id" flips complete -> incomplete, the other 4 stay complete.
    const updater = appCalls[0].arg as (prev: typeof DEMO_APPLICATIONS) => typeof DEMO_APPLICATIONS;
    const next = updater(DEMO_APPLICATIONS);
    const docs = next.find((a) => a.id === "ZT-1001")!.documents;
    expect(docs.find((d) => d.id === "id")!.complete).toBe(false);
    expect(docs.filter((d) => d.complete)).toHaveLength(4);
    expect(bannerCalls("Could not update the document:")).toHaveLength(0);
  });
});

describe("markPayment — unreachable-only local fallback (Cycle 16)", () => {
  // LN-2001 is Green with 0 missed payments in the seed; P2 is Due.
  // markPayment returns void, so the assertions read the state
  // updates it performed (see the header comment).

  it("a 422 response flips NO local payment and sets the action-error banner", async () => {
    mockHttpError(422, "Payment is locked");
    const store = captureStore();
    resetSetterCalls();
    await store.markPayment("LN-2001", "LN-2001-P2", "Paid");
    // No local flip: setLoans was never called.
    expect(setterCallsFor(DEMO_LOANS)).toHaveLength(0);
    const banner = bannerCalls("Could not mark the payment:");
    expect(banner).toHaveLength(1);
    expect(banner[0].arg).toBe("Could not mark the payment: Payment is locked");
  });

  it("a network failure still marks the payment locally and re-derives the watchlist", async () => {
    mockUnreachable();
    const store = captureStore();
    resetSetterCalls();
    await store.markPayment("LN-2001", "LN-2001-P2", "Missed");
    const loanCalls = setterCallsFor(DEMO_LOANS);
    expect(loanCalls).toHaveLength(1);
    // Apply the real updater to the real seed data: P2 flips to
    // Missed with no paid date, and 1 missed -> Amber watchlist.
    const updater = loanCalls[0].arg as (prev: typeof DEMO_LOANS) => typeof DEMO_LOANS;
    const next = updater(DEMO_LOANS);
    const loan = next.find((l) => l.id === "LN-2001")!;
    const payment = loan.payments.find((p) => p.id === "LN-2001-P2")!;
    expect(payment.status).toBe("Missed");
    expect(payment.paidDate).toBeUndefined();
    expect(loan.watchlist).toBe("Amber");
    expect(bannerCalls("Could not mark the payment:")).toHaveLength(0);
  });
});

describe("addFollowUpNote — unknown parent is refused up front (Cycle 19)", () => {
  // Backend Cycle 18: POST /api/follow-ups (and the notes endpoints
  // this action uses) 404 on an unknown loan/application instead of
  // creating an orphan. The store already surfaced a server rejection
  // as { ok: false } — but the unreachable-only local fallback would
  // still return { ok: true } for an unknown id (the map is a no-op,
  // nothing is saved anywhere) and the form would clear the typed
  // text. The guard below checks the parent against the loaded
  // state first, so a note is never created — locally or remotely —
  // for a loan/application that does not exist.
  const noteText = "Cycle 19 test note — borrower called, will pay on Friday.";

  it("a loan id not in the loaded state returns ok:false and never calls fetch (404 case)", async () => {
    mockHttpError(404, "Loan not found");
    const fetchMock = global.fetch as unknown as jest.Mock;
    const store = captureStore();
    resetSetterCalls();
    const r = await store.addFollowUpNote("loan", "LN-9999", noteText, "Ring again Friday");
    expect(r).toEqual({ ok: false, error: "Loan LN-9999 not found — the note was not saved." });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(setterCallsFor(DEMO_LOANS)).toHaveLength(0);
  });

  it("a loan id not in the loaded state returns ok:false even when the backend is unreachable", async () => {
    mockUnreachable();
    const fetchMock = global.fetch as unknown as jest.Mock;
    const store = captureStore();
    resetSetterCalls();
    const r = await store.addFollowUpNote("loan", "LN-9999", noteText, "Ring again Friday");
    expect(r).toEqual({ ok: false, error: "Loan LN-9999 not found — the note was not saved." });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(setterCallsFor(DEMO_LOANS)).toHaveLength(0);
  });

  it("an application id not in the loaded state returns ok:false and never calls fetch", async () => {
    mockHttpError(404, "Application not found");
    const fetchMock = global.fetch as unknown as jest.Mock;
    const store = captureStore();
    resetSetterCalls();
    const r = await store.addFollowUpNote("application", "ZT-9999", noteText, "Chase the ESIA");
    expect(r).toEqual({ ok: false, error: "Application ZT-9999 not found — the note was not saved." });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(setterCallsFor(DEMO_APPLICATIONS)).toHaveLength(0);
  });

  it("a 404 for a known loan returns the server detail and saves NO local note", async () => {
    mockHttpError(404, "Loan not found");
    const store = captureStore();
    resetSetterCalls();
    const r = await store.addFollowUpNote("loan", "LN-2001", noteText, "Ring again Friday");
    expect(r).toEqual({ ok: false, error: "Loan not found" });
    expect(setterCallsFor(DEMO_LOANS)).toHaveLength(0);
  });

  it("a 404 for a known application returns the server detail and saves NO local note", async () => {
    mockHttpError(404, "Application not found");
    const store = captureStore();
    resetSetterCalls();
    const r = await store.addFollowUpNote("application", "ZT-1001", noteText, "Chase the ESIA");
    expect(r).toEqual({ ok: false, error: "Application not found" });
    expect(setterCallsFor(DEMO_APPLICATIONS)).toHaveLength(0);
  });

  it("a network failure still saves the note locally for a known loan", async () => {
    mockUnreachable();
    const store = captureStore();
    resetSetterCalls();
    const r = await store.addFollowUpNote("loan", "LN-2001", noteText, "Ring again Friday");
    expect(r).toEqual({ ok: true });
    const loanCalls = setterCallsFor(DEMO_LOANS);
    expect(loanCalls).toHaveLength(1);
    const updater = loanCalls[0].arg as (prev: typeof DEMO_LOANS) => typeof DEMO_LOANS;
    const next = updater(DEMO_LOANS);
    const notes = next.find((l) => l.id === "LN-2001")!.notes;
    expect(notes.some((n) => n.text === noteText && n.nextAction === "Ring again Friday")).toBe(true);
  });

  it("a network failure still saves the note locally for a known application", async () => {
    mockUnreachable();
    const store = captureStore();
    resetSetterCalls();
    const r = await store.addFollowUpNote("application", "ZT-1001", noteText, "Chase the ESIA");
    expect(r).toEqual({ ok: true });
    const appCalls = setterCallsFor(DEMO_APPLICATIONS);
    expect(appCalls).toHaveLength(1);
    const updater = appCalls[0].arg as (prev: typeof DEMO_APPLICATIONS) => typeof DEMO_APPLICATIONS;
    const next = updater(DEMO_APPLICATIONS);
    const notes = next.find((a) => a.id === "ZT-1001")!.notes;
    expect(notes.some((n) => n.text === noteText && n.nextAction === "Chase the ESIA")).toBe(true);
  });
});

describe("markNotificationRead / markAllNotificationsRead — unreachable-only local fallback (Cycle 25)", () => {
  // The old markNotificationRead fired a raw fetch and never awaited
  // it: a 404 still marked the notification read locally and the
  // caller never knew. The new actions await the typed client calls
  // (Cycle 14 rule): a server rejection reverts the optimistic
  // update and returns { ok: false }; only an unreachable backend
  // keeps the local change. The setters are observed the same way
  // as the Cycle 16 tests (see the header comment); a revert that
  // restores a snapshot passes the array itself, not an updater.
  function applyNotificationCalls() {
    return setterCallsFor(DEMO_NOTIFICATIONS).reduce((list, c) => {
      const arg = c.arg as unknown;
      return typeof arg === "function"
        ? (arg as (prev: typeof DEMO_NOTIFICATIONS) => typeof DEMO_NOTIFICATIONS)(list)
        : (arg as typeof DEMO_NOTIFICATIONS);
    }, DEMO_NOTIFICATIONS);
  }

  it("a 404 on a single read returns the error and leaves the notification unread", async () => {
    mockHttpError(404, "Notification not found");
    const store = captureStore();
    resetSetterCalls();
    const r = await store.markNotificationRead("NT-01");
    expect(r).toEqual({ ok: false, error: "Notification not found" });
    // Optimistic mark + revert: applying both leaves NT-01 unread.
    expect(setterCallsFor(DEMO_NOTIFICATIONS)).toHaveLength(2);
    const next = applyNotificationCalls();
    expect(next.find((n) => n.id === "NT-01")!.read).toBe(false);
    expect(next.filter((n) => !n.read)).toHaveLength(2);
  });

  it("a network failure still marks the notification read locally", async () => {
    mockUnreachable();
    const store = captureStore();
    resetSetterCalls();
    const r = await store.markNotificationRead("NT-01");
    expect(r).toEqual({ ok: true });
    expect(setterCallsFor(DEMO_NOTIFICATIONS)).toHaveLength(1);
    const next = applyNotificationCalls();
    expect(next.find((n) => n.id === "NT-01")!.read).toBe(true);
    expect(next.filter((n) => !n.read)).toHaveLength(1);
  });

  it("a network failure still marks all notifications read locally", async () => {
    mockUnreachable();
    const store = captureStore();
    resetSetterCalls();
    const r = await store.markAllNotificationsRead();
    expect(r).toEqual({ ok: true });
    const next = applyNotificationCalls();
    expect(next).toHaveLength(4);
    expect(next.every((n) => n.read)).toBe(true);
  });

  it("a 404 on mark-all-read returns the error and leaves the list unchanged", async () => {
    mockHttpError(404, "Notification not found");
    const store = captureStore();
    resetSetterCalls();
    const r = await store.markAllNotificationsRead();
    expect(r).toEqual({ ok: false, error: "Notification not found" });
    // Optimistic mark-all + snapshot revert: the list is back to seed.
    expect(setterCallsFor(DEMO_NOTIFICATIONS)).toHaveLength(2);
    expect(applyNotificationCalls()).toEqual(DEMO_NOTIFICATIONS);
  });

  it("a decision recorded in demo mode creates a local notification in the server's shape", async () => {
    // No server to notify when the backend is unreachable — the
    // decision still has to show up on the notifications page.
    // ZT-1001 is Abebe Tesfaye; the seed list ends at NT-04.
    mockUnreachable();
    const store = captureStore();
    resetSetterCalls();
    const r = await store.makeDecision("ZT-1001", "Approved", "All checks pass.");
    expect(r).toEqual({ ok: true });
    const next = applyNotificationCalls();
    expect(next).toHaveLength(5);
    const created = next.find((n) => n.id === "NT-05")!;
    expect(created.title).toBe("Application approved: Abebe Tesfaye");
    expect(created.body).toContain("ZT-1001");
    expect(created.body).toContain("All checks pass.");
    expect(created.href).toBe("/applications/ZT-1001");
    expect(created.read).toBe(false);
    expect(created.createdAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
