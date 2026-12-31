/**
 * Real "last changed" dates for the static pages in the sitemap. Update the date when a page's content
 * (not its chrome) changes. Sitemap lastmod comes from here, so it never reflects a build or deploy time.
 */
export const PAGE_UPDATED: Record<string, string> = {
  "/": "2026-12-31",
  "/guides": "2026-12-31",
  "/about": "2026-12-10",
  "/contractors/how-we-choose": "2026-12-10",
  // Same day as src/content/prices.json checkedAt. Listed only while CALCULATOR_INDEXABLE is on.
  "/cost-calculator": "2026-12-12",
};

/**
 * Real first-publish dates (YYYY-MM-DD) for indexable static pages. Taken from git first-commit dates of
 * the file that introduced each page. Never a build, deploy, or clock date.
 */
export const PAGE_PUBLISHED: Record<string, string> = {
  "/": "2026-12-09",
  "/guides": "2026-12-09",
  "/designs": "2026-12-22",
  "/about": "2026-12-09",
  "/cost-calculator": "2026-12-09",
  "/contractors": "2026-12-09",
  "/contractors/how-we-choose": "2026-12-09",
  "/privacy": "2026-12-09",
  "/photo-credits": "2026-12-09",
};

/** City contractor pages share the template introduced on this date. */
export const CITY_PAGE_PUBLISHED = "2026-12-09";
