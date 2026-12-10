/**
 * One eligibility function for city contractor pages.
 *
 * The robots meta tag, the sitemap, internal links and the 404 rule (src/proxy.ts)
 * all call `cityEligibility`, so they cannot drift apart. The JS twin in
 * scripts/lib/status.mjs (`gate`) writes City.gateReasons; tests assert they agree.
 *
 * Owner decisions: launch all main US cities at once (Dec 9, 2026) and publish everything
 * automatically, with no manual approval step (Dec 10, 2026). A "qualifying builder" is one whose
 * own website shows outdoor kitchen work (Contractor.status = "verified"); a license match is only
 * a trust extra. Rules:
 *
 *   - hidden by an admin (City.hiddenAt)           -> not rendered (404)
 *   - fewer than 3 qualifying builders             -> not rendered (404)
 *   - 3 or 4 qualifying builders                   -> rendered, noindex, follow
 *   - 5 or more qualifying builders, website checks
 *     no older than 90 days                        -> rendered, indexable, in the sitemap
 *   - 5 or more but stale checks                   -> rendered, noindex, follow
 *
 * The city write-up is generated automatically from the same data (src/lib/city-writeup.ts), so
 * it no longer needs word-count, cited-fact or approval gates.
 */

export const CITY_GATES = {
  minVerifiedToRender: 3,
  minVerifiedToIndex: 5,
} as const;

export type CitySignals = {
  /** Qualifying builders (Contractor.status "verified") for this city. */
  verifiedContractors: number;
  /** Every listed builder's website check is under 90 days old. */
  dataFresh: boolean;
  /** An admin hid the city (City.hiddenAt is set). */
  hidden: boolean;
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
  if (s.hidden) return { disposition: "not_rendered", rendered: false, indexable: false, reasons: ["hidden by an admin"] };
  if (s.verifiedContractors < CITY_GATES.minVerifiedToRender) {
    return {
      disposition: "not_rendered",
      rendered: false,
      indexable: false,
      reasons: [`fewer than ${CITY_GATES.minVerifiedToRender} qualifying builders`],
    };
  }

  const reasons: string[] = [];
  if (s.verifiedContractors < CITY_GATES.minVerifiedToIndex) reasons.push(`fewer than ${CITY_GATES.minVerifiedToIndex} qualifying builders`);
  if (!s.dataFresh) reasons.push("builder website checks are older than 90 days");

  const indexable = reasons.length === 0;
  return { disposition: indexable ? "index" : "noindex", rendered: true, indexable, reasons };
}
