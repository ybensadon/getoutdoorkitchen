import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { renderableGuides } from "@/content/guides";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";
import { RECIPES, isMethodIndexable, isRecipeIndexable, isRecipesHubIndexable, methodPath, recipePath } from "@/lib/recipes";
import { RECIPE_METHODS } from "@/lib/site";

/**
 * Only pages with real content are listed. Coming-soon scaffolds (calculator placeholders, ideas)
 * are noindex and stay out until their data is live.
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
    // Recipes: only reviewed recipes, and method pages / hub once they pass MIN_RECIPES_FOR_METHOD_INDEX.
    ...(isRecipesHubIndexable() ? [{ url: `${SITE_URL}/recipes`, changeFrequency: "weekly" as const, priority: 0.7 }] : []),
    ...RECIPE_METHODS.filter((m) => isMethodIndexable(m.slug)).map((m) => ({ url: `${SITE_URL}${methodPath(m)}`, changeFrequency: "weekly" as const, priority: 0.6 })),
    ...RECIPES.filter(isRecipeIndexable).map((r) => ({ url: `${SITE_URL}${recipePath(r)}`, lastModified: r.reviewedAt ?? r.publishedAt, changeFrequency: "monthly" as const, priority: 0.6 })),
    ...cities.map((c) => ({ url: `${SITE_URL}${cityPath(c)}`, ...(c.lastVerified ? { lastModified: c.lastVerified } : {}), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
