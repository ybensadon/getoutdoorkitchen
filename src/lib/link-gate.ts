/**
 * Which top-level sections may be linked from the header, footer, guides and home page.
 * Rule (Dec 10, 2026): never link to a page that is noindex or a placeholder. A section's link appears only
 * when that section is indexable, decided from the same flags its page uses for its robots meta:
 *
 *   /contractors      indexable once at least one city page is indexable (see src/app/contractors/page.tsx)
 *   /recipes          indexable once some cooking method has enough reviewed recipes (isRecipesHubIndexable)
 *   /cost-calculator  CALCULATOR_INDEXABLE below. On, because sourced, dated price ranges exist
 *                     (src/content/prices.json, checked 2026-12-12).
 *
 * The constant is imported by the calculator page itself, so flipping it both changes the page's robots
 * meta and starts or stops linking to it.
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

/** Path of each gated section, to filter link lists such as the header pillars. */
export function isLinkable(gate: LinkGate, href: string): boolean {
  if (href === "/contractors") return gate.contractors;
  if (href === "/recipes") return gate.recipes;
  if (href === "/cost-calculator") return gate.calculator;
  return true;
}
