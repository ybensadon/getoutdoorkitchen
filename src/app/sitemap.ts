import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { publishedGuides } from "@/content/guides";

/**
 * Only pages with real content are listed. Coming-soon scaffolds (contractors,
 * calculator, ideas, recipes) are noindex and stay out until their data is live.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = ["/", "/guides", "/contractors/how-we-choose", "/about", "/privacy", "/photo-credits"];
  return [
    ...staticPages.map((p) => ({ url: `${SITE_URL}${p === "/" ? "" : p}`, changeFrequency: "weekly" as const, priority: p === "/" ? 1 : 0.6 })),
    ...publishedGuides().map((g) => ({ url: `${SITE_URL}/guides/${g.slug}`, lastModified: g.updated, changeFrequency: "monthly" as const, priority: 0.8 })),
  ];
}
