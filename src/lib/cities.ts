import citiesFile from "@/content/cities.json";
import { US_STATE_NAMES, haversineKm } from "./geo";

/**
 * Main US cities and metros (one page per metro, no suburbs). Owner decision, Dec 9, 2026:
 * launch all main US cities at once. Whether a city page renders, and whether it is indexable,
 * is decided only by cityEligibility (src/lib/indexing.ts) on live database signals
 * (src/lib/contractors.ts). With no verified contractors, a city URL is a 404.
 *
 * Coordinates: US Census Bureau 2024 Gazetteer place internal points (see cities.json).
 * The ingest job (scripts/ingest/contractors.mjs) upserts this list into the City table. Cities that visitors ask for
 * (the city queue, scripts/lib/city-queue.mjs) are added to the City table only, with origin "requested", and are
 * read from the database (src/lib/contractors.ts).
 */
export type MainCity = { slug: string; name: string; state: string; lat: number; lng: number; censusGeoid: string };

export const MAIN_CITIES: MainCity[] = citiesFile.cities;

export function getMainCity(slug: string): MainCity | undefined {
  return MAIN_CITIES.find((c) => c.slug === slug);
}

export function cityPath(city: { slug: string }): string {
  return `/contractors/${city.slug}`;
}

/** All 50 states and DC (shared with the visitor-location code, which can land in any state). */
export const STATE_NAMES: Record<string, string> = US_STATE_NAMES;

export { haversineKm };

/**
 * Nearby-city candidates (Growth review, section 4): same state, within about 100 miles (161 km),
 * at most 6, nearest first. Callers keep only cities that are indexable.
 */
export function nearbyCandidates<T extends { slug: string; state: string; lat: number; lng: number } = MainCity>(
  city: { slug: string; state: string; lat: number; lng: number },
  pool: readonly T[] = MAIN_CITIES as unknown as T[],
): T[] {
  return pool.filter((c) => c.slug !== city.slug && c.state === city.state)
    .map((c) => ({ c, d: haversineKm(city.lat, city.lng, c.lat, c.lng) }))
    .filter((x) => x.d <= 161)
    .sort((a, b) => a.d - b.d)
    .slice(0, 6)
    .map((x) => x.c);
}
