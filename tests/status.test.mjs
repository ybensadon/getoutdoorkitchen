import { test } from "node:test";
import assert from "node:assert/strict";
import { verification, scoreFor, gate, countWords, citedFacts, isFresh, refreshStatusesAndGates, EXCLUDE_INACTIVE_LICENSE } from "../scripts/lib/status.mjs";
import { cityEligibility, CITY_GATES } from "../src/lib/indexing.ts";

const ev = [{ url: "https://a.example/outdoor-kitchens", dedicated: true, count: 2, isEvidence: true }];

test("a builder is published on website evidence alone; a license match is never required", () => {
  for (const licenseStatus of ["active", "not_required", "unknown", "no_adapter", "not_found", "name_mismatch"]) {
    assert.equal(verification({ evidenceJson: ev, licenseStatus, operatingStatus: "open" }).status, "verified", licenseStatus);
  }
});

test("builders without outdoor-kitchen evidence never show, even with an active license", () => {
  assert.equal(verification({ evidenceJson: [], licenseStatus: "active" }).status, "candidate");
  assert.equal(verification({ evidenceJson: null, licenseStatus: "active" }).status, "candidate");
  assert.equal(verification({ evidenceJson: [{ url: "https://a.example/x", isEvidence: false }], licenseStatus: "active" }).status, "candidate");
});

test("closed businesses, inactive licenses and admin hides keep a builder off the list", () => {
  assert.equal(verification({ evidenceJson: ev, operatingStatus: "permanently_closed" }).status, "candidate");
  assert.equal(EXCLUDE_INACTIVE_LICENSE, true);
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "inactive" }).status, "candidate");
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "active", status: "hidden" }).status, "hidden");
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "unknown", status: "hidden" }).status, "hidden");
});

test("score has no rating input and prefers evidence, license and proximity", () => {
  const a = scoreFor({ evidenceJson: ev, licenseStatus: "active" }, 5);
  const b = scoreFor({ evidenceJson: ev, licenseStatus: "active" }, 35);
  const c = scoreFor({ evidenceJson: ev, licenseStatus: "not_required" }, 5);
  assert.ok(a.score > b.score && a.score > c.score);
  assert.deepEqual(Object.keys(a.inputs).sort(), ["dedicatedPage", "distanceKm", "evidencePages", "licenseStatus", "mentions", "yearsLicensed"]);
});

test("JS gate matches src/lib/indexing.ts cityEligibility", () => {
  const base = { verifiedContractors: 5, dataFresh: true, hidden: false };
  const cases = [
    base,
    { ...base, verifiedContractors: 0 },
    { ...base, verifiedContractors: 2 },
    { ...base, verifiedContractors: 3 },
    { ...base, verifiedContractors: 4 },
    { ...base, verifiedContractors: 40 },
    { ...base, dataFresh: false },
    { ...base, hidden: true },
    { ...base, verifiedContractors: 3, dataFresh: false },
  ];
  for (const s of cases) {
    const ts = cityEligibility(s);
    const js = gate(s);
    assert.equal(js.disposition, ts.disposition, JSON.stringify(s));
    assert.deepEqual(js.reasons, ts.reasons);
  }
});

test("city auto-publish thresholds: 404 below 3, noindex at 3-4, indexable at 5+ with fresh checks, hidden is 404", () => {
  assert.equal(CITY_GATES.minVerifiedToRender, 3);
  assert.equal(CITY_GATES.minVerifiedToIndex, 5);
  const at = (n, extra = {}) => cityEligibility({ verifiedContractors: n, dataFresh: true, hidden: false, ...extra });
  assert.equal(at(2).disposition, "not_rendered");
  assert.equal(at(3).disposition, "noindex");
  assert.equal(at(4).disposition, "noindex");
  assert.equal(at(5).disposition, "index");
  assert.equal(at(5).indexable, true);
  assert.equal(at(12, { dataFresh: false }).disposition, "noindex");
  assert.equal(at(12, { hidden: true }).rendered, false);
});

test("word counts, cited facts and freshness (website checks only; license checks don't matter)", () => {
  assert.equal(countWords("Austin's permit office, 2026 rules."), 5);
  assert.equal(citedFacts([{ text: "x", sourceUrl: "https://a.gov" }, { text: "y" }, { text: "z", sourceUrl: "ftp://x" }]).length, 1);
  const now = new Date("2026-12-09T00:00:00Z");
  assert.equal(isFresh({ evidenceCheckedAt: "2026-10-01", licenseCheckedAt: "2026-09-01" }, now), true);
  assert.equal(isFresh({ evidenceCheckedAt: "2026-10-01", licenseCheckedAt: null }, now), true);
  assert.equal(isFresh({ evidenceCheckedAt: "2026-08-01", licenseCheckedAt: "2026-09-01" }, now), false);
  assert.equal(isFresh({ evidenceCheckedAt: null }, now), false);
});

// In-memory stand-in for the Prisma calls refreshStatusesAndGates makes.
function fakeDb({ contractors, cities }) {
  return {
    contractors, cities,
    contractor: {
      findMany: async () => contractors,
      update: async ({ where, data }) => Object.assign(contractors.find((c) => c.id === where.id), data),
    },
    city: {
      findMany: async () => cities,
      update: async ({ where, data }) => Object.assign(cities.find((c) => c.id === where.id), data),
    },
    contractorCity: { update: async () => ({}) },
  };
}
const link = (cityId) => ({ cityId, distanceKm: 5 });
const recent = new Date(Date.now() - 10 * 86_400_000);
const builder = (id, o = {}) => ({ id, status: "candidate", operatingStatus: "open", evidenceJson: ev, evidenceCheckedAt: recent, licenseStatus: "unknown", licenseCheckedAt: null, cities: [link("c1")], ...o });

test("refresh publishes qualifying builders and cities automatically, with no approval field", async () => {
  const db = fakeDb({
    contractors: [
      ...[1, 2, 3, 4, 5].map((n) => builder("b" + n, { licenseStatus: n % 2 ? "active" : "no_adapter" })),
      builder("noev", { evidenceJson: [] }),
      builder("hid", { status: "hidden" }),
    ],
    cities: [{ id: "c1", cityText: null, localFactsJson: null, hiddenAt: null }],
  });
  const out = await refreshStatusesAndGates(db, () => {});
  const byId = Object.fromEntries(db.contractors.map((c) => [c.id, c.status]));
  assert.deepEqual([byId.b1, byId.b2, byId.b3, byId.b4, byId.b5], Array(5).fill("verified"));
  assert.equal(byId.noev, "candidate");
  assert.equal(byId.hid, "hidden");
  assert.equal(out.verified, 5);
  assert.deepEqual(db.cities[0].gateReasons, []); // indexable: 5 builders, fresh checks, nobody approved anything
  assert.equal(out.cities.index, 1);
});

test("refresh: 4 builders is noindex, 2 is not rendered, a hidden city is not rendered, stale checks are noindex", async () => {
  const mk = (n, extra = {}, cityExtra = {}) => fakeDb({
    contractors: Array.from({ length: n }, (_, i) => builder("b" + i, extra)),
    cities: [{ id: "c1", hiddenAt: null, ...cityExtra }],
  });
  assert.equal((await refreshStatusesAndGates(mk(4), () => {})).cities.noindex, 1);
  assert.equal((await refreshStatusesAndGates(mk(2), () => {})).cities.not_rendered, 1);
  assert.equal((await refreshStatusesAndGates(mk(6, {}, { hiddenAt: new Date() }), () => {})).cities.not_rendered, 1);
  const stale = mk(6, { evidenceCheckedAt: new Date(Date.now() - 120 * 86_400_000) });
  assert.equal((await refreshStatusesAndGates(stale, () => {})).cities.noindex, 1);
  assert.match(stale.cities[0].gateReasons.join(), /older than 90 days/);
});
