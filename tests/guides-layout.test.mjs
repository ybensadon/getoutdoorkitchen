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
  "what-fits-in-a-16-ft-outdoor-kitchen",
  "l-shaped-outdoor-kitchen-dimensions",
  "u-shaped-outdoor-kitchen-dimensions",
  "do-you-need-a-permit-for-an-outdoor-kitchen",
  "outdoor-kitchen-vent-hood-and-cover-guide",
  "outdoor-fridge-for-outdoor-kitchen",
  "winterizing-an-outdoor-kitchen-for-cold-climates",
  "cinder-block-and-cement-board-outdoor-kitchen-framing",
  "what-fits-in-a-6-ft-outdoor-kitchen",
  "straight-vs-l-shaped-outdoor-kitchen",
  "outdoor-kitchen-cabinet-materials",
  "outdoor-kitchen-flooring-and-pavers",
  "outdoor-kitchen-lighting-ideas",
  "outdoor-kitchen-backsplash-height-and-materials",
  "built-in-grill-cutout-dimensions",
  "galley-outdoor-kitchen-dimensions",
  "what-size-should-an-outdoor-kitchen-be",
  "is-an-outdoor-kitchen-worth-it",
  "can-you-build-your-own-outdoor-kitchen",
  "outdoor-kitchen-kits-vs-custom-built",
  "outdoor-kitchen-stucco-vs-stone-veneer",
  "outdoor-kitchen-maintenance-and-cleaning",
  "outdoor-kitchen-materials-for-hot-humid-and-coastal-climates",
  "outdoor-kitchen-on-a-sloped-patio",
];

test("the published guides fill a grid without a lone card", () => {
  const guides = renderableGuides();
  assert.deepEqual(guides.map((g) => g.slug), PUBLISHED);
  for (const g of guides) assert.equal(g.published, true);
  // /guides hub: stays 3 columns; 37 cards leave one card on the last row, which g-fill spans.
  const hub = readFileSync(new URL("../src/app/guides/page.tsx", import.meta.url), "utf8");
  assert.match(hub, /className=\{guidesHubGridClass\(published\.length\)\}/);
  assert.equal(guidesHubGridClass(12), "g g3");
  assert.equal(guidesHubGridClass(13), "g g3 g-fill");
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
    "galley-outdoor-kitchen-dimensions": ["Galley Outdoor Kitchen Dimensions & Clearances", "Galley outdoor kitchen dimensions: 42 to 48 in aisles, overall patio size, what fits in 12, 16 and 20 ft, bar seating and utilities."],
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
    "what-fits-in-a-16-ft-outdoor-kitchen": ["What Fits in a 16-Ft Outdoor Kitchen?", "What fits in a 16 ft outdoor kitchen: grill, pizza oven or griddle, sink, fridge and trash on 192 in, straight or L-shaped, and utilities."],
    "l-shaped-outdoor-kitchen-dimensions": ["L-Shaped Outdoor Kitchen Dimensions & Clearances", "L-shaped outdoor kitchen dimensions: 8x8, 10x8 and 12x8 ft vs straight runs, corner math, bar clearance, and when to upgrade to U or galley."],
    "u-shaped-outdoor-kitchen-dimensions": ["U-Shaped Outdoor Kitchen Dimensions & Clearances", "U-shaped outdoor kitchen dimensions: linear feet split across the back run and two legs, the 42 to 48 in aisle between the legs, bar seating and corners."],
    "do-you-need-a-permit-for-an-outdoor-kitchen": ["Do You Need a Permit for an Outdoor Kitchen?", "Do you need a permit for an outdoor kitchen? Gas, electrical, plumbing, roofs and setbacks, what often skips a permit, HOA approval and 811."],
    "outdoor-kitchen-vent-hood-and-cover-guide": ["Outdoor Kitchen Vent Hoods & Covered Patios", "Outdoor kitchen vent hoods: when a cover needs a hood, sizing from grill and hood manuals, ducting vs open sides, and insulated jackets."],
    "outdoor-fridge-for-outdoor-kitchen": ["Outdoor Kitchen Refrigerators: Ratings & Sizing", "Outdoor fridge for an outdoor kitchen: why indoor mini-fridges fail, 24 in cut-outs, front venting, GFCI circuits, and when a drop-in cooler is enough."],
    "winterizing-an-outdoor-kitchen-for-cold-climates": ["Winterizing an Outdoor Kitchen for Cold Climates", "Winterize an outdoor kitchen: drain sinks and ice makers, shut gas, choose covers, and pick freeze-thaw counters and 304 vs 316 stainless."],
    "cinder-block-and-cement-board-outdoor-kitchen-framing": ["Cinder Block vs Cement Board Outdoor Framing", "Cinder block vs steel stud and cement board outdoor kitchen framing, plus modular kits: deck weight, vents, fire resistance, stucco and stone."],
    "what-fits-in-a-6-ft-outdoor-kitchen": ["What Fits in a 6-Ft Outdoor Kitchen?", "What fits in a 6 ft outdoor kitchen: a grill with landing on both sides fits in 72 in, with little room left, and when to step up to 8 ft."],
    "straight-vs-l-shaped-outdoor-kitchen": ["Straight vs L-Shaped Outdoor Kitchen", "Straight vs L-shaped outdoor kitchen: patio size, zones, corner cabinet depth, seating, and when a U-shape fits. Designer presets for each footprint."],
    "outdoor-kitchen-cabinet-materials": ["Outdoor Kitchen Cabinet Materials Compared", "Outdoor kitchen cabinets: 304 vs 316 stainless, polymer, powder-coat and masonry, waterproofing, coastal corrosion, modular kits and door sizing."],
    "outdoor-kitchen-flooring-and-pavers": ["Outdoor Kitchen Flooring & Pavers Guide", "Outdoor kitchen flooring: pavers, stamped concrete, porcelain, stone and deck boards, plus building an island on existing pavers vs a slab."],
    "outdoor-kitchen-lighting-ideas": ["Outdoor Kitchen Lighting Ideas & Layers", "Outdoor kitchen lighting: task lights over grill and prep, under-counter LED, pendants, wet-location ratings, GFCI protection and circuit planning."],
    "outdoor-kitchen-backsplash-height-and-materials": ["Outdoor Kitchen Backsplash Height Guide", "Outdoor kitchen backsplash height and materials: grill vs prep walls, raised bar splashes, tile, stone and stainless, heat, grease and clearances."],
    "built-in-grill-cutout-dimensions": ["Built-In Grill Cutout Dimensions Guide", "Built-in grill cutout dimensions and island openings: size class vs the spec sheet, insulated jackets, vent panels, side-burner and drawer cut-outs."],
    "what-size-should-an-outdoor-kitchen-be": ["What Size Should an Outdoor Kitchen Be?", "What size should an outdoor kitchen be? Size ladder from 6 to 16 ft, landing space, seating, and links to every what-fits and dimensions guide."],
    "is-an-outdoor-kitchen-worth-it": ["Is an Outdoor Kitchen Worth It?", "Is an outdoor kitchen worth it? Use, climate, what drives cost, and a phased build. Price parts in the calculator."],
    "can-you-build-your-own-outdoor-kitchen": ["Can You Build Your Own Outdoor Kitchen?", "Can you build your own outdoor kitchen? DIY framing and finishes vs licensed gas, electrical and plumbing hookups, build order and permits."],
    "outdoor-kitchen-kits-vs-custom-built": ["Outdoor Kitchen Kits vs Custom Built", "Outdoor kitchen kits vs custom-built: what a kit includes or leaves out, footprint, utilities and finishes."],
    "outdoor-kitchen-stucco-vs-stone-veneer": ["Outdoor Kitchen Stucco vs Stone Veneer", "Outdoor kitchen stucco vs stone veneer vs brick: weight, cracks and freeze, finish and color, maintenance, and cement-board framing."],
    "outdoor-kitchen-maintenance-and-cleaning": ["Outdoor Kitchen Maintenance & Cleaning", "Outdoor kitchen maintenance: stainless care, sealing tops, gas leak checks, sink and drain flush, covers and spring start-up."],
    "outdoor-kitchen-materials-for-hot-humid-and-coastal-climates": ["Hot, Humid & Coastal Kitchen Materials", "Outdoor kitchen materials for heat, humidity and salt air: cabinets, 316 stainless, UV-stable tops, fasteners, drainage and rain protection."],
    "outdoor-kitchen-on-a-sloped-patio": ["Outdoor Kitchen on a Sloped Patio: Leveling & Drainage", "Outdoor kitchen on a sloped patio: measure the drop, level cabinets, keep rainwater draining, and plan terraces, gas, water and power."],
  };
  for (const g of renderableGuides()) {
    const updatedOnDec31 = new Set([
      "what-fits-in-a-12-ft-outdoor-kitchen",
      "outdoor-kitchen-electrical-requirements",
      "outdoor-kitchen-plumbing-and-sink-guide",
      "outdoor-kitchen-vent-hood-and-cover-guide",
      "winterizing-an-outdoor-kitchen-for-cold-climates",
      "cinder-block-and-cement-board-outdoor-kitchen-framing",
      "what-size-should-an-outdoor-kitchen-be",
      "is-an-outdoor-kitchen-worth-it",
      "can-you-build-your-own-outdoor-kitchen",
      "outdoor-kitchen-kits-vs-custom-built",
      "outdoor-kitchen-stucco-vs-stone-veneer",
      "outdoor-kitchen-maintenance-and-cleaning",
      "outdoor-kitchen-materials-for-hot-humid-and-coastal-climates",
      "what-fits-in-an-8-ft-outdoor-kitchen",
      "outdoor-kitchen-on-a-sloped-patio",
    ]);
    const updatedOnDec29 = new Set([
      "planning-your-outdoor-kitchen-layout",
      "outdoor-kitchen-countertop-materials",
      "outdoor-kitchen-on-a-deck",
      "outdoor-kitchen-counter-height-and-depth",
      "outdoor-kitchen-distance-from-house-and-clearances",
      "outdoor-kitchen-gas-line-and-fuel-guide",
      "l-shaped-outdoor-kitchen-dimensions",
      "u-shaped-outdoor-kitchen-dimensions",
      "what-fits-in-a-6-ft-outdoor-kitchen",
      "straight-vs-l-shaped-outdoor-kitchen",
      "outdoor-kitchen-cabinet-materials",
      "outdoor-kitchen-flooring-and-pavers",
      "outdoor-kitchen-lighting-ideas",
      "outdoor-kitchen-backsplash-height-and-materials",
      "built-in-grill-cutout-dimensions",
      "galley-outdoor-kitchen-dimensions",
    ]);
    const updatedOnDec28 = new Set([
      "what-fits-in-a-10-ft-outdoor-kitchen",
      "what-fits-in-a-16-ft-outdoor-kitchen",
      "do-you-need-a-permit-for-an-outdoor-kitchen",
      "outdoor-fridge-for-outdoor-kitchen",
    ]);
    const expectedDate = updatedOnDec31.has(g.slug) ? "2026-12-31" : updatedOnDec29.has(g.slug) ? "2026-12-29" : updatedOnDec28.has(g.slug) ? "2026-12-28" : "2026-12-24";
    assert.equal(g.updated, expectedDate, g.slug);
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

test("guides hub drops the redundant Live strip and uses the Outdoor kitchen guides heading", () => {
  const hub = readFileSync(new URL("../src/app/guides/page.tsx", import.meta.url), "utf8");
  assert.match(hub, /<h1 className="h1" style=\{\{ marginTop: 14 \}\}>Outdoor kitchen guides<\/h1>/);
  assert.doesNotMatch(hub, /Plan it like a/);
  assert.doesNotMatch(hub, /<b>Live<\/b>/);
  const css = readFileSync(new URL("../src/app/guides/guide.css", import.meta.url), "utf8");
  assert.match(css, /\.callout\{[^}]*background:var\(--saffron-soft\)/);
  assert.doesNotMatch(css, /\.callout\{[^}]*border-left:4px solid var\(--saffron\)/);
});
