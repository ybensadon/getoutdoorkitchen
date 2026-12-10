import data from "@/content/recipes.json";
import { RECIPE_METHODS, SITE_NAME, SITE_URL } from "@/lib/site";
import { publisherJsonLd } from "@/lib/seo";
import type { IconName } from "@/lib/icons";
import type { PhotoKey } from "@/lib/photos";

export type RecipeMethodSlug = (typeof RECIPE_METHODS)[number]["slug"];

export interface RecipeNeed { icon: IconName; title: string; body: string; essential: boolean; appliance: string }
export interface Recipe {
  slug: string;
  method: RecipeMethodSlug;
  title: string;
  titleLead: string;
  titleEm: string;
  style: string;
  cuisine: string;
  category: string;
  keywords: string[];
  description: string;
  yield: string;
  servings: number;
  prepMinutes: number;
  cookMinutes: number;
  totalMinutes: number;
  stats: [IconName, string, string][];
  fire: { lead: string; em: string; start: string; temps: [string, string][]; steps: [string, string][] };
  timeline: [string, string, string][];
  ingredients: { group: string; items: [string, string][] }[];
  steps: [string, string, string][];
  tip?: [string, string];
  needsTitle: [string, string];
  needs: RecipeNeed[];
  photoQuery: string;
  fallbackPhoto: PhotoKey | null;
  card: [string, string];
  publishedAt: string;
  reviewedBy: string | null;
  reviewedAt: string | null;
}

export const RECIPES = data.recipes as unknown as Recipe[];
export const METHOD_INFO = data.methods as Record<RecipeMethodSlug, { blurb: string; heat: string; fuel: string }>;

/**
 * Publishing: every recipe in src/content/recipes.json is live as soon as it ships; nothing needs
 * approval to be visible (owner decision, Dec 10, 2026: no manual approval steps).
 *
 * Indexing policy (unchanged, so the sitemap stays consistent): a recipe page is listed in the sitemap
 * and indexable only once a person has cooked and edited it (reviewedBy + reviewedAt in
 * recipes.json), because we never say a recipe was tested by a person unless it was, and unreviewed
 * pages are not offered to search engines. A method page is indexable once it has at least
 * MIN_RECIPES_FOR_METHOD_INDEX indexable recipes, and the hub once any method is. Until then the pages
 * render for visitors with noindex.
 */
export const MIN_RECIPES_FOR_METHOD_INDEX = 3;

export const getRecipe = (slug: string) => RECIPES.find((r) => r.slug === slug);
export const getMethod = (slug: string) => RECIPE_METHODS.find((m) => m.slug === slug);
export const recipesFor = (method: string) => RECIPES.filter((r) => r.method === method);
export const isReviewed = (r: Recipe) => !!(r.reviewedBy && r.reviewedAt);
export const isRecipeIndexable = (r: Recipe) => isReviewed(r);
export const isMethodIndexable = (method: string) => recipesFor(method).filter(isRecipeIndexable).length >= MIN_RECIPES_FOR_METHOD_INDEX;
export const isRecipesHubIndexable = () => RECIPE_METHODS.some((m) => isMethodIndexable(m.slug));
export const recipePath = (r: { slug: string }) => "/recipes/" + r.slug;
export const methodPath = (m: { slug: string }) => "/recipes/method/" + m.slug;

/** ISO 8601 duration, e.g. 95 -> PT1H35M. */
export function isoDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return "PT" + (h ? h + "H" : "") + (m || !h ? m + "M" : "");
}

/** Human time for cards: 95 -> "1 hr 35 min". */
export function humanMinutes(minutes: number): string {
  if (minutes < 60) return minutes + " min";
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h + " hr" + (m ? " " + m + " min" : "");
}

/** schema.org Recipe. image is included only when a licensed photo renders for the recipe. */
export function recipeJsonLd(r: Recipe, imageUrl: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.title,
    description: r.description,
    ...(imageUrl ? { image: [imageUrl.startsWith("http") ? imageUrl : SITE_URL + imageUrl] } : {}),
    author: { "@type": "Organization", name: SITE_NAME, url: SITE_URL },
    publisher: publisherJsonLd(SITE_URL),
    datePublished: r.publishedAt,
    ...(r.reviewedAt ? { dateModified: r.reviewedAt } : {}),
    prepTime: isoDuration(r.prepMinutes),
    cookTime: isoDuration(r.cookMinutes),
    totalTime: isoDuration(r.totalMinutes),
    recipeYield: [String(r.servings), r.yield],
    recipeCategory: r.category,
    recipeCuisine: r.cuisine,
    keywords: r.keywords.join(", "),
    recipeIngredient: r.ingredients.filter((g) => g.group !== "Tools").flatMap((g) => g.items.map(([q, item]) => (q ? q + " " : "") + item)),
    tool: r.ingredients.filter((g) => g.group === "Tools").flatMap((g) => g.items.map(([, item]) => item)),
    recipeInstructions: r.steps.map(([name, , text], i) => ({ "@type": "HowToStep", position: i + 1, name, text, url: SITE_URL + recipePath(r) + "#step-" + (i + 1) })),
    url: SITE_URL + recipePath(r),
  };
}
