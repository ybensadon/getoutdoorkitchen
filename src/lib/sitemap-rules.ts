/**
 * Sitemap rules, pure so they can be tested. Every entry carries a real lastmod, never a build date:
 *   - static pages: the date the page's content last changed (src/content/page-dates.ts);
 *   - guides: the guide's own "updated" date;
 *   - recipes: the date a person reviewed it (only reviewed recipes are listed), else its publish date;
 *   - method pages and the recipes hub: the newest reviewed date among the recipes they list;
 *   - city pages and the /contractors hub: the newest builder website/license check behind them.
 * /privacy and /photo-credits are deliberately not listed.
 */
export type SitemapEntry = { url: string; lastModified: string };

/** Pages that must never be in the sitemap. */
export const SITEMAP_EXCLUDED = ["/privacy", "/photo-credits"] as const;

const DAY = /^\d{4}-\d{2}-\d{2}/;

/** Normalizes a Date or ISO string to an ISO date-time string; null if it is not a real date. */
export function isoDate(d: Date | string | null | undefined): string | null {
  if (!d) return null;
  if (typeof d === "string" && !DAY.test(d)) return null;
  const t = d instanceof Date ? d : new Date(d);
  return Number.isNaN(t.getTime()) ? null : t.toISOString();
}

/** The newest of several dates, or null if none is real. */
export function newest(dates: (Date | string | null | undefined)[]): string | null {
  const iso = dates.map(isoDate).filter((d): d is string => !!d).sort();
  return iso.length ? iso[iso.length - 1] : null;
}

export type SitemapInput = {
  siteUrl: string;
  /** Static pages with the date their content last changed, e.g. { "/about": "2026-12-10" }. */
  pages: Record<string, string>;
  guides: { slug: string; updated?: string }[];
  /** Published curated designs (/designs hub and /designs/<slug>). */
  designs?: { slug: string; updated: string }[];
  /** Indexable (reviewed) recipes only. */
  recipes: { slug: string; method: string; reviewedAt: string | null; publishedAt: string }[];
  /** Methods that pass the indexing threshold. */
  indexableMethods: string[];
  recipesHubIndexable: boolean;
  /** Indexable city pages only, with their newest check date. */
  cities: { path: string; lastVerified: Date | string | null }[];
};

export function buildSitemap(i: SitemapInput): SitemapEntry[] {
  const out: SitemapEntry[] = [];
  const add = (path: string, date: string | null) => {
    if ((SITEMAP_EXCLUDED as readonly string[]).includes(path)) return;
    if (!date) return; // no real date, no entry: a made-up lastmod is worse than none
    out.push({ url: i.siteUrl + (path === "/" ? "" : path), lastModified: date });
  };

  for (const [path, date] of Object.entries(i.pages)) add(path, isoDate(date));

  for (const g of i.guides) add("/guides/" + g.slug, isoDate(g.updated));

  const designs = i.designs ?? [];
  if (designs.length > 0) add("/designs", newest(designs.map((d) => d.updated)));
  for (const d of designs) add("/designs/" + d.slug, isoDate(d.updated));

  const cityDates = i.cities.map((c) => c.lastVerified);
  if (i.cities.length > 0) add("/contractors", newest(cityDates));
  for (const c of i.cities) add(c.path, isoDate(c.lastVerified));

  const recipeDate = (r: SitemapInput["recipes"][number]) => isoDate(r.reviewedAt ?? r.publishedAt);
  if (i.recipesHubIndexable) add("/recipes", newest(i.recipes.map(recipeDate)));
  for (const m of i.indexableMethods) add("/recipes/method/" + m, newest(i.recipes.filter((r) => r.method === m).map(recipeDate)));
  for (const r of i.recipes) add("/recipes/" + r.slug, recipeDate(r));

  return out;
}
