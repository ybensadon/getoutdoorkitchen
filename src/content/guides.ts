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
  published: boolean;
  /** Real date the guide first went live (YYYY-MM-DD); Article datePublished. */
  publishedAt?: string;
  updated?: string;
  /** Which 1200x630 share crop to use for og:image and Article image (SHARE_IMAGES in src/lib/photos.ts). Defaults to the layout crop. */
  share?: "guideLayout" | "guideCountertops" | "guideDeck" | "guideDimensions";
};

/** Only published guides get a route and a sitemap entry. The rest are listed as coming soon. */
export const GUIDES: GuideEntry[] = [
  { slug: "planning-your-outdoor-kitchen-layout", category: "planning", title: "Planning your outdoor kitchen layout", summary: "Zones, landing space, and the five layouts that work.", description: "Where the fire goes, where the food lands, and how guests move around it: zones, the five layouts that work, landing space, wind and utilities.", published: true, publishedAt: "2026-12-09", updated: "2026-12-09" },
  { slug: "gas-electric-and-water-outside", category: "utilities", title: "Gas, electric and water outside", summary: "What to run where, and who you need to hire for it.", published: false },
  { slug: "outdoor-kitchen-countertop-materials", category: "materials", title: "Outdoor kitchen countertop materials", summary: "Granite, porcelain, concrete, tile and stainless, compared by sun, frost and salt.", description: "Compare granite, porcelain, concrete, tile and stainless outdoor kitchen countertops by climate: sun, freeze-thaw and salt air, with every source linked.", published: true, publishedAt: "2026-12-10", updated: "2026-12-10", share: "guideCountertops" },
  { slug: "outdoor-kitchen-on-a-deck", category: "planning", title: "Outdoor kitchen on a deck: what to check", summary: "Weight, heat, gas, power and permits, before you set an island on the boards.", description: "Can you build an outdoor kitchen on a deck? Yes, if the framing is checked for the weight. Load, fire safety, gas, power and permits, with sources.", published: true, publishedAt: "2026-12-10", updated: "2026-12-10", share: "guideDeck" },
  { slug: "outdoor-kitchen-counter-height-and-depth", category: "planning", title: "Outdoor kitchen counter height and depth", summary: "Cabinet, counter, bar and aisle dimensions, with the source for each number.", description: "Outdoor kitchen counter height, depth and dimensions: cabinet specs, grill cut-outs, bar seating and aisle clearances, each number linked to its source.", published: true, publishedAt: "2026-12-10", updated: "2026-12-10", share: "guideDimensions" },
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
] as const;

export function getRenderableGuide(slug: string): GuideEntry | undefined {
  return GUIDES.find((g) => g.slug === slug && g.published && (GUIDE_BODY_SLUGS as readonly string[]).includes(g.slug));
}

export const renderableGuides = () => GUIDES.filter((g) => getRenderableGuide(g.slug));

/**
 * Column count for a set of guide cards on the 12-column grid.
 * Every row is full when the count allows it, so a desktop row is not left with one card.
 * Four cards use a 2×2: the guide card type (photo, 28px title, summary) stays readable,
 * and both rows are full.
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
