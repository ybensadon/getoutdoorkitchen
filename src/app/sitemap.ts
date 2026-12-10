import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { renderableGuides } from "@/content/guides";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";

/**
 * Only pages with real content are listed. Coming-soon scaffolds (contractors,
 * calculator, ideas, recipes) are noindex and stay out until their data is live.
 * City pages are listed only when the shared eligibility gate says they are indexable
 * (src/lib/indexing.ts), with lastModified from the latest license or website check. The city list
 * is cached and revalidated every 15 minutes (empty at build time, when there is no database).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cities = await indexableCityStatuses();
  const staticPages = ["/", "/guides", "/contractors/how-we-choose", "/about", "/privacy", "/photo-credits"];
  return [
    ...staticPages.map((p) => ({ url: `${SITE_URL}${p === "/" ? "" : p}`, changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...renderableGuides().map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated, changeFrequency: "monthly" as const, priority: 0.8 })),
    ...cities.map((c) => ({ url: `${SITE_URL}${cityPath(c)}`, ...(c.lastVerified ? { lastModified: c.lastVerified } : {}), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
