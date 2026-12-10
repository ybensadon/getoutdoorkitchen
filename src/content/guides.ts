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
  published: boolean;
  updated?: string;
};

/** Only published guides get a route and a sitemap entry. The rest are listed as coming soon. */
export const GUIDES: GuideEntry[] = [
  { slug: "planning-your-outdoor-kitchen-layout", category: "planning", title: "Planning your outdoor kitchen layout", summary: "Zones, landing space, and the five layouts that work.", published: true, updated: "2026-12-09" },
  { slug: "gas-electric-and-water-outside", category: "utilities", title: "Gas, electric and water outside", summary: "What to run where, and who you need to hire for it.", published: false },
  { slug: "countertops-for-your-climate", category: "materials", title: "Countertops that survive your climate", summary: "Stone, porcelain, concrete and tile, by sun, frost and salt.", published: false },
  { slug: "outdoor-kitchen-permits", category: "permits", title: "Permits and inspections", summary: "What usually needs a permit, and who pulls it.", published: false },
  { slug: "choosing-an-outdoor-kitchen-builder", category: "hiring", title: "Choosing a builder", summary: "Questions to ask, and what a good quote includes.", published: false },
];

export const publishedGuides = () => GUIDES.filter((g) => g.published);
