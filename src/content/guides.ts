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
};

/** Only published guides get a route and a sitemap entry. The rest are listed as coming soon. */
export const GUIDES: GuideEntry[] = [
  { slug: "planning-your-outdoor-kitchen-layout", category: "planning", title: "Planning your outdoor kitchen layout", summary: "Zones, landing space, and the five layouts that work.", description: "Where the fire goes, where the food lands, and how guests move around it: zones, the five layouts that work, landing space, wind and utilities.", published: true, publishedAt: "2026-12-09", updated: "2026-12-09" },
  { slug: "gas-electric-and-water-outside", category: "utilities", title: "Gas, electric and water outside", summary: "What to run where, and who you need to hire for it.", published: false },
  { slug: "countertops-for-your-climate", category: "materials", title: "Countertops that survive your climate", summary: "Stone, porcelain, concrete and tile, by sun, frost and salt.", published: false },
  { slug: "outdoor-kitchen-permits", category: "permits", title: "Permits and inspections", summary: "What usually needs a permit, and who pulls it.", published: false },
  { slug: "choosing-an-outdoor-kitchen-builder", category: "hiring", title: "Choosing a builder", summary: "Questions to ask, and what a good quote includes.", published: false },
];

export const publishedGuides = () => GUIDES.filter((g) => g.published);

/**
 * Guides registry: which guide bodies exist. A guide renders at /guides/{slug} only if it is
 * published AND has a body registered here (see GUIDE_BODIES in src/content/guideBodies.tsx).
 * This keeps a newly published entry from showing another guide's content.
 */
export const GUIDE_BODY_SLUGS = ["planning-your-outdoor-kitchen-layout"] as const;

export function getRenderableGuide(slug: string): GuideEntry | undefined {
  return GUIDES.find((g) => g.slug === slug && g.published && (GUIDE_BODY_SLUGS as readonly string[]).includes(g.slug));
}

export const renderableGuides = () => GUIDES.filter((g) => getRenderableGuide(g.slug));
