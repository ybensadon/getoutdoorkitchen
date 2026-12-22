export const SITE_NAME = "GetOutdoorKitchen";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.getoutdoorkitchen.com").replace(/\/$/, "");

/** Header nav order (redesign, Dec 19, 2026): Design your kitchen first, Contractors last. */
export const PILLARS = [
  { href: "/", label: "Design your kitchen", icon: "design" },
  { href: "/designs", label: "Browse kitchens", icon: "idea" },
  { href: "/cost-calculator", label: "Cost calculator", icon: "calc" },
  { href: "/recipes", label: "Recipes", icon: "recipe" },
  { href: "/guides", label: "Guides", icon: "book" },
  { href: "/contractors", label: "Contractors", icon: "pin" },
] as const;

/** The 7 cooking methods from the recipes hub mock (URL scheme /recipes/method/{method}). */
export const RECIPE_METHODS = [
  { slug: "wood-fire-oven", name: "Wood-fire oven", short: "Wood-fire oven", note: "700–900°F", icon: "oven" },
  { slug: "charcoal-grill", name: "Charcoal grill", short: "Charcoal grill", note: "direct + indirect", icon: "charcoal" },
  { slug: "smoker", name: "Smoker", short: "Smoker", note: "low & slow", icon: "smoker" },
  { slug: "asado-parrilla", name: "Asado / parrilla", short: "Asado", note: "embers, not flames", icon: "asado" },
  { slug: "shawarma-spit", name: "Shawarma spit", short: "Shawarma", note: "vertical rotisserie", icon: "shawarma" },
  { slug: "kamado", name: "Kamado", short: "Kamado", note: "ceramic, all-round", icon: "kamado" },
  { slug: "griddle-plancha", name: "Griddle / plancha", short: "Griddle", note: "flat-top sear", icon: "griddle" },
] as const;

/** The 9 calculator rows from the calculator mock. Items and costs will live in the database. */
export const APPLIANCE_ROWS = [
  "Grills & fire",
  "Ovens & smokers",
  "Burners & ranges",
  "Islands, carts & stands",
  "Cold & bar",
  "Prep, storage & clean",
  "Tools & accessories",
  "Heat, shade & comfort",
  "Utilities & systems",
] as const;

/**
 * AI disclosure (Dec 10, 2026). Positive and factual; it makes no claim about who wrote or tested the content.
 * Shown in the footer on every page, on /about, on guides and on recipes.
 */
export const AI_NOTE_SHORT =
  "We use AI and automation to gather and organize information, so our builder lists, guides and recipes stay current and linked to their sources.";
export const AI_NOTE_LONG =
  "GetOutdoorKitchen uses AI and automation to gather and organize information: finding builders in open business data, reading their own websites, matching public license records, and structuring our guides and recipes. That lets us cover every main US city and keep each page tied to its sources and check dates. Where a person has reviewed a recipe, the page says so.";
