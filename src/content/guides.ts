export type GuideCategory = "planning" | "utilities" | "materials" | "permits" | "hiring";

export const GUIDE_CATEGORIES: { id: GuideCategory; label: string }[] = [
  { id: "planning", label: "Planning" },
  { id: "utilities", label: "Utilities" },
  { id: "materials", label: "Materials" },
  { id: "permits", label: "Permits" },
  { id: "hiring", label: "Hiring" },
];

export type GuideEntry = {
  slug: string;
  category: GuideCategory;
  title: string;
  summary: string;
  /** Meta description for the guide page. Required for every published guide. */
  description?: string;
  /** Absolute title tag (no " · GetOutdoorKitchen" suffix). 60 characters or fewer. */
  seoTitle?: string;
  /** Meta description used when set. 155 characters or fewer. */
  seoDescription?: string;
  published: boolean;
  /** Real date the guide first went live (YYYY-MM-DD); Article datePublished. */
  publishedAt?: string;
  updated?: string;
  /** Which 1200x630 share crop to use for og:image and Article image (SHARE_IMAGES in src/lib/photos.ts). Defaults to the layout crop. */
  share?: "guideLayout" | "guideCountertops" | "guideDeck" | "guideDimensions" | "guideWoodFired";
};

/** Only published guides get a route and a sitemap entry. Unpublished ones are not shown. */
export const GUIDES: GuideEntry[] = [
  { slug: "planning-your-outdoor-kitchen-layout", category: "planning", title: "Planning your outdoor kitchen layout", summary: "Zones, storage, landing space, and the five layouts that work.", description: "Where the fire goes, where the food lands, what is stored where, and how guests move around it: zones, the five layouts, landing space, wind and utilities.", seoTitle: "Outdoor Kitchen Layout: How to Plan and Organize It", seoDescription: "How to plan and organize an outdoor kitchen: 5 layouts, four zones, what to store in each, aisles, landing space, wind, smoke and utilities.", published: true, publishedAt: "2026-12-09", updated: "2026-12-29" },
  { slug: "gas-electric-and-water-outside", category: "utilities", title: "Gas, electric and water outside", summary: "What to run where, and who you need to hire for it.", published: false },
  { slug: "outdoor-kitchen-countertop-materials", category: "materials", title: "Outdoor kitchen countertop materials", summary: "Granite, porcelain, concrete, tile and stainless, compared by sun, frost and salt.", description: "Compare granite, porcelain, concrete, tile and stainless outdoor kitchen countertops by climate: sun, freeze-thaw and salt air, with every source linked.", seoTitle: "Outdoor Kitchen Countertop Materials by Climate", seoDescription: "Granite, porcelain, concrete, tile or stainless outdoor kitchen countertops, compared by climate: sun, freeze-thaw and salt air. Sources linked.", published: true, publishedAt: "2026-12-10", updated: "2026-12-29", share: "guideCountertops" },
  { slug: "outdoor-kitchen-on-a-deck", category: "planning", title: "Outdoor kitchen on a deck: what to check", summary: "Weight, heat, gas, power and permits, before you set an island on the boards.", description: "Can you build an outdoor kitchen on a deck? Yes, if the framing is checked for the weight. Load, fire safety, gas, power and permits, with sources.", seoTitle: "Can You Build an Outdoor Kitchen on a Deck? What to Check", seoDescription: "Can you build an outdoor kitchen on a deck? Yes, if the framing is checked. Wood, composite and raised decks: load, fire safety, gas, power, permits.", published: true, publishedAt: "2026-12-10", updated: "2026-12-29", share: "guideDeck" },
  { slug: "outdoor-kitchen-counter-height-and-depth", category: "planning", title: "Outdoor kitchen counter height and depth", summary: "Cabinet, counter, bar and aisle dimensions, with the source for each number.", description: "Outdoor kitchen counter height, depth and dimensions: cabinet specs, grill cut-outs, bar seating and aisle clearances, each number linked to its source.", seoTitle: "Outdoor Kitchen Counter Height, Depth & Dimensions", seoDescription: "Outdoor kitchen counter height, depth and island dimensions from maker specs and NKBA: cabinets, grill cut-outs, bar knee space, backsplash, aisles.", published: true, publishedAt: "2026-12-10", updated: "2026-12-29", share: "guideDimensions" },
  { slug: "wood-fired-outdoor-kitchen", category: "planning", title: "Wood-fired outdoor kitchen: ovens, grills and clearances", summary: "Clearances, base, chimney, smoke and firewood for a wood-burning oven or grill.", description: "Planning a wood-fired outdoor kitchen: oven and grill clearances from two makers' manuals, the noncombustible base, chimney, smoke, firewood, ash and burn rules.", seoTitle: "Wood-Fired Outdoor Kitchen: Ovens, Grills & Clearances", seoDescription: "Plan a wood-fired outdoor kitchen: pizza oven and wood grill clearances from maker manuals, a noncombustible base, chimney, smoke, firewood and burn rules.", published: true, publishedAt: "2026-12-17", updated: "2026-12-24", share: "guideWoodFired" },
  { slug: "what-fits-in-an-8-ft-outdoor-kitchen", category: "planning", title: "What fits in an 8 ft outdoor kitchen", summary: "What an 8 ft straight run holds, what crowds it, and the clearances to check.", description: "What fits in an 8 ft outdoor kitchen: one grill, landing space and a compact cold or storage piece, what crowds the run, and clearance and power checks.", seoTitle: "What Fits in an 8-Ft Outdoor Kitchen?", seoDescription: "What fits in an 8 ft outdoor kitchen: one grill, landing space and a compact fridge or ice bin, what crowds the run, clearances and power.", published: true, publishedAt: "2026-12-22", updated: "2026-12-29", share: "guideDimensions" },
  { slug: "what-fits-in-a-10-ft-outdoor-kitchen", category: "planning", title: "What fits in a 10 ft outdoor kitchen", summary: "Grill, fridge, sink and bar seating on a 10 ft run, with the utilities to plan.", description: "What fits in a 10 ft outdoor kitchen: grill, fridge or ice bin, sink and bar seating, plus utility rough-ins.", seoTitle: "What Fits in a 10-Ft Outdoor Kitchen?", seoDescription: "What fits in a 10 ft outdoor kitchen: a built-in grill, fridge or ice bin, an optional bar sink, bar seating and utility rough-ins.", published: true, publishedAt: "2026-12-22", updated: "2026-12-28", share: "guideDimensions" },
  { slug: "what-fits-in-a-12-ft-outdoor-kitchen", category: "planning", title: "What fits in a 12 ft outdoor kitchen", summary: "12 ft straight vs L-shaped: grill, second cooker, sink, fridge and seating.", description: "What fits in a 12 ft outdoor kitchen, straight or L-shaped: grill, second cooker, sink, fridge and bar seating, with hot and cold zones and walkways.", seoTitle: "What Fits in a 12-Ft Outdoor Kitchen?", seoDescription: "What fits in a 12 ft outdoor kitchen, straight or L-shaped: grill, pizza oven or griddle, sink, fridge and bar seating, zones and walkways.", published: true, publishedAt: "2026-12-22", updated: "2026-12-29", share: "guideLayout" },
  { slug: "what-fits-in-a-14-ft-outdoor-kitchen", category: "planning", title: "What fits in a 14 ft outdoor kitchen", summary: "Grill, second cooker, sink and fridge on a 14 ft run, straight or L-shaped.", description: "What fits in a 14 ft outdoor kitchen: grill, second cooker, sink and fridge on a 168 in run, straight or L-shaped with bar seating, and utilities.", seoTitle: "What Fits in a 14-Ft Outdoor Kitchen?", seoDescription: "What fits in a 14 ft outdoor kitchen: grill, griddle or side burner, sink and fridge on 168 in, straight or L-shaped with bar seating, and utilities.", published: true, publishedAt: "2026-12-22", updated: "2026-12-24", share: "guideDimensions" },
  { slug: "outdoor-kitchen-distance-from-house-and-clearances", category: "planning", title: "Outdoor kitchen clearances and distance from the house", summary: "Distance from the house, walls, decks, covers and seating space, from NFPA and maker manuals.", description: "How far an outdoor kitchen should be from the house, and clearances to walls, decks, roofs and pergolas, plus bar and walkway space.", seoTitle: "Outdoor Kitchen Clearances & Distance From House", seoDescription: "How far should an outdoor kitchen be from the house? Clearances to siding, decks, roofs and pergolas from NFPA and grill manuals, plus walkway space.", published: true, publishedAt: "2026-12-22", updated: "2026-12-29", share: "guideWoodFired" },
  { slug: "outdoor-kitchen-electrical-requirements", category: "utilities", title: "Outdoor kitchen electrical and GFCI requirements", summary: "Power for fridges, kegerators, TVs and lights: GFCI, outdoor outlets, cable and permits.", description: "Outdoor kitchen electrical requirements: what needs power, GFCI protection, outdoor outlets and covers, running cable, rough-in and permits.", seoTitle: "Outdoor Kitchen Electrical & GFCI Requirements", seoDescription: "Outdoor kitchen electrical requirements: what needs power, GFCI protection, outdoor outlets and covers, underground cable, rough-in and permits.", published: true, publishedAt: "2026-12-22", updated: "2026-12-29" },
  { slug: "outdoor-kitchen-plumbing-and-sink-guide", category: "utilities", title: "Outdoor kitchen plumbing, sinks and drainage", summary: "Three ways to handle water and drainage, shutoffs, winter and fitting a sink.", description: "Outdoor kitchen plumbing and sinks: full supply and drain, cold water only, or no plumbing, plus shutoffs, winter and fitting a sink.", seoTitle: "Outdoor Kitchen Plumbing, Sinks & Drainage Guide", seoDescription: "Outdoor kitchen plumbing and sink guide: full supply and sanitary drain, cold water only, or a no-plumbing ice bin, plus shutoffs, winter and sink space.", published: true, publishedAt: "2026-12-22", updated: "2026-12-28" },
  { slug: "outdoor-kitchen-gas-line-and-fuel-guide", category: "utilities", title: "Outdoor kitchen gas line: natural gas vs propane", summary: "Fuel choice, sizing for several appliances, ventilation, shutoff and permits.", description: "Outdoor kitchen gas line guide: natural gas vs propane, sizing for several appliances, island ventilation, shutoff valve and permits.", seoTitle: "Outdoor Kitchen Gas Line: Natural Gas vs Propane", seoDescription: "Outdoor kitchen gas line guide: natural gas vs propane, sizing for a grill plus side burner or heater, island ventilation, shutoff valve and permits.", published: true, publishedAt: "2026-12-22", updated: "2026-12-29" },
  { slug: "what-fits-in-a-16-ft-outdoor-kitchen", category: "planning", title: "What fits in a 16 ft outdoor kitchen", summary: "Grill, second cooker, sink, fridge and trash on a 16 ft run, straight or L-shaped.", description: "What fits in a 16 ft outdoor kitchen: grill, second cooker, sink, fridge and trash on 192 in, straight or L-shaped, plus utilities and walkways.", seoTitle: "What Fits in a 16-Ft Outdoor Kitchen?", seoDescription: "What fits in a 16 ft outdoor kitchen: grill, pizza oven or griddle, sink, fridge and trash on 192 in, straight or L-shaped, and utilities.", published: true, publishedAt: "2026-12-24", updated: "2026-12-28", share: "guideDimensions" },
  { slug: "l-shaped-outdoor-kitchen-dimensions", category: "planning", title: "L-shaped outdoor kitchen dimensions and clearances", summary: "8x8, 10x8 and 12x8 ft L-shapes vs straight runs, corner math, bar clearance and when to go U or galley.", description: "L-shaped outdoor kitchen dimensions: 8x8, 10x8 and 12x8 ft footprints, dead-corner math, bar clearance, and when a U-shape or galley fits better.", seoTitle: "L-Shaped Outdoor Kitchen Dimensions & Clearances", seoDescription: "L-shaped outdoor kitchen dimensions: 8x8, 10x8 and 12x8 ft vs straight runs, corner math, bar clearance, and when to upgrade to U or galley.", published: true, publishedAt: "2026-12-24", updated: "2026-12-29", share: "guideLayout" },
  { slug: "u-shaped-outdoor-kitchen-dimensions", category: "planning", title: "U-shaped outdoor kitchen dimensions and clearances", summary: "Three runs, two corners and the aisle between the legs, with the designer's split of 18 to 24 linear ft.", description: "U-shaped outdoor kitchen dimensions: how linear feet split across the back run and two legs, the 42 to 48 in aisle between the legs, bar seating, corners and utilities.", seoTitle: "U-Shaped Outdoor Kitchen Dimensions & Clearances", seoDescription: "U-shaped outdoor kitchen dimensions: linear feet split across the back run and two legs, the 42 to 48 in aisle between the legs, bar seating and corners.", published: true, publishedAt: "2026-12-24", updated: "2026-12-29", share: "guideDimensions" },
  { slug: "do-you-need-a-permit-for-an-outdoor-kitchen", category: "permits", title: "Do you need a permit for an outdoor kitchen?", summary: "Gas, electrical, plumbing, roofs and setbacks: what usually needs a permit, and what often does not.", description: "Do you need a permit for an outdoor kitchen? Gas lines, circuits, plumbing, roofs and setbacks, plus HOA approval and calling 811 before you dig.", seoTitle: "Do You Need a Permit for an Outdoor Kitchen?", seoDescription: "Do you need a permit for an outdoor kitchen? Gas, electrical, plumbing, roofs and setbacks, what often skips a permit, HOA approval and 811.", published: true, publishedAt: "2026-12-24", updated: "2026-12-28" },
  { slug: "outdoor-kitchen-vent-hood-and-cover-guide", category: "planning", title: "Outdoor kitchen vent hoods and covered patio clearances", summary: "When a cover needs a hood, how to size it from the manuals, ducting vs open sides, and insulated jackets.", description: "Outdoor kitchen vent hoods and covers: when a patio, pergola or screened porch needs a hood, sizing from the manuals, ducting and insulated jackets.", seoTitle: "Outdoor Kitchen Vent Hoods & Covered Patios", seoDescription: "Outdoor kitchen vent hoods: when a cover needs a hood, sizing from grill and hood manuals, ducting vs open sides, and insulated jackets.", published: true, publishedAt: "2026-12-24", updated: "2026-12-29", share: "guideWoodFired" },
  { slug: "outdoor-fridge-for-outdoor-kitchen", category: "utilities", title: "Outdoor kitchen refrigerators: ratings, sizing and cut-outs", summary: "Why indoor mini-fridges fail outdoors, 24 in cut-outs, front venting, GFCI power, and when a cooler is enough.", description: "Outdoor fridge for an outdoor kitchen: outdoor ratings, 24 in undercounter cut-outs, front venting, GFCI power, and when a drop-in cooler is enough.", seoTitle: "Outdoor Kitchen Refrigerators: Ratings & Sizing", seoDescription: "Outdoor fridge for an outdoor kitchen: why indoor mini-fridges fail, 24 in cut-outs, front venting, GFCI circuits, and when a drop-in cooler is enough.", published: true, publishedAt: "2026-12-24", updated: "2026-12-28" },
  { slug: "winterizing-an-outdoor-kitchen-for-cold-climates", category: "materials", title: "Winterizing an outdoor kitchen and cold-climate materials", summary: "Drain water lines, sinks and ice makers, shut gas, choose covers, and pick freeze-thaw counters and stainless.", description: "Winterizing an outdoor kitchen: drain water lines, sinks and ice makers, shut gas, choose covers, and pick freeze-thaw counters and stainless steel.", seoTitle: "Winterizing an Outdoor Kitchen for Cold Climates", seoDescription: "Winterize an outdoor kitchen: drain sinks and ice makers, shut gas, choose covers, and pick freeze-thaw counters and 304 vs 316 stainless.", published: true, publishedAt: "2026-12-24", updated: "2026-12-29", share: "guideCountertops" },
  { slug: "cinder-block-and-cement-board-outdoor-kitchen-framing", category: "materials", title: "Outdoor kitchen framing: cinder block vs steel stud and cement board", summary: "Block, steel studs with cement board, or a modular kit: weight, fire resistance, vents and finishes.", description: "Cinder block outdoor kitchen framing vs steel studs and cement board vs modular kits: weight on slabs and decks, vents, fire resistance and finishes.", seoTitle: "Cinder Block vs Cement Board Outdoor Framing", seoDescription: "Cinder block vs steel stud and cement board outdoor kitchen framing, plus modular kits: deck weight, vents, fire resistance, stucco and stone.", published: true, publishedAt: "2026-12-24", updated: "2026-12-29", share: "guideDeck" },
  { slug: "what-fits-in-a-6-ft-outdoor-kitchen", category: "planning", title: "What fits in a 6 ft outdoor kitchen", summary: "A 6 ft run holds a grill with landing on both sides, with little room for anything else, and when to step up to 8 ft.", description: "What fits in a 6 ft outdoor kitchen: a 72 in run can hold a grill with landing on both sides, with little room left, and when to step up to 8 ft.", seoTitle: "What Fits in a 6-Ft Outdoor Kitchen?", seoDescription: "What fits in a 6 ft outdoor kitchen: a grill with landing on both sides fits in 72 in, with little room left, and when to step up to 8 ft.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29", share: "guideDimensions" },
  { slug: "straight-vs-l-shaped-outdoor-kitchen", category: "planning", title: "Straight vs L-shaped outdoor kitchen", summary: "Straight run vs L vs U by patio size, zones, corner depth, seating and what drives cost.", description: "Straight vs L-shaped outdoor kitchen: which footprint fits the patio, work zones, corner cabinet depth, seating, and designer presets for each shape.", seoTitle: "Straight vs L-Shaped Outdoor Kitchen", seoDescription: "Straight vs L-shaped outdoor kitchen: patio size, zones, corner cabinet depth, seating, and when a U-shape fits. Designer presets for each footprint.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29", share: "guideLayout" },
  { slug: "outdoor-kitchen-cabinet-materials", category: "materials", title: "Outdoor kitchen cabinet materials", summary: "304 vs 316 stainless, polymer, powder-coat and masonry, plus waterproofing, modular kits and door sizing.", description: "Outdoor kitchen cabinet materials: 304 vs 316 stainless, polymer, powder-coat and masonry, waterproofing, coastal corrosion, modular vs built-in, and door sizing.", seoTitle: "Outdoor Kitchen Cabinet Materials Compared", seoDescription: "Outdoor kitchen cabinets: 304 vs 316 stainless, polymer, powder-coat and masonry, waterproofing, coastal corrosion, modular kits and door sizing.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29", share: "guideCountertops" },
  { slug: "outdoor-kitchen-flooring-and-pavers", category: "materials", title: "Outdoor kitchen flooring and pavers", summary: "Pavers, concrete, porcelain, stone and deck boards under a grill, and building an island on existing pavers.", description: "Outdoor kitchen flooring and pavers: what holds up under a grill, slip and grease, heat, and building an island on existing pavers vs a slab.", seoTitle: "Outdoor Kitchen Flooring & Pavers Guide", seoDescription: "Outdoor kitchen flooring: pavers, stamped concrete, porcelain, stone and deck boards, plus building an island on existing pavers vs a slab.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29", share: "guideDeck" },
  { slug: "outdoor-kitchen-lighting-ideas", category: "utilities", title: "Outdoor kitchen lighting ideas", summary: "Task lighting, under-counter LED, pendants, wet-location ratings and GFCI circuit planning.", description: "Outdoor kitchen lighting: task lights over the grill and prep, under-counter LED, pergola pendants, wet-location ratings, GFCI and circuit planning.", seoTitle: "Outdoor Kitchen Lighting Ideas & Layers", seoDescription: "Outdoor kitchen lighting: task lights over grill and prep, under-counter LED, pendants, wet-location ratings, GFCI protection and circuit planning.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29" },
  { slug: "outdoor-kitchen-backsplash-height-and-materials", category: "materials", title: "Outdoor kitchen backsplash height and materials", summary: "Backsplash height behind grills vs prep, raised bar splashes, tile, stone and stainless, heat and grease.", description: "Outdoor kitchen backsplash height and materials: grill vs prep walls, raised bar splashes, tile, stone and stainless, heat, grease and clearances.", seoTitle: "Outdoor Kitchen Backsplash Height Guide", seoDescription: "Outdoor kitchen backsplash height and materials: grill vs prep walls, raised bar splashes, tile, stone and stainless, heat, grease and clearances.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29", share: "guideDimensions" },
  { slug: "built-in-grill-cutout-dimensions", category: "planning", title: "Built-in grill cutout dimensions and island openings", summary: "How cut-out width, depth and height relate to grill size class, jackets, vents and accessory openings.", description: "Built-in grill cutout dimensions: width, depth and height vs grill size class, insulated jackets, vent panels, and side-burner or drawer openings. Check the spec sheet.", seoTitle: "Built-In Grill Cutout Dimensions Guide", seoDescription: "Built-in grill cutout dimensions and island openings: size class vs the spec sheet, insulated jackets, vent panels, side-burner and drawer cut-outs.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29", share: "guideDimensions" },
  { slug: "galley-outdoor-kitchen-dimensions", category: "planning", title: "Galley outdoor kitchen dimensions and clearances", summary: "Two parallel runs, the aisle between them, and what fits at 12, 16 and 20 linear ft.", description: "Galley outdoor kitchen dimensions: aisle widths for one or two cooks, overall patio size, what fits at 12, 16 and 20 linear ft, bar seating and utilities.", seoTitle: "Galley Outdoor Kitchen Dimensions & Clearances", seoDescription: "Galley outdoor kitchen dimensions: 42 to 48 in aisles, overall patio size, what fits in 12, 16 and 20 ft, bar seating and utilities.", published: true, publishedAt: "2026-12-29", updated: "2026-12-29", share: "guideDimensions" },
  { slug: "outdoor-kitchen-permits", category: "permits", title: "Permits and inspections", summary: "What usually needs a permit, and who pulls it.", published: false },
  { slug: "choosing-an-outdoor-kitchen-builder", category: "hiring", title: "Choosing a builder", summary: "Questions to ask, and what a good quote includes.", published: false },
];

export const publishedGuides = () => GUIDES.filter((g) => g.published);

/**
 * Guides registry: which guide bodies exist. A guide renders at /guides/{slug} only if it is
 * published AND has a body registered here (see GUIDE_BODIES in src/content/guideBodies.tsx).
 * This keeps a newly published entry from showing another guide's content.
 */
export const GUIDE_BODY_SLUGS = [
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
] as const;

export function getRenderableGuide(slug: string): GuideEntry | undefined {
  return GUIDES.find((g) => g.slug === slug && g.published && (GUIDE_BODY_SLUGS as readonly string[]).includes(g.slug));
}

export const renderableGuides = () => GUIDES.filter((g) => getRenderableGuide(g.slug));

/**
 * Column count for guide cards on the shared 12-column grid.
 * Four cards use a 2×2 so both rows are full and the 28px titles stay readable.
 * Other counts prefer a full row, then a layout that does not leave one card alone.
 */
export function guideCardLayout(count: number): { className: string; cols: 2 | 3 | 4 } {
  const preferred = count === 4 ? ([2, 4, 3] as const) : ([4, 3, 2] as const);
  for (const cols of preferred) {
    if (count >= cols && count % cols === 0) return { className: `g g${cols}`, cols };
  }
  for (const cols of preferred) {
    if (count > cols && count % cols !== 1) return { className: `g g${cols}`, cols };
  }
  return { className: "g g2", cols: 2 };
}

/**
 * Class for the /guides hub grid. The hub keeps its 3-column look; when the card count leaves one card
 * alone on the last row, "g-fill" lets that last card span the full row instead.
 */
export function guidesHubGridClass(count: number): string {
  return count > 3 && count % 3 === 1 ? "g g3 g-fill" : "g g3";
}

