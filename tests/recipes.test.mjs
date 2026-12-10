import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const data = JSON.parse(readFileSync(new URL("../src/content/recipes.json", import.meta.url), "utf8"));
const METHODS = ["wood-fire-oven", "charcoal-grill", "smoker", "asado-parrilla", "shawarma-spit", "kamado", "griddle-plancha"];

test("2-3 recipes per method, unique slugs, required fields", () => {
  const slugs = new Set();
  for (const r of data.recipes) {
    assert.ok(!slugs.has(r.slug), "duplicate " + r.slug);
    slugs.add(r.slug);
    assert.match(r.slug, /^[a-z0-9-]+$/);
    assert.ok(METHODS.includes(r.method), r.slug);
    for (const k of ["title", "titleLead", "titleEm", "description", "yield", "photoQuery"]) assert.ok(r[k], r.slug + " " + k);
    assert.ok(r.steps.length >= 4 && r.ingredients.length >= 1 && r.fire.steps.length === 3 && r.fire.temps.length === 3 && r.timeline.length === 4 && r.stats.length === 4, r.slug);
    assert.ok(r.needs.length === 4 && r.needs.every((n) => /^[a-z0-9-]+$/.test(n.appliance)), r.slug);
    assert.ok(r.prepMinutes > 0 && r.cookMinutes > 0 && r.totalMinutes >= r.cookMinutes, r.slug);
    // Nobody has reviewed the starter set yet: it must not claim otherwise.
    assert.equal(r.reviewedBy, null);
  }
  for (const m of METHODS) {
    const n = data.recipes.filter((r) => r.method === m).length;
    assert.ok(n >= 2 && n <= 3, m + " has " + n);
    assert.ok(data.methods[m]?.blurb, m);
  }
});

test("food safety: poultry says 165°F, ground beef 160°F, whole cuts/seafood 145°F", () => {
  const text = (r) => JSON.stringify(r);
  for (const r of data.recipes) {
    const t = text(r).toLowerCase();
    if (/chicken|turkey|poultry/.test(r.title.toLowerCase())) assert.match(t, /165°f/, r.slug);
    if (/burger/.test(r.slug)) assert.match(t, /160°f/, r.slug);
    if (/shrimp|ribeye|lamb/.test(r.slug)) assert.match(t, /145°f/, r.slug);
  }
});

test("no invented claims of testing or reviews in recipe copy", () => {
  const all = JSON.stringify(data.recipes).toLowerCase();
  for (const phrase of ["tested by", "our test kitchen", "hand-written", "handwritten", "award", "best ever", "stars", "rated"]) {
    assert.ok(!new RegExp("\\b" + phrase + "\\b").test(all), phrase);
  }
});

test("recipes publish without approval; the sitemap logic still keys on reviewedBy + reviewedAt", () => {
  for (const r of data.recipes) assert.ok(r.publishedAt, r.slug + " has no publishedAt, so it would not look published");
  const src = readFileSync(new URL("../src/lib/recipes.ts", import.meta.url), "utf8");
  assert.match(src, /isRecipeIndexable = \(r: Recipe\) => isReviewed\(r\)/);
  const sm = readFileSync(new URL("../src/app/sitemap.ts", import.meta.url), "utf8");
  assert.match(sm, /RECIPES\.filter\(isRecipeIndexable\)/);
  // No recipe may claim a person tested it unless reviewedBy and reviewedAt are both set.
  for (const r of data.recipes) assert.ok(!r.reviewedBy && !r.reviewedAt, r.slug);
});
