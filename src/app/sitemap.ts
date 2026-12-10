import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { renderableGuides } from "@/content/guides";
import { PAGE_UPDATED } from "@/content/page-dates";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";
import { RECIPES, isMethodIndexable, isRecipeIndexable, isRecipesHubIndexable } from "@/lib/recipes";
import { RECIPE_METHODS } from "@/lib/site";
import { buildSitemap } from "@/lib/sitemap-rules";

/**
 * Only indexable pages with real content are listed, each with a real lastmod (src/lib/sitemap-rules.ts).
 * Coming-soon scaffolds (calculator, ideas) are noindex and stay out until their data is live; /privacy and
 * /photo-credits are left out on purpose. City pages are listed only when the shared eligibility gate says they
 * are indexable (src/lib/indexing.ts), with lastmod from the newest license or website check. The city list is
 * cached and revalidated every 15 minutes (empty at build time, when there is no database).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const cities = await indexableCityStatuses();
  return buildSitemap({
    siteUrl: SITE_URL,
    pages: PAGE_UPDATED,
    guides: renderableGuides().map((g) => ({ slug: g.slug, updated: g.updated })),
    recipes: RECIPES.filter(isRecipeIndexable).map((r) => ({ slug: r.slug, method: r.method, reviewedAt: r.reviewedAt, publishedAt: r.publishedAt })),
    indexableMethods: RECIPE_METHODS.filter((m) => isMethodIndexable(m.slug)).map((m) => m.slug),
    recipesHubIndexable: isRecipesHubIndexable(),
    cities: cities.map((c) => ({ path: cityPath(c), lastVerified: c.lastVerified })),
  });
}
