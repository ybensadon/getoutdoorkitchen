import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DEFAULT_GA_MEASUREMENT_ID, gaMeasurementId } from "../src/lib/ga.ts";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("the GA tag is included only when GA_MEASUREMENT_ID is set", () => {
  assert.equal(gaMeasurementId({}), null);
  assert.equal(gaMeasurementId({ NODE_ENV: "production" }), null);
  assert.equal(gaMeasurementId({ NODE_ENV: "development" }), null);
  assert.equal(gaMeasurementId({ NODE_ENV: "test", GA_MEASUREMENT_ID: "" }), null);
  assert.equal(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: "   " }), null);
  assert.equal(gaMeasurementId({ GA_MEASUREMENT_ID: DEFAULT_GA_MEASUREMENT_ID }), DEFAULT_GA_MEASUREMENT_ID);
  assert.equal(gaMeasurementId({ NODE_ENV: "development", GA_MEASUREMENT_ID: "  G-TEST12345  " }), "G-TEST12345");

  const layout = read("src/app/layout.tsx");
  assert.match(layout, /const measurementId = gaMeasurementId\(\)/);
  assert.match(layout, /if \(!measurementId\) return null/);
  assert.match(layout, /<GoogleAnalytics measurementId=\{measurementId\} \/>/);
  const tag = read("src/components/GoogleAnalytics.tsx");
  assert.match(tag, /https:\/\/www\.googletagmanager\.com\/gtag\/js\?id=\$\{measurementId\}/);
  assert.match(tag, /strategy="afterInteractive"/);
  assert.match(tag, /gtag\('config', '\$\{measurementId\}'\)/);
  assert.match(tag, /page_path: pathname/);
});

test("off, false, 0, and a non-measurement id omit the tag", () => {
  for (const value of ["off", "false", "0", "OFF", "False", "not-a-measurement-id", "UA-123"]) {
    assert.equal(gaMeasurementId({ NODE_ENV: "production", GA_MEASUREMENT_ID: value }), null, value);
  }
});

test("render.yaml sets the public measurement id on the web service only", () => {
  const yaml = read("render.yaml");
  const web = yaml.slice(yaml.indexOf("name: getoutdoorkitchen"), yaml.indexOf("name: gok-ingest-contractors"));
  assert.match(web, /key: GA_MEASUREMENT_ID\n\s+value: G-9SCSS88M96/);
  assert.equal(DEFAULT_GA_MEASUREMENT_ID, "G-9SCSS88M96");
  const rest = yaml.slice(yaml.indexOf("name: gok-ingest-contractors"));
  assert.doesNotMatch(rest, /GA_MEASUREMENT_ID/);
  assert.match(read(".env.example"), /GA_MEASUREMENT_ID/);
});

test("privacy describes Google Analytics without the old promise, and without tracking or detected", () => {
  const src = read("src/app/privacy/page.tsx");
  assert.match(src, /Google Analytics measures visits and pages viewed/);
  assert.match(src, /sets cookies in your browser, and sends those page views to Google/);
  assert.doesNotMatch(src, /If we add analytics/);
  const card = src.slice(src.indexOf("<h3>Analytics</h3>"), src.indexOf("<h3>Changes</h3>"));
  assert.doesNotMatch(card, /\btracking\b|\bdetected\b|\bIP\b/i);
});
