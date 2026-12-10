import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluatePage, pickLinks, extractLicenseNumbers, htmlToText } from "../scripts/lib/evidence.mjs";

test("htmlToText drops scripts and styles and decodes entities", () => {
  assert.equal(htmlToText("<p>Outdoor&nbsp;kitchens &amp; more</p><script>var outdoorKitchen=1<\/script>"), "Outdoor kitchens & more");
});

test("a dedicated outdoor-kitchen page with one mention is evidence", () => {
  const r = evaluatePage({ url: "https://acme.example/outdoor-kitchens/", html: "<title>Custom builds</title><p>We design outdoor kitchens.</p>" });
  assert.equal(r.isEvidence, true);
  assert.equal(r.dedicated, true);
  assert.equal(r.phrases["outdoor kitchen"], 1);
});

test("a home page needs two core mentions; pizza ovens alone are not enough", () => {
  assert.equal(evaluatePage({ url: "https://a.example/", html: "<p>Patios and an outdoor kitchen.</p>" }).isEvidence, false);
  assert.equal(evaluatePage({ url: "https://a.example/", html: "<p>Outdoor kitchens and BBQ islands.</p>" }).isEvidence, true);
  assert.equal(evaluatePage({ url: "https://a.example/", html: "<p>Pizza ovens. Pizza ovens.</p>" }).isEvidence, false);
});

test("pickLinks follows same-site outdoor-kitchen links first", () => {
  const html = '<a href="/about">About</a><a href="/services">Services</a><a href="https://other.example/outdoor-kitchens">x</a><a href="/outdoor-kitchens">Outdoor Kitchens</a><a href="/gallery.jpg">g</a>';
  assert.deepEqual(pickLinks(html, "https://www.acme.example/", 3), ["https://www.acme.example/outdoor-kitchens", "https://www.acme.example/services"]);
});

test("license numbers printed on sites are parsed per state", () => {
  assert.deepEqual(extractLicenseNumbers("CA Lic. #1012345 · Bonded", "CA"), ["1012345"]);
  assert.deepEqual(extractLicenseNumbers("CSLB 987654", "CA"), ["987654"]);
  assert.deepEqual(extractLicenseNumbers("Oregon CCB# 201234", "OR"), ["201234"]);
  assert.deepEqual(extractLicenseNumbers("WA Lic. ACMEOOL812KR", "WA"), ["ACMEOOL812KR"]);
  assert.deepEqual(extractLicenseNumbers("NC General Contractor License #75123", "NC"), ["75123"]);
  assert.deepEqual(extractLicenseNumbers("Call 512-555-0100", "CA"), []);
});
