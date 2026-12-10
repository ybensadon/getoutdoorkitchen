export const SITE_NAME = "GetOutdoorKitchen";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://www.getoutdoorkitchen.com").replace(/\/$/, "");

export const PILLARS = [
  { href: "/contractors", label: "Contractors", icon: "pin" },
  { href: "/cost-calculator", label: "Cost calculator", icon: "calc" },
  { href: "/ideas", label: "Design ideas", icon: "idea" },
  { href: "/recipes", label: "Recipes", icon: "recipe" },
  { href: "/guides", label: "Guides", icon: "book" },
] as const;

/**
 * Decorative city labels on the home page's map placeholder (not links).
 * City pages themselves come from src/lib/cities.ts and the eligibility gate in src/lib/indexing.ts.
 */
export const MAP_PLACEHOLDER_CITIES = [
  { slug: "austin-tx", name: "Austin", state: "TX" },
  { slug: "phoenix-az", name: "Phoenix", state: "AZ" },
  { slug: "tampa-fl", name: "Tampa", state: "FL" },
  { slug: "san-diego-ca", name: "San Diego", state: "CA" },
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
