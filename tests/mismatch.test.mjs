import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { linkMismatch, usState } from "../scripts/lib/mismatch.mjs";

const portland = { slug: "portland-or", state: "OR", lat: 45.5152, lng: -122.6784, radiusKm: 40 };
const dc = { slug: "washington-dc", state: "DC", lat: 38.9072, lng: -77.0369, radiusKm: 40 };
const sf = { slug: "san-francisco-ca", state: "CA", lat: 37.7749, lng: -122.4194, radiusKm: 40 };

test("System Pavers (San Rafael, CA) is excluded from Portland, OR but kept on San Francisco", () => {
  const sp = { locality: "San Rafael", region: "CA", postcode: "94901", lat: 37.952, lng: -122.4938, licenseState: "CA" };
  const why = linkMismatch(sp, portland);
  assert.match(why, /^location_mismatch/);
  assert.match(why, /address state CA != OR/);
  assert.match(why, /license state CA != OR/);
  assert.equal(linkMismatch(sp, sf), null);
});

test("neighbouring-state suburbs inside the radius stay listed", () => {
  const vancouver = { locality: "Vancouver", region: "WA", postcode: "98660", lat: 45.6387, lng: -122.6615, licenseState: "WA" };
  assert.equal(linkMismatch(vancouver, portland), null);
  const bethesda = { locality: "Bethesda", region: "MD", postcode: "20814", lat: 38.9847, lng: -77.0947, licenseState: "MD" };
  assert.equal(linkMismatch(bethesda, dc), null);
});

test("same-state chains whose stored address is outside the radius are excluded", () => {
  const tulsa = { locality: "Tulsa", region: "OK", postcode: "74145", lat: 36.1, lng: -95.9, licenseState: "OK" };
  assert.match(linkMismatch(tulsa, { slug: "oklahoma-city-ok", state: "OK", lat: 35.4676, lng: -97.5164, radiusKm: 40 }), /outside the city radius/);
});

test("Texas 'not required' licenses are normal: kept at home, excluded when the stored location is far", () => {
  const okc = { slug: "x", state: "TX", lat: 29.7604, lng: -95.3698, radiusKm: 40 };
  assert.equal(linkMismatch({ locality: "Houston", region: "TX", lat: 29.8, lng: -95.4, licenseState: "TX" }, okc), null);
  assert.ok(linkMismatch({ locality: "San Antonio", region: "TX", lat: 29.5, lng: -98.5, licenseState: "TX" }, okc));
});

test("Canadian 'CA' (Ontario postcode) is not California; dirty region text is ignored", () => {
  assert.equal(usState("CA", "N8N 1A1"), "OTHER");
  assert.equal(usState("CA", "94901"), "CA");
  assert.equal(usState("Virginia Beach", "23454"), null);
  assert.equal(usState("US-OR", null), "OR");
  assert.equal(usState("Oregon", null), "OR");
});

test("without coordinates, a differing address or license state excludes the link", () => {
  assert.match(linkMismatch({ locality: "X", region: "CA", licenseState: "CA", lat: null, lng: null }, portland), /^state_mismatch/);
  assert.equal(linkMismatch({ locality: "X", region: "OR", lat: null, lng: null }, portland), null);
});

test("city pages, counts and the render gate skip excluded links", () => {
  const c = readFileSync(new URL("../src/lib/contractors.ts", import.meta.url), "utf8");
  assert.equal((c.match(/excludedReason: null/g) || []).length, 2);
  assert.match(readFileSync(new URL("../src/lib/city-gate.ts", import.meta.url), "utf8"), /excludedReason: null/);
});
