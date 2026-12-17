import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GUIDES, guideCardLayout, renderableGuides } from "../src/content/guides.ts";
import { TITLE_MAX, fullTitleLength } from "../src/lib/title.ts";

const PUBLISHED = [
  "planning-your-outdoor-kitchen-layout",
  "outdoor-kitchen-countertop-materials",
  "outdoor-kitchen-on-a-deck",
  "outdoor-kitchen-counter-height-and-depth",
  "wood-fired-outdoor-kitchen",
];

test("the five published guides fill a 3-column grid without a lone card", () => {
  const guides = renderableGuides();
  assert.deepEqual(guides.map((g) => g.slug), PUBLISHED);
  for (const g of guides) assert.equal(g.published, true);
  const layout = guideCardLayout(guides.length);
  assert.equal(layout.className, "g g3");
  assert.equal(layout.cols, 3);
  assert.notEqual(guides.length % layout.cols, 1);
});

test("unpublished guides are never renderable", () => {
  const hidden = GUIDES.filter((g) => !g.published).map((g) => g.slug);
  assert.deepEqual(hidden, ["gas-electric-and-water-outside", "outdoor-kitchen-permits", "choosing-an-outdoor-kitchen-builder"]);
  const shown = new Set(renderableGuides().map((g) => g.slug));
  for (const slug of hidden) assert.equal(shown.has(slug), false);
});

test("guide card columns do not leave a single card on the last row", () => {
  for (const n of [2, 3, 4, 5, 6, 7, 8]) {
    const { cols } = guideCardLayout(n);
    assert.notEqual(n % cols, 1, `${n} cards in ${cols} columns`);
  }
});

test("published guide seo titles and descriptions fit the result limits", () => {
  const page = readFileSync(new URL("../src/app/guides/[slug]/page.tsx", import.meta.url), "utf8");
  assert.match(page, /title: g\.seoTitle \?\? g\.title/);
  assert.match(page, /absoluteTitle: !!g\.seoTitle/);
  assert.match(page, /description: g\.seoDescription \?\? g\.description \?\? g\.summary/);
  const expected = {
    "planning-your-outdoor-kitchen-layout": ["Outdoor Kitchen Layout: How to Plan and Organize It", "How to plan and organize an outdoor kitchen: 5 layouts, four zones, what to store in each, aisles, landing space, wind, smoke and utilities."],
    "wood-fired-outdoor-kitchen": ["Wood-Fired Outdoor Kitchen: Ovens, Grills & Clearances", "Plan a wood-fired outdoor kitchen: pizza oven and wood grill clearances from maker manuals, a noncombustible base, chimney, smoke, firewood and burn rules."],
    "outdoor-kitchen-counter-height-and-depth": ["Outdoor Kitchen Counter Height, Depth & Dimensions", "Outdoor kitchen counter height, depth and island dimensions from maker specs and NKBA: cabinets, grill cut-outs, bar knee space, backsplash, aisles."],
    "outdoor-kitchen-on-a-deck": ["Can You Build an Outdoor Kitchen on a Deck? What to Check", "Can you build an outdoor kitchen on a deck? Yes, if the framing is checked. Wood, composite and raised decks: load, fire safety, gas, power, permits."],
    "outdoor-kitchen-countertop-materials": ["Outdoor Kitchen Countertop Materials by Climate", "Granite, porcelain, concrete, tile or stainless outdoor kitchen countertops, compared by climate: sun, freeze-thaw and salt air. Sources linked."],
  };
  for (const g of renderableGuides()) {
    const updated = { "planning-your-outdoor-kitchen-layout": "2026-12-17", "wood-fired-outdoor-kitchen": "2026-12-17" };
    assert.equal(g.updated, updated[g.slug] ?? "2026-12-14", g.slug);
    assert.equal(g.seoTitle, expected[g.slug][0]);
    assert.equal(g.seoDescription, expected[g.slug][1]);
    assert.ok(g.seoTitle.length <= TITLE_MAX, g.seoTitle);
    assert.ok(fullTitleLength({ title: g.seoTitle, absolute: true }) <= TITLE_MAX);
    assert.ok(g.seoDescription.length <= 155, g.slug + " " + g.seoDescription.length);
  }
});

test("the homepage guide grid is built from published guides, not a single hardcoded card", () => {
  const src = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.match(src, /renderableGuides\(\)/);
  assert.match(src, /guideCardLayout\(guides\.length\)/);
  assert.match(src, /if \(!g\.published \|\| !body\) return null/);
  assert.match(src, /href="\/guides">All guides/);
  assert.match(src, /href="\/contractors\/how-we-choose">How we choose builders/);
  assert.doesNotMatch(src, /gas-electric-and-water-outside|outdoor-kitchen-permits|choosing-an-outdoor-kitchen-builder/);
  assert.doesNotMatch(src, /All outdoor kitchen guides|Coming soon/);
});
