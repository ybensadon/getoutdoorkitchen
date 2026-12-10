/**
 * One eligibility function for city contractor pages.
 *
 * The robots meta tag, the sitemap, internal links and the 404 rule (src/proxy.ts)
 * all call `cityEligibility`, so they cannot drift apart.
 *
 * Owner decision (Dec 9, 2026): launch all main US cities at once, not a pilot subset.
 * Every main US city is therefore a known city (see src/lib/cities.ts). Whether its
 * page renders, and whether it is indexable, depends only on the gates below
 * (Growth SEO review, 2026-12-09, section 3):
 *
 *   - fewer than 3 verified contractors            -> not rendered (404)
 *   - 3 or 4 verified contractors                  -> rendered, noindex, follow
 *   - 5 or more verified contractors AND all of:
 *       a person approved the list (City.liveAt),
 *       >= 600 words of city-specific text,
 *       >= 3 cited local facts,
 *       < 40% 5-word-shingle overlap with any other city,
 *       fresh data (license checks < 120 days, contractor data < 90 days)
 *                                                  -> rendered, indexable
 *   - 5 or more verified contractors, any gate fails -> rendered, noindex, follow
 */

export const CITY_GATES = {
  minVerifiedToRender: 3,
  minVerifiedToIndex: 5,
  minCitySpecificWords: 600,
  minCitedLocalFacts: 3,
  maxOverlap: 0.4,
} as const;

export type CitySignals = {
  /** Contractors with status "verified" for this city. */
  verifiedContractors: number;
  /** Words of city-specific text, excluding contractor cards, nav and boilerplate. */
  citySpecificWords: number;
  /** Local facts with a citation (permit authority, NOAA climate, BLS wages...). */
  citedLocalFacts: number;
  /** Highest 5-word-shingle overlap with any other city page, 0..1. */
  maxOverlap: number;
  /** License checks under 120 days old and contractor data under 90 days old. */
  dataFresh: boolean;
  /** A person approved the city list (City.liveAt is set). */
  approved: boolean;
};

export type CityDisposition =
  /** Not rendered at all: the URL returns 404. */
  | "not_rendered"
  /** Rendered with robots noindex, follow. Out of the sitemap and not linked from hubs. */
  | "noindex"
  /** Rendered, indexable, in the sitemap, may be linked. */
  | "index";

export type CityEligibility = {
  disposition: CityDisposition;
  rendered: boolean;
  indexable: boolean;
  /** Why the city is not indexable (empty when indexable). */
  reasons: string[];
};

export function cityEligibility(s: CitySignals): CityEligibility {
  if (s.verifiedContractors < CITY_GATES.minVerifiedToRender) {
    return {
      disposition: "not_rendered",
      rendered: false,
      indexable: false,
      reasons: [`fewer than ${CITY_GATES.minVerifiedToRender} verified contractors`],
    };
  }

  const reasons: string[] = [];
  if (s.verifiedContractors < CITY_GATES.minVerifiedToIndex) reasons.push(`fewer than ${CITY_GATES.minVerifiedToIndex} verified contractors`);
  if (!s.approved) reasons.push("city list not approved by a person");
  if (s.citySpecificWords < CITY_GATES.minCitySpecificWords) reasons.push(`under ${CITY_GATES.minCitySpecificWords} words of city-specific text`);
  if (s.citedLocalFacts < CITY_GATES.minCitedLocalFacts) reasons.push(`fewer than ${CITY_GATES.minCitedLocalFacts} cited local facts`);
  if (s.maxOverlap >= CITY_GATES.maxOverlap) reasons.push("overlap with another city is 40% or more");
  if (!s.dataFresh) reasons.push("data is stale");

  const indexable = reasons.length === 0;
  return { disposition: indexable ? "index" : "noindex", rendered: true, indexable, reasons };
}
