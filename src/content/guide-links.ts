/**
 * Guide linking copy (Dec 14, 2026 brief). City slugs are a starting assignment of the
 * cities that had Search Console rows, in impression order. Hartford and Savannah are
 * the extra cities the brief names, used only when a preferred city is not indexable.
 * The rendered block keeps only cities the caller passes in (the indexable set).
 */

export type GuideCityRef = { slug: string; name: string; state: string };

export type GuideBodyProps = {
  cities: readonly GuideCityRef[];
  showCalculator: boolean;
};

export const TRAEGER_BUILD_IN =
  "https://cdn.shopify.com/s/files/1/1848/5313/files/New_Timberline-Build-In-Instructions.pdf?v=1667552912";

/** Preferred cities, in impression order, then the brief's backfill cities. */
export const CITY_IMPRESSION_ORDER = [
  "nashville-tn",
  "birmingham-al",
  "phoenix-az",
  "memphis-tn",
  "tucson-az",
  "greenville-sc",
  "fort-worth-tx",
  "washington-dc",
  "kansas-city-mo",
  "louisville-ky",
  "boston-ma",
  "cleveland-oh",
  "salt-lake-city-ut",
  "milwaukee-wi",
  "indianapolis-in",
  "hartford-ct",
  "savannah-ga",
] as const;

export const GUIDE_BUILDER_BLOCKS: Record<string, { intro: string; slugs: readonly string[] }> = {
  "planning-your-outdoor-kitchen-layout": {
    intro: "Once the layout is drawn, take it to two or three builders and ask for an itemized written quote that covers structure, utilities, appliances and permits.",
    slugs: ["nashville-tn", "birmingham-al", "phoenix-az", "memphis-tn"],
  },
  "outdoor-kitchen-on-a-deck": {
    intro: "A local builder can tell you how your building department handles decks, gas and electrical permits.",
    slugs: ["tucson-az", "greenville-sc", "fort-worth-tx", "washington-dc"],
  },
  "outdoor-kitchen-counter-height-and-depth": {
    intro: "Once you have a footprint, ask each builder to confirm the grill cut-outs against your grill's manual before cabinets are ordered.",
    slugs: ["kansas-city-mo", "louisville-ky", "boston-ma", "cleveland-oh"],
  },
  "outdoor-kitchen-countertop-materials": {
    intro: "Ask each builder which slab or tile they have installed in your climate, and ask for the maker's written outdoor data.",
    slugs: ["salt-lake-city-ut", "milwaukee-wi", "indianapolis-in"],
  },
  "wood-fired-outdoor-kitchen": {
    intro: "Ask each builder whether they have built around a wood-fired oven or grill before, and ask them to show the clearances and chimney from your appliance's manual on the drawing.",
    slugs: ["knoxville-tn", "colorado-springs-co", "boise-id", "pittsburgh-pa"],
  },
};

/** Indexable cities for one guide's builder block. Drops any slug that is not in `indexable`, then backfills in impression order. */
export function builderCitiesForGuide(slug: string, indexable: readonly GuideCityRef[]): GuideCityRef[] {
  const spec = GUIDE_BUILDER_BLOCKS[slug];
  if (!spec) return [];
  const bySlug = new Map(indexable.map((c) => [c.slug, c]));
  const out: GuideCityRef[] = [];
  const have = new Set<string>();
  const take = (s: string) => {
    if (have.has(s)) return;
    const city = bySlug.get(s);
    if (!city) return;
    out.push(city);
    have.add(s);
  };
  for (const s of spec.slugs) take(s);
  if (out.length < spec.slugs.length) {
    for (const s of CITY_IMPRESSION_ORDER) {
      if (out.length >= spec.slugs.length) break;
      take(s);
    }
  }
  return out;
}

/** Cards shared by city pages and the contractors hub. Guide links render only when that guide is renderable. */
export const BEFORE_YOU_CALL = [
  { slug: "planning-your-outdoor-kitchen-layout", title: "Settle the layout first", body: "Straight, L, U, island or galley, and the aisles each needs." },
  { slug: "outdoor-kitchen-counter-height-and-depth", title: "Know your dimensions", body: "Cabinet, counter, bar and aisle sizes, each with its source." },
  { slug: "outdoor-kitchen-on-a-deck", title: "Building on a deck?", body: "What to check on weight, heat, gas and permits." },
  { slug: "outdoor-kitchen-countertop-materials", title: "Choose a top for your climate", body: "Sun, freezing winters and salt air each favor a different surface." },
] as const;

