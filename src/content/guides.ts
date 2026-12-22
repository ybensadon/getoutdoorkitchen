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
  { slug: "planning-your-outdoor-kitchen-layout", category: "planning", title: "Planning your outdoor kitchen layout", summary: "Zones, storage, landing space, and the five layouts that work.", description: "Where the fire goes, where the food lands, what is stored where, and how guests move around it: zones, the five layouts, landing space, wind and utilities.", seoTitle: "Outdoor Kitchen Layout: How to Plan and Organize It", seoDescription: "How to plan and organize an outdoor kitchen: 5 layouts, four zones, what to store in each, aisles, landing space, wind, smoke and utilities.", published: true, publishedAt: "2026-12-09", updated: "2026-12-17" },
  { slug: "gas-electric-and-water-outside", category: "utilities", title: "Gas, electric and water outside", summary: "What to run where, and who you need to hire for it.", published: false },
  { slug: "outdoor-kitchen-countertop-materials", category: "materials", title: "Outdoor kitchen countertop materials", summary: "Granite, porcelain, concrete, tile and stainless, compared by sun, frost and salt.", description: "Compare granite, porcelain, concrete, tile and stainless outdoor kitchen countertops by climate: sun, freeze-thaw and salt air, with every source linked.", seoTitle: "Outdoor Kitchen Countertop Materials by Climate", seoDescription: "Granite, porcelain, concrete, tile or stainless outdoor kitchen countertops, compared by climate: sun, freeze-thaw and salt air. Sources linked.", published: true, publishedAt: "2026-12-10", updated: "2026-12-14", share: "guideCountertops" },
  { slug: "outdoor-kitchen-on-a-deck", category: "planning", title: "Outdoor kitchen on a deck: what to check", summary: "Weight, heat, gas, power and permits, before you set an island on the boards.", description: "Can you build an outdoor kitchen on a deck? Yes, if the framing is checked for the weight. Load, fire safety, gas, power and permits, with sources.", seoTitle: "Can You Build an Outdoor Kitchen on a Deck? What to Check", seoDescription: "Can you build an outdoor kitchen on a deck? Yes, if the framing is checked. Wood, composite and raised decks: load, fire safety, gas, power, permits.", published: true, publishedAt: "2026-12-10", updated: "2026-12-14", share: "guideDeck" },
  { slug: "outdoor-kitchen-counter-height-and-depth", category: "planning", title: "Outdoor kitchen counter height and depth", summary: "Cabinet, counter, bar and aisle dimensions, with the source for each number.", description: "Outdoor kitchen counter height, depth and dimensions: cabinet specs, grill cut-outs, bar seating and aisle clearances, each number linked to its source.", seoTitle: "Outdoor Kitchen Counter Height, Depth & Dimensions", seoDescription: "Outdoor kitchen counter height, depth and island dimensions from maker specs and NKBA: cabinets, grill cut-outs, bar knee space, backsplash, aisles.", published: true, publishedAt: "2026-12-10", updated: "2026-12-14", share: "guideDimensions" },
  { slug: "wood-fired-outdoor-kitchen", category: "planning", title: "Wood-fired outdoor kitchen: ovens, grills and clearances", summary: "Clearances, base, chimney, smoke and firewood for a wood-burning oven or grill.", description: "Planning a wood-fired outdoor kitchen: oven and grill clearances from two makers' manuals, the noncombustible base, chimney, smoke, firewood, ash and burn rules.", seoTitle: "Wood-Fired Outdoor Kitchen: Ovens, Grills & Clearances", seoDescription: "Plan a wood-fired outdoor kitchen: pizza oven and wood grill clearances from maker manuals, a noncombustible base, chimney, smoke, firewood and burn rules.", published: true, publishedAt: "2026-12-17", updated: "2026-12-17", share: "guideWoodFired" },
  { slug: "what-fits-in-an-8-ft-outdoor-kitchen", category: "planning", title: "What fits in an 8 ft outdoor kitchen", summary: "What an 8 ft straight run holds, what crowds it, and the clearances to check.", description: "What fits in an 8 ft outdoor kitchen: one grill, landing space and a compact cold or storage piece, what crowds the run, and clearance and power checks.", seoTitle: "What Fits in an 8-Ft Outdoor Kitchen?", seoDescription: "What fits in an 8 ft outdoor kitchen: one grill, landing space and a compact fridge or ice bin, what crowds the run, clearances and power.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22", share: "guideDimensions" },
  { slug: "what-fits-in-a-10-ft-outdoor-kitchen", category: "planning", title: "What fits in a 10 ft outdoor kitchen", summary: "Grill, fridge, sink and bar seating on a 10 ft run, with the utilities to plan.", description: "What fits in a 10 ft outdoor kitchen: grill, fridge or ice bin, sink and bar seating, plus utility rough-ins.", seoTitle: "What Fits in a 10-Ft Outdoor Kitchen?", seoDescription: "What fits in a 10 ft outdoor kitchen: a built-in grill, fridge or ice bin, an optional bar sink, bar seating and utility rough-ins.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22", share: "guideDimensions" },
  { slug: "what-fits-in-a-12-ft-outdoor-kitchen", category: "planning", title: "What fits in a 12 ft outdoor kitchen", summary: "12 ft straight vs L-shaped: grill, second cooker, sink, fridge and seating.", description: "What fits in a 12 ft outdoor kitchen, straight or L-shaped: grill, second cooker, sink, fridge and bar seating, with hot and cold zones and walkways.", seoTitle: "What Fits in a 12-Ft Outdoor Kitchen?", seoDescription: "What fits in a 12 ft outdoor kitchen, straight or L-shaped: grill, pizza oven or griddle, sink, fridge and bar seating, zones and walkways.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22", share: "guideLayout" },
  { slug: "what-fits-in-a-14-ft-outdoor-kitchen", category: "planning", title: "What fits in a 14 ft outdoor kitchen", summary: "Grill, second cooker, sink and fridge on a 14 ft run, straight or L-shaped.", description: "What fits in a 14 ft outdoor kitchen: grill, second cooker, sink and fridge on a 168 in run, straight or L-shaped with bar seating, and utilities.", seoTitle: "What Fits in a 14-Ft Outdoor Kitchen?", seoDescription: "What fits in a 14 ft outdoor kitchen: grill, griddle or side burner, sink and fridge on 168 in, straight or L-shaped with bar seating, and utilities.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22", share: "guideDimensions" },
  { slug: "outdoor-kitchen-distance-from-house-and-clearances", category: "planning", title: "Outdoor kitchen clearances and distance from the house", summary: "Distance from the house, walls, decks, covers and seating space, from NFPA and maker manuals.", description: "How far an outdoor kitchen should be from the house, and clearances to walls, decks, roofs and pergolas, plus bar and walkway space.", seoTitle: "Outdoor Kitchen Clearances & Distance From House", seoDescription: "How far should an outdoor kitchen be from the house? Clearances to siding, decks, roofs and pergolas from NFPA and grill manuals, plus walkway space.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22", share: "guideWoodFired" },
  { slug: "outdoor-kitchen-electrical-requirements", category: "utilities", title: "Outdoor kitchen electrical and GFCI requirements", summary: "Power for fridges, kegerators, TVs and lights: GFCI, outdoor outlets, cable and permits.", description: "Outdoor kitchen electrical requirements: what needs power, GFCI protection, outdoor outlets and covers, running cable, rough-in and permits.", seoTitle: "Outdoor Kitchen Electrical & GFCI Requirements", seoDescription: "Outdoor kitchen electrical requirements: what needs power, GFCI protection, outdoor outlets and covers, underground cable, rough-in and permits.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22" },
  { slug: "outdoor-kitchen-plumbing-and-sink-guide", category: "utilities", title: "Outdoor kitchen plumbing, sinks and drainage", summary: "Three ways to handle water and drainage, shutoffs, winter and fitting a sink.", description: "Outdoor kitchen plumbing and sinks: full supply and drain, cold water only, or no plumbing, plus shutoffs, winter and fitting a sink.", seoTitle: "Outdoor Kitchen Plumbing, Sinks & Drainage Guide", seoDescription: "Outdoor kitchen plumbing and sink guide: full supply and sanitary drain, cold water only, or a no-plumbing ice bin, plus shutoffs, winter and sink space.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22" },
  { slug: "outdoor-kitchen-gas-line-and-fuel-guide", category: "utilities", title: "Outdoor kitchen gas line: natural gas vs propane", summary: "Fuel choice, sizing for several appliances, ventilation, shutoff and permits.", description: "Outdoor kitchen gas line guide: natural gas vs propane, sizing for several appliances, island ventilation, shutoff valve and permits.", seoTitle: "Outdoor Kitchen Gas Line: Natural Gas vs Propane", seoDescription: "Outdoor kitchen gas line guide: natural gas vs propane, sizing for a grill plus side burner or heater, island ventilation, shutoff valve and permits.", published: true, publishedAt: "2026-12-22", updated: "2026-12-22" },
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
 * alone on the last row (13 guides), "g-fill" lets that last card span the full row instead.
 */
export function guidesHubGridClass(count: number): string {
  return count > 3 && count % 3 === 1 ? "g g3 g-fill" : "g g3";
}

