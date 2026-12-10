import citiesFile from "@/content/cities.json";

/**
 * Main US cities and metros (one page per metro, no suburbs). Owner decision, Dec 9, 2026:
 * launch all main US cities at once. Whether a city page renders, and whether it is indexable,
 * is decided only by cityEligibility (src/lib/indexing.ts) on live database signals
 * (src/lib/contractors.ts). With no verified contractors, a city URL is a 404.
 *
 * Coordinates: US Census Bureau 2024 Gazetteer place internal points (see cities.json).
 * The ingest job (scripts/ingest/contractors.mjs) upserts this list into the City table.
 */
export type MainCity = { slug: string; name: string; state: string; lat: number; lng: number; censusGeoid: string };

export const MAIN_CITIES: MainCity[] = citiesFile.cities;

export function getMainCity(slug: string): MainCity | undefined {
  return MAIN_CITIES.find((c) => c.slug === slug);
}

export function cityPath(city: { slug: string }): string {
  return `/contractors/${city.slug}`;
}

export const STATE_NAMES: Record<string, string> = {
  AK: "Alaska", AL: "Alabama", AR: "Arkansas", AZ: "Arizona", CA: "California", CO: "Colorado", CT: "Connecticut",
  DC: "District of Columbia", FL: "Florida", GA: "Georgia", HI: "Hawaii", IA: "Iowa", ID: "Idaho", IL: "Illinois",
  IN: "Indiana", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", MA: "Massachusetts", MD: "Maryland", MI: "Michigan",
  MN: "Minnesota", MO: "Missouri", NC: "North Carolina", NE: "Nebraska", NM: "New Mexico", NV: "Nevada", NY: "New York",
  OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island", SC: "South Carolina",
  TN: "Tennessee", TX: "Texas", UT: "Utah", VA: "Virginia", WA: "Washington", WI: "Wisconsin",
};

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

/**
 * Nearby-city candidates (Growth review, section 4): same state, within about 100 miles (161 km),
 * at most 6, nearest first. Callers keep only cities that are indexable.
 */
export function nearbyCandidates(city: { slug: string; state: string; lat: number; lng: number }): MainCity[] {
  return MAIN_CITIES.filter((c) => c.slug !== city.slug && c.state === city.state)
    .map((c) => ({ c, d: haversineKm(city.lat, city.lng, c.lat, c.lng) }))
    .filter((x) => x.d <= 161)
    .sort((a, b) => a.d - b.d)
    .slice(0, 6)
    .map((x) => x.c);
}
