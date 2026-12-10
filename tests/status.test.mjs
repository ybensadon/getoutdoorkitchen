import { test } from "node:test";
import assert from "node:assert/strict";
import { verification, scoreFor, gate, overlap, countWords, citedFacts, isFresh } from "../scripts/lib/status.mjs";
import { cityEligibility } from "../src/lib/indexing.ts";

const ev = [{ url: "https://a.example/outdoor-kitchens", dedicated: true, count: 2, isEvidence: true }];

test("verified needs evidence + active or not-required license; hidden always wins", () => {
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "active", operatingStatus: "open" }).status, "verified");
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "not_required" }).status, "verified");
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "no_adapter" }).status, "candidate");
  assert.equal(verification({ evidenceJson: [], licenseStatus: "active" }).status, "candidate");
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "active", status: "hidden" }).status, "hidden");
  assert.equal(verification({ evidenceJson: ev, licenseStatus: "active", operatingStatus: "permanently_closed" }).status, "candidate");
});

test("score has no rating input and prefers evidence, license and proximity", () => {
  const a = scoreFor({ evidenceJson: ev, licenseStatus: "active" }, 5);
  const b = scoreFor({ evidenceJson: ev, licenseStatus: "active" }, 35);
  const c = scoreFor({ evidenceJson: ev, licenseStatus: "not_required" }, 5);
  assert.ok(a.score > b.score && a.score > c.score);
  assert.deepEqual(Object.keys(a.inputs).sort(), ["dedicatedPage", "distanceKm", "evidencePages", "licenseStatus", "mentions", "yearsLicensed"]);
});

test("JS gate matches src/lib/indexing.ts cityEligibility", () => {
  const base = { verifiedContractors: 5, citySpecificWords: 650, citedLocalFacts: 3, maxOverlap: 0.1, dataFresh: true, approved: true };
  const cases = [
    base,
    { ...base, verifiedContractors: 2 },
    { ...base, verifiedContractors: 3 },
    { ...base, verifiedContractors: 4, approved: false },
    { ...base, approved: false },
    { ...base, citySpecificWords: 599 },
    { ...base, citedLocalFacts: 2 },
    { ...base, maxOverlap: 0.4 },
    { ...base, dataFresh: false },
  ];
  for (const s of cases) {
    const ts = cityEligibility(s);
    const js = gate(s);
    assert.equal(js.disposition, ts.disposition, JSON.stringify(s));
    assert.deepEqual(js.reasons, ts.reasons);
  }
  assert.equal(cityEligibility(base).indexable, true);
  assert.equal(cityEligibility({ ...base, verifiedContractors: 2 }).rendered, false);
  assert.equal(cityEligibility({ ...base, approved: false }).disposition, "noindex");
});

test("overlap, word counts, cited facts and freshness", () => {
  const t = "build the cook line under a roof so summer evenings stay comfortable";
  assert.equal(overlap(t, t), 1);
  assert.equal(overlap(t, "completely different words about granite counters and sinks today"), 0);
  assert.equal(countWords("Austin's permit office, 2026 rules."), 5);
  assert.equal(citedFacts([{ text: "x", sourceUrl: "https://a.gov" }, { text: "y" }, { text: "z", sourceUrl: "ftp://x" }]).length, 1);
  const now = new Date("2026-12-09T00:00:00Z");
  assert.equal(isFresh({ evidenceCheckedAt: "2026-10-01", licenseCheckedAt: "2026-09-01" }, now), true);
  assert.equal(isFresh({ evidenceCheckedAt: "2026-08-01", licenseCheckedAt: "2026-09-01" }, now), false);
  assert.equal(isFresh({ evidenceCheckedAt: "2026-10-01", licenseCheckedAt: null }, now), false);
});
