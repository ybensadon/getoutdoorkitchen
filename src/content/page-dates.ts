/**
 * Real "last changed" dates for the static pages in the sitemap. Update the date when a page's content
 * (not its chrome) changes. Sitemap lastmod comes from here, so it never reflects a build or deploy time.
 */
export const PAGE_UPDATED: Record<string, string> = {
  "/": "2026-12-17",
  "/guides": "2026-12-24",
  "/about": "2026-12-10",
  "/contractors/how-we-choose": "2026-12-10",
  // Same day as src/content/prices.json checkedAt. Listed only while CALCULATOR_INDEXABLE is on.
  "/cost-calculator": "2026-12-12",
};

