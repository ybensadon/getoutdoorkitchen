// Article JSON-LD on /cost-calculator and the contractor city pages, matching the guide pages' Article markup,
// alongside the existing BreadcrumbList. Dates come only from real stored dates.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
// src/lib/seo.ts imports "./site" without an extension, which plain node cannot resolve: add a resolve hook first.
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\.[a-z]+$/i.test(specifier) && context.parentURL?.startsWith("file:")) {
      const candidate = new URL(specifier + ".ts", context.parentURL);
      if (fs.existsSync(candidate)) return nextResolve(candidate.href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { articleJsonLd, publisherJsonLd } = await import("../src/lib/seo.ts");
const { PAGE_UPDATED } = await import("../src/content/page-dates.ts");
const { SITE_URL } = await import("../src/lib/site.ts");

const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const prices = JSON.parse(read("src/content/prices.json"));

test("articleJsonLd: guide-style shape with Organization author/publisher and logo", () => {
  const ld = articleJsonLd({ siteUrl: "https://www.getoutdoorkitchen.com", path: "/cost-calculator", headline: "H", description: "D", dateModified: "2026-12-12" });
  assert.deepEqual(ld, {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: "H",
    description: "D",
    dateModified: "2026-12-12",
    author: publisherJsonLd("https://www.getoutdoorkitchen.com"),
    publisher: publisherJsonLd("https://www.getoutdoorkitchen.com"),
    mainEntityOfPage: "https://www.getoutdoorkitchen.com/cost-calculator",
  });
  assert.equal(ld.publisher.logo.url, "https://www.getoutdoorkitchen.com/logo-512.png");
  // Same fields the guide pages emit.
  const guide = read("src/app/guides/[slug]/page.tsx");
  for (const k of ["headline", "description", "dateModified", "author: publisherJsonLd(SITE_URL)", "publisher: publisherJsonLd(SITE_URL)", "mainEntityOfPage"]) assert.ok(guide.includes(k), k);
});

test("articleJsonLd: Date becomes YYYY-MM-DD; missing or invalid dates are left out, never invented", () => {
  assert.equal(articleJsonLd({ siteUrl: "s", path: "/p", headline: "h", dateModified: new Date("2026-12-15T18:00:00Z") }).dateModified, "2026-12-15");
  assert.equal("dateModified" in articleJsonLd({ siteUrl: "s", path: "/p", headline: "h", dateModified: null }), false);
  assert.equal("dateModified" in articleJsonLd({ siteUrl: "s", path: "/p", headline: "h", dateModified: "not a date" }), false);
  assert.equal("datePublished" in articleJsonLd({ siteUrl: "s", path: "/p", headline: "h" }), false);
  const round = JSON.parse(JSON.stringify(articleJsonLd({ siteUrl: "s", path: "/p", headline: "h" })));
  assert.equal(round["@type"], "Article");
});

test("/cost-calculator renders Article JSON-LD before the existing BreadcrumbList, dated from real price/content dates", () => {
  const src = read("src/app/cost-calculator/page.tsx");
  const a = src.indexOf("jsonLdScript(calculatorArticleLd(prices))");
  const b = src.indexOf("breadcrumbJsonLd(SITE_URL");
  assert.ok(a > 0 && b > a, "Article script present and before BreadcrumbList");
  assert.match(src, /PAGE_UPDATED\["\/cost-calculator"\]/);
  assert.match(src, /PAGE_PUBLISHED\["\/cost-calculator"\]/);
  assert.match(src, /prices\.checkedAt/);
  assert.match(prices.checkedAt, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(PAGE_UPDATED["/cost-calculator"], /^\d{4}-\d{2}-\d{2}$/);
  // Indexing rule unchanged.
  assert.match(src, /index: CALCULATOR_INDEXABLE/);
});

test("contractor city pages render Article JSON-LD with lastVerified, keeping BreadcrumbList and ItemList and noindex rules", () => {
  const src = read("src/app/contractors/[slug]/page.tsx");
  const a = src.indexOf("articleJsonLd({");
  const b = src.indexOf("breadcrumbJsonLd(SITE_URL, crumbs)");
  const c = src.indexOf("jsonLdScript(itemList)");
  assert.ok(a > 0 && b > a && c > b);
  assert.match(src, /dateModified: p\.lastVerified/);
  assert.match(src, /datePublished: CITY_PAGE_PUBLISHED/);
  assert.match(src, /index: p\.eligibility\.indexable/);
  assert.match(src, /WRITEUP|writeup\.disclosure/);
});

test("site URL used in structured data is the canonical www host", () => {
  assert.equal(SITE_URL, "https://www.getoutdoorkitchen.com");
});
