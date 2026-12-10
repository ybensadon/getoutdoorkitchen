/**
 * Which top-level sections may be linked from the header, footer, guides and home page.
 * Rule (Dec 10, 2026): never link to a page that is noindex or "coming soon". A section's link appears only
 * when that section is indexable, decided from the same flags its page uses for its robots meta:
 *
 *   /contractors      indexable once at least one city page is indexable (see src/app/contractors/page.tsx)
 *   /recipes          indexable once some cooking method has enough reviewed recipes (isRecipesHubIndexable)
 *   /cost-calculator  CALCULATOR_INDEXABLE below: stays noindex until sourced, dated price ranges exist
 *   /ideas            IDEAS_INDEXABLE below: a "coming soon" scaffold until the gallery has photos
 *
 * The two constants are imported by the pages themselves, so flipping one both unhides the page to search
 * engines and starts linking to it.
 */
export const CALCULATOR_INDEXABLE = false;
export const IDEAS_INDEXABLE = false;

export type LinkGate = { contractors: boolean; recipes: boolean; calculator: boolean; ideas: boolean };

export function computeLinkGate(s: { indexableCities: number; recipesHubIndexable: boolean }): LinkGate {
  return {
    contractors: s.indexableCities > 0,
    recipes: s.recipesHubIndexable,
    calculator: CALCULATOR_INDEXABLE,
    ideas: IDEAS_INDEXABLE,
  };
}

/** Path of each gated section, to filter link lists such as the header pillars. */
export function isLinkable(gate: LinkGate, href: string): boolean {
  if (href === "/contractors") return gate.contractors;
  if (href === "/recipes") return gate.recipes;
  if (href === "/cost-calculator") return gate.calculator;
  if (href === "/ideas") return gate.ideas;
  return true;
}
