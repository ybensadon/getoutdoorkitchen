import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeName, namesMatch, normalizePhone, normalizeWebsite, domainOf, dedupe, mergeGroup, haversineKm } from "../scripts/lib/normalize.mjs";

test("normalizeName folds case, accents, punctuation and legal suffixes", () => {
  assert.equal(normalizeName("Acme Pavers & Stone, LLC"), "acme pavers and stone");
  assert.equal(normalizeName("The Outdoor Kitchen Co."), "outdoor kitchen");
  assert.equal(normalizeName("Piñon Hardscapes Inc"), "pinon hardscapes");
  assert.equal(normalizeName(""), "");
});

test("namesMatch accepts equal and DBA-style names, rejects different businesses", () => {
  assert.ok(namesMatch("Currin Outdoor Living, LLC.", "Currin Outdoor Living"));
  assert.ok(namesMatch("RIVERSIDE STONE WORKS INC", "Riverside Stone Works"));
  assert.ok(namesMatch("Smith Family Enterprises dba Hill Country Outdoor Living", "Hill Country Outdoor Living"));
  assert.ok(!namesMatch("Hill Country Outdoor Living", "Gulf Coast Outdoor Living"));
  assert.ok(!namesMatch("ABC Landscaping", "XYZ Landscaping"));
});

test("normalizePhone returns E.164 for valid US numbers only", () => {
  assert.equal(normalizePhone("(512) 555-0142"), "+15125550142");
  assert.equal(normalizePhone("+1 512.555.0142"), "+15125550142");
  assert.equal(normalizePhone("555-0142"), null);
  assert.equal(normalizePhone("(012) 555-0142"), null);
  assert.equal(normalizePhone(null), null);
});

test("normalizeWebsite and domainOf keep first-party sites and drop platforms", () => {
  assert.equal(normalizeWebsite("example-pavers.com/?utm_source=x#top"), "http://example-pavers.com/");
  assert.equal(domainOf("https://www.Example-Pavers.com/about"), "example-pavers.com");
  assert.equal(domainOf("https://www.facebook.com/acmepavers"), null);
  assert.equal(domainOf("https://acme.business.site"), null);
  assert.equal(normalizeWebsite("not a url"), null);
});

test("dedupe merges by domain, by phone, and by name within 1 km, transitively", () => {
  const recs = [
    { id: "a", name: "Acme Outdoor Living", domain: "acme.com", phone: null, lat: 30.0, lng: -97.0, confidence: 0.9 },
    { id: "b", name: "Acme Outdoor Living LLC", domain: null, phone: "+15125550100", lat: 30.001, lng: -97.0, confidence: 0.5 },
    { id: "c", name: "Acme OL", domain: "acme.com", phone: "+15125550100", lat: 30.2, lng: -97.2, confidence: 0.4 },
    { id: "d", name: "Acme Outdoor Living", domain: null, phone: null, lat: 31.0, lng: -97.0, confidence: 0.6 },
    { id: "e", name: "Other Stone", domain: "other.com", phone: null, lat: 30.0, lng: -97.0, confidence: 0.6 },
  ];
  const groups = dedupe(recs);
  const ids = groups.map((g) => g.map((r) => r.id).sort().join("")).sort();
  // a~c (domain), b~c (phone), a~b (name, <1 km); d has the same name but is 110 km away.
  assert.deepEqual(ids, ["abc", "d", "e"]);
  const merged = mergeGroup(groups.find((g) => g.length === 3));
  assert.equal(merged.domain, "acme.com");
  assert.equal(merged.phone, "+15125550100");
  assert.deepEqual(merged.sourceIds.sort(), ["a", "b", "c"]);
});

test("haversineKm is about right", () => {
  const d = haversineKm(30.2672, -97.7431, 29.4241, -98.4936); // Austin -> San Antonio
  assert.ok(d > 110 && d < 125, String(d));
});
