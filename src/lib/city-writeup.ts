/**
 * Automatic city write-up. Pure and self-contained (no imports), so tests can load it directly.
 *
 * Owner decision (Dec 10, 2026): city write-ups are generated and published automatically, with no
 * manual approval. Nothing here is invented: every sentence is built from numbers and names that
 * come from the city's own data (builder count, where the builders are based, how far they are,
 * whether their websites have a dedicated outdoor-kitchen page, which state license files matched,
 * the date of the last website check). There is no LLM integration and no climate or season data
 * in the code today, so none is used; the wording changes only with the data. A city with no
 * license match, no dedicated pages or a short list reads differently from one with many.
 *
 * An admin can still replace this text for a city with their own (City.cityText).
 */

export type WriteupInput = {
  city: string;
  stateName: string;
  builders: number;
  /** Builders whose website has a page dedicated to outdoor kitchens. */
  dedicatedPages: number;
  /** Top localities (where the builders are based), most builders first. */
  places: { name: string; count: number }[];
  nearestMiles: number | null;
  withinTenMiles: number;
  withinTwentyFiveMiles: number;
  /** Active license matches by board, e.g. { board: "California CSLB", count: 4 }. */
  licenseMatches: { board: string; count: number }[];
  /** Builders in a state with no statewide general contractor license. */
  noStateLicense: number;
  /** Formatted date of the latest website check, or null. */
  lastChecked: string | null;
  /** Open-data release the listings come from, e.g. "2026-11-18.0". */
  release: string | null;
  /** Builders needed before the page is listed in search (for the short-list sentence). */
  minToIndex?: number;
};

export const WRITEUP_DISCLOSURE =
  "This overview is generated automatically by our software from the data on this page, and it updates whenever the list is rechecked. It contains no ratings, reviews or cost figures.";

const plural = (n: number, one: string, many = one + "s") => (n === 1 ? one : many);

function joinList(items: string[]): string {
  if (items.length <= 1) return items.join("");
  return items.slice(0, -1).join(", ") + " and " + items[items.length - 1];
}

export function cityWriteup(i: WriteupInput): { paragraphs: string[]; disclosure: string } {
  const min = i.minToIndex ?? 5;
  const p: string[] = [];

  // 1. What the list is.
  let first: string;
  if (i.builders >= min) {
    first = `${i.builders} builders around ${i.city}, ${i.stateName} are on this list. Each is here because its own website shows outdoor kitchen or BBQ island work`;
  } else {
    first = `So far ${i.builders} builders around ${i.city}, ${i.stateName} pass our checks, so this is a short list. Each is here because its own website shows outdoor kitchen or BBQ island work`;
  }
  if (i.dedicatedPages === i.builders && i.builders > 0) first += ", and every one has a page of its own about it.";
  else if (i.dedicatedPages > 0) first += `, and ${i.dedicatedPages} of them ${i.dedicatedPages === 1 ? "has a page" : "have pages"} of their own about it.`;
  else first += ", in mentions on their site pages rather than a page of its own.";
  p.push(first);

  // 2. Where they are.
  const loc: string[] = [];
  if (i.places.length) {
    const top = i.places.slice(0, 3).map((x) => (x.count > 1 ? `${x.name} (${x.count})` : x.name));
    loc.push(`The builders are based in ${joinList(top)}${i.places.length > 3 ? " and other nearby towns" : ""}.`);
  }
  if (i.nearestMiles != null) {
    if (i.withinTenMiles > 0) {
      loc.push(`The closest is about ${i.nearestMiles} ${plural(i.nearestMiles, "mile")} from the city center, ${i.withinTenMiles} ${plural(i.withinTenMiles, "is", "are")} within 10 miles and ${i.withinTwentyFiveMiles} within 25.`);
    } else {
      loc.push(`The closest is about ${i.nearestMiles} ${plural(i.nearestMiles, "mile")} from the city center, and ${i.withinTwentyFiveMiles} ${plural(i.withinTwentyFiveMiles, "is", "are")} within 25 miles, so expect some travel.`);
    }
  }
  if (loc.length) p.push(loc.join(" "));

  // 3. Licenses: a trust extra, never a requirement.
  const lic: string[] = [];
  const matched = i.licenseMatches.reduce((a, m) => a + m.count, 0);
  if (matched > 0) {
    lic.push(`For ${matched} ${plural(matched, "builder")} we matched an active license record (${joinList(i.licenseMatches.map((m) => `${m.board}: ${m.count}`))}) and show the number and the check date on its card.`);
  }
  if (i.noStateLicense > 0) {
    lic.push(`${i.stateName} has no statewide general contractor license, so there is no state license record to match here. Ask each builder which permits and trade licenses its work needs.`);
  } else if (matched < i.builders) {
    lic.push(`${matched === 0 ? "We did not match a state license record for these builders" : "The others have no license match yet"} in the data we check. That does not mean they are unlicensed: ask each builder for its license number and confirm it with the state board.`);
  }
  if (lic.length) p.push(lic.join(" "));

  // 4. Data.
  const data: string[] = [];
  if (i.lastChecked) data.push(`The builders' websites were last checked on ${i.lastChecked}.`);
  if (i.release) data.push(`Listings come from the Overture Maps open data release ${i.release}.`);
  data.push("Builders are ordered by how clearly their own site shows outdoor kitchen work, with a license match and distance from the city center as smaller factors. You contact them directly.");
  p.push(data.join(" "));

  return { paragraphs: p, disclosure: WRITEUP_DISCLOSURE };
}
