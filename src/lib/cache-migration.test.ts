// Cycle 4 cache migration: a v1 cache holds gross principals; v2 must
// re-derive financed principals while keeping the user's demo work
// (decisions, notes, payment statuses) intact.
import {
  DEMO_CACHE_KEY,
  DEMO_CACHE_KEY_V1,
  loadDemoCache,
  migrateDemoCacheV1ToV2,
  saveDemoCache,
  type DemoCacheData,
  type DemoCacheStorage,
} from "./cache-migration";
import type { Application, Loan } from "./types";

function fakeStorage(entries: Record<string, string> = {}): DemoCacheStorage & { entries: Record<string, string> } {
  const store = { ...entries };
  return {
    entries: store,
    getItem: (k) => (k in store ? store[k] : null),
    setItem: (k, v) => { store[k] = v; },
    removeItem: (k) => { delete store[k]; },
  };
}

const app = (over: Partial<Application> = {}): Application => ({
  id: "ZT-1001",
  applicantName: "Abebe Tesfaye",
  phone: "+251 911 000 101",
  email: "abebe.demo@example.et",
  monthlyIncome: 85000,
  requestedAmount: 1200000,
  downPayment: 300000,
  propertyValue: 1500000,
  propertyType: "Agro-processing",
  location: "Bole, Addis Ababa",
  termYears: 15,
  annualRatePct: 12,
  status: "Decided",
  createdAt: "2026-11-20",
  documents: [],
  notes: [],
  decision: { outcome: "Approved", note: "All good.", decidedAt: "2026-11-25", decidedBy: "Officer" },
  ...over,
});

const loan = (over: Partial<Loan> = {}): Loan => ({
  id: "LN-2002",
  applicationId: "ZT-1001",
  borrowerName: "Abebe Tesfaye",
  principal: 1200000, // v1 gross figure
  annualRatePct: 12,
  termYears: 15,
  startDate: "2026-10-01",
  monthlyPayment: 14777,
  payments: [
    { id: "LN-2002-P1", dueDate: "2026-10-01", amount: 12000, status: "Paid", paidDate: "2026-10-01", interestOnly: true },
    { id: "LN-2002-P2", dueDate: "2026-11-01", amount: 12000, status: "Missed", interestOnly: true },
    { id: "LN-2002-P3", dueDate: "2026-12-01", amount: 12000, status: "Due", interestOnly: true },
  ],
  watchlist: "Amber",
  watchReasons: ["One missed payment (Nov 2026)"],
  notes: [{ id: "n-1", text: "Borrower called.", nextAction: "Call again.", createdAt: "2026-12-01", author: "Officer" }],
  graceYears: 1,
  ...over,
});

describe("migrateDemoCacheV1ToV2", () => {
  it("re-derives the financed principal and rebuilds payment amounts", () => {
    const migrated = migrateDemoCacheV1ToV2({
      applications: [app()],
      appraisals: [],
      loans: [loan()],
    });
    expect(migrated).not.toBeNull();
    const l = migrated!.loans[0];
    expect(l.principal).toBe(900000);
    expect(l.monthlyPayment).toBe(11083);
    expect(l.payments.map((p) => p.amount)).toEqual([9000, 9000, 9000]);
  });

  it("preserves decisions, notes, watchlist and payment statuses", () => {
    const migrated = migrateDemoCacheV1ToV2({
      applications: [app()],
      appraisals: [],
      loans: [loan()],
    });
    const l = migrated!.loans[0];
    expect(l.payments.map((p) => p.status)).toEqual(["Paid", "Missed", "Due"]);
    expect(l.payments[0].paidDate).toBe("2026-10-01");
    expect(l.watchlist).toBe("Amber");
    expect(l.watchReasons).toEqual(["One missed payment (Nov 2026)"]);
    expect(l.notes).toHaveLength(1);
    expect(migrated!.applications[0].decision?.outcome).toBe("Approved");
  });

  it("rewrites the disbursement total embedded in the tranche wording", () => {
    const migrated = migrateDemoCacheV1ToV2({
      applications: [app({ id: "ZT-1006", requestedAmount: 1500000, downPayment: 400000 })],
      appraisals: [],
      loans: [loan({
        id: "LN-2001",
        applicationId: "ZT-1006",
        principal: 1500000,
        monthlyPayment: 18471,
        disbursementStage: "Tranche 1 of 3 disbursed — ETB 600,000 of ETB 1,500,000",
      })],
    });
    expect(migrated!.loans[0].disbursementStage).toBe(
      "Tranche 1 of 3 disbursed — ETB 600,000 of ETB 1,100,000",
    );
  });

  it("leaves a loan that already carries the financed principal untouched", () => {
    const alreadyNet = loan({ principal: 900000, monthlyPayment: 11083 });
    const migrated = migrateDemoCacheV1ToV2({
      applications: [app()],
      appraisals: [],
      loans: [alreadyNet],
    });
    expect(migrated!.loans[0]).toBe(alreadyNet);
  });

  it("keeps a loan with no application in the cache exactly as cached", () => {
    const prior = loan({ id: "LN-2004", applicationId: "ZT-1002", principal: 900000 });
    const migrated = migrateDemoCacheV1ToV2({
      applications: [app()],
      appraisals: [],
      loans: [prior],
    });
    expect(migrated!.loans[0]).toBe(prior);
  });

  it("returns null for a value that is not a v1 cache", () => {
    expect(migrateDemoCacheV1ToV2(null)).toBeNull();
    expect(migrateDemoCacheV1ToV2("junk")).toBeNull();
    expect(migrateDemoCacheV1ToV2({})).toBeNull();
    expect(migrateDemoCacheV1ToV2({ applications: [], loans: "nope" })).toBeNull();
  });
});

describe("loadDemoCache / saveDemoCache", () => {
  it("migrates v1 in place: writes v2, deletes v1, returns migrated data", () => {
    const storage = fakeStorage({
      [DEMO_CACHE_KEY_V1]: JSON.stringify({
        applications: [app()],
        appraisals: [],
        loans: [loan()],
      }),
    });
    const loaded = loadDemoCache(storage);
    expect(loaded!.loans[0].principal).toBe(900000);
    expect(storage.entries[DEMO_CACHE_KEY]).toBeDefined();
    expect(storage.entries[DEMO_CACHE_KEY_V1]).toBeUndefined();
    // Second load reads the v2 entry, not the (now deleted) v1 one.
    expect(loadDemoCache(storage)!.loans[0].principal).toBe(900000);
  });

  it("prefers v2 when both keys exist and never touches v1 data", () => {
    const v2: DemoCacheData = { applications: [app()], appraisals: [], loans: [loan({ principal: 900000 })] };
    const storage = fakeStorage({
      [DEMO_CACHE_KEY]: JSON.stringify(v2),
      [DEMO_CACHE_KEY_V1]: JSON.stringify({
        applications: [app()],
        appraisals: [],
        loans: [loan()],
      }),
    });
    expect(loadDemoCache(storage)!.loans[0].principal).toBe(900000);
    expect(storage.entries[DEMO_CACHE_KEY_V1]).toBeDefined(); // untouched
  });

  it("drops an unusable v1 value and returns null", () => {
    const storage = fakeStorage({ [DEMO_CACHE_KEY_V1]: "not json{" });
    expect(loadDemoCache(storage)).toBeNull();
    expect(storage.entries[DEMO_CACHE_KEY_V1]).toBeUndefined();
  });

  it("saveDemoCache writes v2 and removes any v1 key", () => {
    const storage = fakeStorage({ [DEMO_CACHE_KEY_V1]: "{}" });
    saveDemoCache(storage, { applications: [app()], appraisals: [], loans: [loan()] });
    expect(JSON.parse(storage.entries[DEMO_CACHE_KEY]).loans[0].id).toBe("LN-2002");
    expect(storage.entries[DEMO_CACHE_KEY_V1]).toBeUndefined();
  });
});

it("removes officer analysis from existing and new shared browser caches", () => {
  const sample = app();
  sample.documents = [{id:"id",label:"ID",required:true,complete:false,stage:"pending_review",aiReason:"Officer only"}];
  const data = {applications:[sample], appraisals:[], loans:[]};
  const storage = fakeStorage({[DEMO_CACHE_KEY]: JSON.stringify(data)});
  expect(loadDemoCache(storage)?.applications[0].documents[0].stage).toBe("submitted");
  expect(storage.entries[DEMO_CACHE_KEY]).not.toContain("Officer only");
  saveDemoCache(storage, data);
  expect(storage.entries[DEMO_CACHE_KEY]).not.toContain("Officer only");
});
