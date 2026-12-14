import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildSitemap, isoDate, newest, SITEMAP_EXCLUDED } from "../src/lib/sitemap-rules.ts";
import { PAGE_UPDATED } from "../src/content/page-dates.ts";
import { variantSrc } from "../src/lib/photo-variant-src.ts";
import { recipeTitle, fullTitleLength, TITLE_MAX } from "../src/lib/title.ts";
import { CALCULATOR_INDEXABLE, computeLinkGate, isLinkable } from "../src/lib/link-gate.ts";

const SITE = "https://www.getoutdoorkitchen.com";
const base = {
  siteUrl: SITE,
  pages: { "/": "2026-12-10", "/guides": "2026-12-10", "/about": "2026-12-10", "/contractors/how-we-choose": "2026-12-10", "/privacy": "2026-12-09", "/photo-credits": "2026-12-09" },
  guides: [{ slug: "planning-your-outdoor-kitchen-layout", updated: "2026-12-09" }],
  recipes: [],
  indexableMethods: [],
  recipesHubIndexable: false,
  cities: [],
};

test("sitemap: /privacy and /photo-credits are never listed, even if passed in", () => {
  const urls = buildSitemap(base).map((e) => e.url);
  for (const p of SITEMAP_EXCLUDED) assert.ok(!urls.includes(SITE + p), p);
  assert.ok(urls.includes(SITE));
  assert.ok(urls.includes(SITE + "/about"));
  assert.ok(!Object.keys(PAGE_UPDATED).some((p) => (SITEMAP_EXCLUDED).includes(p)));
});

test("sitemap: every entry has a real lastmod, and an entry without a real date is dropped", () => {
  const map = buildSitemap({ ...base, pages: { ...base.pages, "/bad": "soon", "/blank": "" }, guides: [{ slug: "no-date" }] });
  for (const e of map) assert.ok(!Number.isNaN(new Date(e.lastModified).getTime()), e.url);
  assert.ok(!map.some((e) => e.url.endsWith("/bad") || e.url.endsWith("/blank") || e.url.endsWith("/no-date")));
});

test("sitemap: city pages use the newest check date, and /contractors appears only with a city", () => {
  assert.ok(!buildSitemap(base).some((e) => e.url === SITE + "/contractors"));
  const map = buildSitemap({
    ...base,
    cities: [
      { path: "/contractors/austin-tx", lastVerified: new Date("2026-12-08T10:00:00Z") },
      { path: "/contractors/dallas-tx", lastVerified: "2026-12-09T12:30:00Z" },
    ],
  });
  const by = Object.fromEntries(map.map((e) => [e.url, e.lastModified]));
  assert.equal(by[SITE + "/contractors/austin-tx"], "2026-12-08T10:00:00.000Z");
  assert.equal(by[SITE + "/contractors"], "2026-12-09T12:30:00.000Z");
});

test("sitemap: recipes, methods and the hub carry the reviewed date, and only when indexable", () => {
  const recipes = [
    { slug: "a", method: "smoker", reviewedAt: "2026-12-20", publishedAt: "2026-12-09" },
    { slug: "b", method: "smoker", reviewedAt: "2026-12-22", publishedAt: "2026-12-09" },
  ];
  assert.ok(!buildSitemap(base).some((e) => e.url.includes("/recipes")));
  const map = buildSitemap({ ...base, recipes, indexableMethods: ["smoker"], recipesHubIndexable: true });
  const by = Object.fromEntries(map.map((e) => [e.url, e.lastModified]));
  assert.equal(by[SITE + "/recipes/a"], "2026-12-20T00:00:00.000Z");
  assert.equal(by[SITE + "/recipes/method/smoker"], "2026-12-22T00:00:00.000Z");
  assert.equal(by[SITE + "/recipes"], "2026-12-22T00:00:00.000Z");
});

test("isoDate and newest reject made-up values", () => {
  assert.equal(isoDate(null), null);
  assert.equal(isoDate("tomorrow"), null);
  assert.equal(isoDate("2026-13-45"), null);
  assert.equal(newest([null, "x", "2026-12-01", new Date("2026-12-03T00:00:00Z")]), "2026-12-03T00:00:00.000Z");
});

test("photo variants: the smallest copy that is wide enough, else the original, else untouched", () => {
  const m = { "/photos/a.avif": { width: 1800, variants: [1200, 480, 800] }, "/photos/b.jpg": { width: 1100, variants: [480, 800] } };
  assert.equal(variantSrc("/photos/a.avif", 320, m), "/photos/a-480.avif");
  assert.equal(variantSrc("/photos/a.avif", 480, m), "/photos/a-480.avif");
  assert.equal(variantSrc("/photos/a.avif", 481, m), "/photos/a-800.avif");
  assert.equal(variantSrc("/photos/a.avif", 1200, m), "/photos/a-1200.avif");
  assert.equal(variantSrc("/photos/a.avif", 1800, m), "/photos/a.avif");
  assert.equal(variantSrc("/photos/b.jpg", 1200, m), "/photos/b.jpg");
  assert.equal(variantSrc("/photo-assets/abc", 800, m), "/photo-assets/abc");
});

test("photo manifest: every variant file exists and no stored photo is over 200 KB", async () => {
  const { statSync } = await import("node:fs");
  const m = JSON.parse(readFileSync(new URL("../src/lib/photo-variants.json", import.meta.url), "utf8"));
  for (const [src, e] of Object.entries(m)) {
    assert.ok(statSync(new URL("../public" + src, import.meta.url)).size <= 200 * 1024, src);
    for (const w of e.variants) assert.ok(statSync(new URL("../public" + variantSrc(src, w, m), import.meta.url)).size <= 200 * 1024, src + " " + w);
  }
});

test("recipe title tags fit in 60 characters with the site template, and keep the recipe name", () => {
  const data = JSON.parse(readFileSync(new URL("../src/content/recipes.json", import.meta.url), "utf8"));
  const short = { "wood-fire-oven": "Wood-fire oven", "charcoal-grill": "Charcoal grill", smoker: "Smoker", "asado-parrilla": "Asado", "shawarma-spit": "Shawarma", kamado: "Kamado", "griddle-plancha": "Griddle" };
  assert.ok(data.recipes.length >= 16);
  for (const r of data.recipes) {
    const t = recipeTitle(r.title, short[r.method]);
    assert.ok(fullTitleLength(t) <= TITLE_MAX, r.slug + ": " + t.title);
    assert.ok(t.title.startsWith(r.title) && /recipe/.test(t.title), r.slug + ": " + t.title);
  }
});

test("link gate: a section is linked only when its page is indexable", () => {
  const none = computeLinkGate({ indexableCities: 0, recipesHubIndexable: false });
  assert.equal(isLinkable(none, "/contractors"), false);
  assert.equal(isLinkable(none, "/recipes"), false);
  assert.equal(isLinkable(none, "/guides"), true);
  // Calculator indexing is its own flag, independent of cities and recipes.
  assert.equal(CALCULATOR_INDEXABLE, true);
  assert.equal(none.calculator, true);
  assert.equal(isLinkable(none, "/cost-calculator"), true);
  const some = computeLinkGate({ indexableCities: 1, recipesHubIndexable: true });
  assert.equal(isLinkable(some, "/contractors"), true);
  assert.equal(isLinkable(some, "/recipes"), true);
});

test("cost calculator is in the sitemap, with a self canonical and index,follow", () => {
  const prices = JSON.parse(readFileSync(new URL("../src/content/prices.json", import.meta.url), "utf8"));
  assert.equal(PAGE_UPDATED["/cost-calculator"], prices.checkedAt);
  const map = buildSitemap({ ...base, pages: { ...base.pages, "/cost-calculator": PAGE_UPDATED["/cost-calculator"] } });
  const entry = map.find((e) => e.url === SITE + "/cost-calculator");
  assert.ok(entry, "sitemap entry");
  assert.equal(entry.lastModified, "2026-12-12T00:00:00.000Z");
  // pageMetadata sets a self canonical. index: true omits robots (crawlers use index, follow); index: false is noindex, follow.
  const seo = readFileSync(new URL("../src/lib/seo.ts", import.meta.url), "utf8");
  assert.match(seo, /alternates: \{ canonical: path \}/);
  assert.match(seo, /url: path/);
  assert.match(seo, /index \? \{\} : \{ robots: \{ index: false, follow: true \} \}/);
  const page = readFileSync(new URL("../src/app/cost-calculator/page.tsx", import.meta.url), "utf8");
  assert.match(page, /path: "\/cost-calculator"/);
  assert.match(page, /index: CALCULATOR_INDEXABLE/);
  const sm = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.match(sm, /if \(!CALCULATOR_INDEXABLE\) delete pages\["\/cost-calculator"\]/);
});
