/**
 * Related cities (Dec 14, 2026 linking brief, section 5.2).
 *
 * For each city, take up to 3 other cities in the same Census Bureau division:
 * same state first, then by great-circle distance. If that division has fewer
 * than 3 other cities in the pool, fill from the nearest cities overall.
 * Every link is then made reciprocal.
 *
 * Callers pass only indexable cities. A rendered noindex city can ask for its
 * own outbound list; those links are not added back onto the indexable pages.
 *
 * Divisions: U.S. Census Bureau, Census Regions and Divisions of the United States
 * (https://www2.census.gov/geo/pdfs/maps-data/maps/reference/us_regdiv.pdf).
 */
export const CENSUS_DIVISION: Record<string, string> = {
  CT: "new-england", ME: "new-england", MA: "new-england", NH: "new-england", RI: "new-england", VT: "new-england",
  NJ: "middle-atlantic", NY: "middle-atlantic", PA: "middle-atlantic",
  IL: "east-north-central", IN: "east-north-central", MI: "east-north-central", OH: "east-north-central", WI: "east-north-central",
  IA: "west-north-central", KS: "west-north-central", MN: "west-north-central", MO: "west-north-central", NE: "west-north-central", ND: "west-north-central", SD: "west-north-central",
  DE: "south-atlantic", DC: "south-atlantic", FL: "south-atlantic", GA: "south-atlantic", MD: "south-atlantic", NC: "south-atlantic", SC: "south-atlantic", VA: "south-atlantic", WV: "south-atlantic",
  AL: "east-south-central", KY: "east-south-central", MS: "east-south-central", TN: "east-south-central",
  AR: "west-south-central", LA: "west-south-central", OK: "west-south-central", TX: "west-south-central",
  AZ: "mountain", CO: "mountain", ID: "mountain", MT: "mountain", NV: "mountain", NM: "mountain", UT: "mountain", WY: "mountain",
  AK: "pacific", CA: "pacific", HI: "pacific", OR: "pacific", WA: "pacific",
};

export type GeoCity = { slug: string; name: string; state: string; lat: number; lng: number };

/** Same great-circle formula as haversineKm in src/lib/geo.ts. Local so node:test can load this file. */
function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

const dist = (a: GeoCity, b: GeoCity) => haversineKm(a.lat, a.lng, b.lat, b.lng);

/** Same state first, then nearer, then slug, so the order is stable. */
function byStateThenDistance(origin: GeoCity) {
  return (a: GeoCity, b: GeoCity) => {
    const state = Number(b.state === origin.state) - Number(a.state === origin.state);
    if (state) return state;
    const d = dist(origin, a) - dist(origin, b);
    if (d) return d;
    return a.slug.localeCompare(b.slug);
  };
}

function byDistance(origin: GeoCity) {
  return (a: GeoCity, b: GeoCity) => dist(origin, a) - dist(origin, b) || a.slug.localeCompare(b.slug);
}

/** Up to 3 cities. Does not include `origin`. */
export function selectRelated<T extends GeoCity>(origin: GeoCity, pool: readonly T[]): T[] {
  const others = pool.filter((c) => c.slug !== origin.slug);
  const division = CENSUS_DIVISION[origin.state];
  const inDivision = others.filter((c) => CENSUS_DIVISION[c.state] === division).sort(byStateThenDistance(origin));
  const picked = inDivision.slice(0, 3);
  if (picked.length < 3) {
    const have = new Set(picked.map((c) => c.slug));
    const rest = others.filter((c) => !have.has(c.slug)).sort(byDistance(origin));
    picked.push(...rest.slice(0, 3 - picked.length));
  }
  return picked;
}

/** Reciprocal related-city lists for every city in `pool`. Keys are slugs. */
export function relatedCityMap<T extends GeoCity>(pool: readonly T[]): Map<string, T[]> {
  const bySlug = new Map(pool.map((c) => [c.slug, c]));
  const links = new Map<string, Set<string>>();
  for (const city of pool) links.set(city.slug, new Set());
  for (const city of pool) {
    for (const other of selectRelated(city, pool)) {
      links.get(city.slug)!.add(other.slug);
      links.get(other.slug)!.add(city.slug);
    }
  }
  const out = new Map<string, T[]>();
  for (const city of pool) {
    const list = [...(links.get(city.slug) ?? [])]
      .map((slug) => bySlug.get(slug))
      .filter((c): c is T => !!c && c.slug !== city.slug)
      .sort(byStateThenDistance(city));
    out.set(city.slug, list);
  }
  return out;
}

/**
 * Related cities to show on one page. Indexable cities use the reciprocal map.
 * A city that is not in the pool (rendered, but not indexable) gets a one-way
 * list into the pool, so indexable pages do not link back to it.
 */
export function relatedFor<T extends GeoCity>(city: GeoCity, pool: readonly T[]): T[] {
  if (pool.some((c) => c.slug === city.slug)) return relatedCityMap(pool).get(city.slug) ?? [];
  return selectRelated(city, pool);
}
