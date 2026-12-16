/**
 * Which top-level sections are indexable, decided from the same flags their pages use for robots meta:
 *
 *   /contractors      indexable once at least one city page is indexable (see src/app/contractors/page.tsx)
 *   /recipes          indexable once some cooking method has enough reviewed recipes (isRecipesHubIndexable)
 *   /cost-calculator  CALCULATOR_INDEXABLE below. On, because sourced, dated price ranges exist
 *                     (src/content/prices.json, checked 2026-12-12).
 *
 * The constant is imported by the calculator page itself, so flipping it both changes the page's robots
 * meta and starts or stops linking to it. Cities and the calculator stay behind isLinkable. Recipe pages
 * stay noindex and out of the sitemap until they are reviewed. The homepage, header and footer still link
 * to those live pages (owner decision, Dec 16, 2026): header and home pillars use isNavLinked, and the
 * footer Recipes column links directly. Guide next-steps and the 404 page still use gate.recipes / isLinkable.
 */
export const CALCULATOR_INDEXABLE = true;

export type LinkGate = { contractors: boolean; recipes: boolean; calculator: boolean };

export function computeLinkGate(s: { indexableCities: number; recipesHubIndexable: boolean }): LinkGate {
  return {
    contractors: s.indexableCities > 0,
    recipes: s.recipesHubIndexable,
    calculator: CALCULATOR_INDEXABLE,
  };
}

/** True when the section's own page is indexable. Guides and the 404 page filter with this. */
export function isLinkable(gate: LinkGate, href: string): boolean {
  if (href === "/contractors") return gate.contractors;
  if (href === "/recipes") return gate.recipes;
  if (href === "/cost-calculator") return gate.calculator;
  return true;
}

/**
 * Header and homepage pillar links. /recipes is always linked, even while that page is noindex.
 * Cities and the calculator still follow isLinkable.
 */
export function isNavLinked(gate: LinkGate, href: string): boolean {
  if (href === "/recipes") return true;
  return isLinkable(gate, href);
}
