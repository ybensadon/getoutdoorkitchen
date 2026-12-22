import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";
import { renderableGuides } from "@/content/guides";
import { publishedDesigns } from "@/content/designs";
import { PAGE_UPDATED } from "@/content/page-dates";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";
import { RECIPES, isMethodIndexable, isRecipeIndexable, isRecipesHubIndexable } from "@/lib/recipes";
import { RECIPE_METHODS } from "@/lib/site";
import { CALCULATOR_INDEXABLE } from "@/lib/link-gate";
import { buildSitemap } from "@/lib/sitemap-rules";
import { connection } from "next/server";

/**
 * Only indexable pages with real content are listed, each with a real lastmod (src/lib/sitemap-rules.ts).
 * The cost calculator is listed while CALCULATOR_INDEXABLE is on. /privacy and /photo-credits are left out
 * on purpose. City pages are listed only when the shared eligibility gate says they are indexable
 * (src/lib/indexing.ts), with lastmod from the newest license or website check. The sitemap is built
 * per request (await connection()), never prerendered at build time, when there is no database and the city list
 * would be empty; a deploy therefore never publishes a sitemap without the city pages.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const cities = await indexableCityStatuses();
  const pages = { ...PAGE_UPDATED };
  if (!CALCULATOR_INDEXABLE) delete pages["/cost-calculator"];
  return buildSitemap({
    siteUrl: SITE_URL,
    pages,
    guides: renderableGuides().map((g) => ({ slug: g.slug, updated: g.updated })),
    designs: publishedDesigns().map((d) => ({ slug: d.slug, updated: d.updatedAt })),
    recipes: RECIPES.filter(isRecipeIndexable).map((r) => ({ slug: r.slug, method: r.method, reviewedAt: r.reviewedAt, publishedAt: r.publishedAt })),
    indexableMethods: RECIPE_METHODS.filter((m) => isMethodIndexable(m.slug)).map((m) => m.slug),
    recipesHubIndexable: isRecipesHubIndexable(),
    cities: cities.map((c) => ({ path: cityPath(c), lastVerified: c.lastVerified })),
  });
}
