import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PUBLIC_PAGE_CACHE_CONTROL, publicPageCacheControl } from "../src/lib/page-cache.mjs";

const DYNAMIC = "private, no-cache, no-store, max-age=0, must-revalidate";
const get = (url, extra = {}) =>
  publicPageCacheControl({ method: "GET", url, statusCode: 200, contentType: "text/html; charset=utf-8", current: DYNAMIC, ...extra });

test("public pages that Next.js marks dynamic become briefly cacheable", () => {
  for (const p of ["/", "/guides", "/guides/wood-fired-outdoor-kitchen", "/recipes", "/recipes/wood-fired-margherita", "/recipes/method/wood-fire-oven", "/cost-calculator", "/cost-calculator?layout=l-shape", "/contractors", "/contractors/austin-tx", "/contractors/how-we-choose", "/about", "/privacy", "/photo-credits"]) {
    assert.equal(get(p), PUBLIC_PAGE_CACHE_CONTROL, p);
  }
  assert.equal(get("/", { method: "HEAD" }), PUBLIC_PAGE_CACHE_CONTROL);
});

test("RSC payloads for client navigation use the same policy as the HTML", () => {
  assert.equal(get("/guides?_rsc=abc", { contentType: "text/x-component" }), PUBLIC_PAGE_CACHE_CONTROL);
});

test("sitemap.xml and robots.txt get the short public cache", () => {
  assert.equal(get("/sitemap.xml", { contentType: "application/xml", current: "public, max-age=0, must-revalidate" }), PUBLIC_PAGE_CACHE_CONTROL);
  assert.equal(get("/robots.txt", { contentType: "text/plain", current: "public, max-age=0, must-revalidate" }), PUBLIC_PAGE_CACHE_CONTROL);
});

test("API, admin and photo-asset routes are never changed", () => {
  for (const p of ["/api/nearby", "/api/health", "/api", "/admin", "/admin/photos", "/photo-assets/abcdefghijkl"]) {
    assert.equal(get(p), null, p);
    assert.equal(get(p, { contentType: "application/json", current: "private, no-store" }), null, p);
  }
});

test("errors, redirects and non-GET requests keep their headers", () => {
  assert.equal(get("/does-not-exist", { statusCode: 404 }), null);
  assert.equal(get("/guides/nope", { statusCode: 404 }), null);
  assert.equal(get("/ideas", { statusCode: 308 }), null);
  assert.equal(get("/", { statusCode: 301 }), null);
  assert.equal(get("/", { statusCode: 500 }), null);
  assert.equal(get("/", { method: "POST" }), null);
});

test("static assets and responses with their own caching policy are left alone", () => {
  assert.equal(get("/logo-512.png", { contentType: "image/png", current: "public, max-age=31536000, immutable" }), null);
  assert.equal(get("/_next/static/chunks/a.css", { contentType: "text/css", current: "public, max-age=31536000, immutable" }), null);
  assert.equal(get("/7baff4770111b6386eca347a72458837.txt", { contentType: "text/plain; charset=UTF-8", current: "public, max-age=0" }), null);
  assert.equal(get("/some-page", { current: "public, max-age=3600" }), null);
  assert.equal(get("/some.json", { contentType: "application/json", current: DYNAMIC }), null);
});

test("the public policy allows shared caching but keeps the browser lifetime short", () => {
  assert.match(PUBLIC_PAGE_CACHE_CONTROL, /^public, /);
  assert.doesNotMatch(PUBLIC_PAGE_CACHE_CONTROL, /no-store|private/);
  const maxAge = Number(/max-age=(\d+)/.exec(PUBLIC_PAGE_CACHE_CONTROL)[1]);
  assert.ok(maxAge > 0 && maxAge <= 300, `browser max-age ${maxAge}`);
});

test("production start applies the policy and keeps the old bind address and port", () => {
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.equal(pkg.scripts.start, "node scripts/start.mjs");
  const start = readFileSync(new URL("../scripts/start.mjs", import.meta.url), "utf8");
  assert.match(start, /publicPageCacheControl/);
  assert.match(start, /"0\.0\.0\.0"/);
  assert.match(start, /process\.env\.PORT/);
  assert.match(start, /dev: false/);
});
