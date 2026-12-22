import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GUIDES, guideCardLayout, guidesHubGridClass, renderableGuides } from "../src/content/guides.ts";
import { TITLE_MAX, fullTitleLength } from "../src/lib/title.ts";

const PUBLISHED = [
  "planning-your-outdoor-kitchen-layout",
  "outdoor-kitchen-countertop-materials",
  "outdoor-kitchen-on-a-deck",
  "outdoor-kitchen-counter-height-and-depth",
  "wood-fired-outdoor-kitchen",
  "what-fits-in-an-8-ft-outdoor-kitchen",
  "what-fits-in-a-10-ft-outdoor-kitchen",
  "what-fits-in-a-12-ft-outdoor-kitchen",
  "what-fits-in-a-14-ft-outdoor-kitchen",
  "outdoor-kitchen-distance-from-house-and-clearances",
  "outdoor-kitchen-electrical-requirements",
  "outdoor-kitchen-plumbing-and-sink-guide",
  "outdoor-kitchen-gas-line-and-fuel-guide",
];

test("the published guides fill a grid without a lone card", () => {
  const guides = renderableGuides();
  assert.deepEqual(guides.map((g) => g.slug), PUBLISHED);
  for (const g of guides) assert.equal(g.published, true);
  // /guides hub: stays 3 columns; 13 cards leave one on the last row, so the last card spans the row (g-fill).
  const hub = readFileSync(new URL("../src/app/guides/page.tsx", import.meta.url), "utf8");
  assert.match(hub, /className=\{guidesHubGridClass\(published\.length\)\}/);
  assert.equal(guidesHubGridClass(12), "g g3");
  assert.equal(guidesHubGridClass(guides.length), "g g3 g-fill");
  assert.equal(guides.length % 3, 1);
  const css = readFileSync(new URL("../src/app/guides/guide.css", import.meta.url), "utf8");
  assert.match(css, /\.g3\.g-fill > \.gcard-x:last-child\{grid-column:1\/-1/);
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
    "what-fits-in-an-8-ft-outdoor-kitchen": ["What Fits in an 8-Ft Outdoor Kitchen?", "What fits in an 8 ft outdoor kitchen: one grill, landing space and a compact fridge or ice bin, what crowds the run, clearances and power."],
    "what-fits-in-a-10-ft-outdoor-kitchen": ["What Fits in a 10-Ft Outdoor Kitchen?", "What fits in a 10 ft outdoor kitchen: a built-in grill, fridge or ice bin, an optional bar sink, bar seating and utility rough-ins."],
    "what-fits-in-a-12-ft-outdoor-kitchen": ["What Fits in a 12-Ft Outdoor Kitchen?", "What fits in a 12 ft outdoor kitchen, straight or L-shaped: grill, pizza oven or griddle, sink, fridge and bar seating, zones and walkways."],
    "what-fits-in-a-14-ft-outdoor-kitchen": ["What Fits in a 14-Ft Outdoor Kitchen?", "What fits in a 14 ft outdoor kitchen: grill, griddle or side burner, sink and fridge on 168 in, straight or L-shaped with bar seating, and utilities."],
    "outdoor-kitchen-distance-from-house-and-clearances": ["Outdoor Kitchen Clearances & Distance From House", "How far should an outdoor kitchen be from the house? Clearances to siding, decks, roofs and pergolas from NFPA and grill manuals, plus walkway space."],
    "outdoor-kitchen-electrical-requirements": ["Outdoor Kitchen Electrical & GFCI Requirements", "Outdoor kitchen electrical requirements: what needs power, GFCI protection, outdoor outlets and covers, underground cable, rough-in and permits."],
    "outdoor-kitchen-plumbing-and-sink-guide": ["Outdoor Kitchen Plumbing, Sinks & Drainage Guide", "Outdoor kitchen plumbing and sink guide: full supply and sanitary drain, cold water only, or a no-plumbing ice bin, plus shutoffs, winter and sink space."],
    "outdoor-kitchen-gas-line-and-fuel-guide": ["Outdoor Kitchen Gas Line: Natural Gas vs Propane", "Outdoor kitchen gas line guide: natural gas vs propane, sizing for a grill plus side burner or heater, island ventilation, shutoff valve and permits."],
  };
  for (const g of renderableGuides()) {
    const updated = { "planning-your-outdoor-kitchen-layout": "2026-12-17", "wood-fired-outdoor-kitchen": "2026-12-17" };
    const batch = PUBLISHED.slice(5);
    assert.equal(g.updated, batch.includes(g.slug) ? "2026-12-22" : (updated[g.slug] ?? "2026-12-14"), g.slug);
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
