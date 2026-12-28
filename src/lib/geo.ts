/**
 * Visitor location helpers for the contractors hub and the home page (pure functions, no I/O except the queue
 * upsert, which takes its database client as an argument, so tests run without Next.js or a database).
 *
 * Privacy: IP addresses are only read from the request headers and passed to the local DB-IP lookup
 * (src/lib/geo.server.ts). Nothing here logs, stores or returns an IP. The city queue stores a city name,
 * state and the city's own coordinates (from DB-IP), never anything about the visitor.
 */

export const US_STATE_NAMES: Record<string, string> = {
  AK: "Alaska", AL: "Alabama", AR: "Arkansas", AZ: "Arizona", CA: "California", CO: "Colorado", CT: "Connecticut",
  DC: "District of Columbia", DE: "Delaware", FL: "Florida", GA: "Georgia", HI: "Hawaii", IA: "Iowa", ID: "Idaho",
  IL: "Illinois", IN: "Indiana", KS: "Kansas", KY: "Kentucky", LA: "Louisiana", MA: "Massachusetts", MD: "Maryland",
  ME: "Maine", MI: "Michigan", MN: "Minnesota", MO: "Missouri", MS: "Mississippi", MT: "Montana", NC: "North Carolina",
  ND: "North Dakota", NE: "Nebraska", NH: "New Hampshire", NJ: "New Jersey", NM: "New Mexico", NV: "Nevada",
  NY: "New York", OH: "Ohio", OK: "Oklahoma", OR: "Oregon", PA: "Pennsylvania", RI: "Rhode Island",
  SC: "South Carolina", SD: "South Dakota", TN: "Tennessee", TX: "Texas", UT: "Utah", VA: "Virginia", VT: "Vermont",
  WA: "Washington", WI: "Wisconsin", WV: "West Virginia", WY: "Wyoming",
};

const STATE_BY_NAME = new Map(Object.entries(US_STATE_NAMES).map(([code, name]) => [name.toLowerCase(), code]));
// DB-IP writes a few subdivision names differently from the list above.
STATE_BY_NAME.set("washington, d.c.", "DC");
STATE_BY_NAME.set("washington d.c.", "DC");

/** Two-letter code for a US state name as DB-IP writes it ("Texas" -> "TX"), or null. */
export function stateCode(name: unknown): string | null {
  if (typeof name !== "string") return null;
  return STATE_BY_NAME.get(name.trim().toLowerCase()) ?? null;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (x: number) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(a));
}

const IPV4 = /^\d{1,3}(\.\d{1,3}){3}$/;

/** Strip a port or brackets from one header value: "1.2.3.4:5678" -> "1.2.3.4", "[2001:db8::1]:443" -> "2001:db8::1". */
function cleanHop(raw: string): string | null {
  let s = raw.trim().replace(/^"|"$/g, "");
  if (!s || s.length > 64) return null;
  const bracket = /^\[([^\]]+)\](?::\d+)?$/.exec(s);
  if (bracket) s = bracket[1];
  else if (/^\d{1,3}(\.\d{1,3}){3}:\d+$/.test(s)) s = s.slice(0, s.lastIndexOf(":"));
  if (IPV4.test(s)) return s.split(".").every((p) => Number(p) <= 255) ? s : null;
  return /^[0-9a-fA-F:.]+$/.test(s) && s.includes(":") ? s : null;
}

/**
 * The visitor's IP from the request headers: Cloudflare's CF-Connecting-IP first (Render sits behind Cloudflare),
 * then True-Client-IP, then the first hop of X-Forwarded-For (what Render's proxy sets). Null when none holds a
 * valid address.
 */
export function clientIp(get: (name: string) => string | null | undefined): string | null {
  const cf = get("cf-connecting-ip");
  if (cf) {
    const ip = cleanHop(cf);
    if (ip) return ip;
  }
  const trueClient = get("true-client-ip");
  if (trueClient) {
    const ip = cleanHop(trueClient);
    if (ip) return ip;
  }
  const xff = get("x-forwarded-for");
  if (xff) return cleanHop(xff.split(",")[0] ?? "");
  return null;
}

export type Place = { city: string; state: string; lat: number; lng: number };

// A real place name: letters (any script with accents), spaces, dots, apostrophes and hyphens, 2-60 characters.
const PLACE_NAME = /^[\p{L}][\p{L}\p{M} .'’-]{1,59}$/u;

/**
 * A US city from a DB-IP City Lite record, or null (outside the US, no city name, unknown state, no coordinates).
 * Only names DB-IP itself returns are ever used, so the queue cannot be filled with made-up text.
 */
export function placeFromRecord(rec: unknown): Place | null {
  const r = rec as { country?: { iso_code?: string }; city?: { names?: { en?: string } }; subdivisions?: { names?: { en?: string } }[]; location?: { latitude?: number; longitude?: number } } | null;
  if (!r || r.country?.iso_code !== "US") return null;
  const city = r.city?.names?.en?.trim();
  if (!city || !PLACE_NAME.test(city)) return null;
  const state = stateCode(r.subdivisions?.[0]?.names?.en);
  const lat = r.location?.latitude;
  const lng = r.location?.longitude;
  if (!state || typeof lat !== "number" || typeof lng !== "number" || !Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { city, state, lat, lng };
}

/** URL slug for a city, same shape as src/content/cities.json: "St. Louis", "MO" -> "st-louis-mo". */
export function citySlug(name: string, state: string): string {
  const base = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’.]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return base + "-" + state.toLowerCase();
}

/** About 25 miles: a visitor this close to one of our city centers is covered by that city's list. */
export const COVERED_KM = 40;

type Point = { lat: number; lng: number };

/** The n cities closest to a point (haversine), nearest first, with the distance in km and miles. */
export function nearestCities<T extends Point>(from: Point, cities: readonly T[], n = 4): (T & { distanceKm: number; miles: number })[] {
  return cities
    .map((c) => {
      const distanceKm = haversineKm(from.lat, from.lng, c.lat, c.lng);
      return { ...c, distanceKm, miles: Math.max(1, Math.round(distanceKm * 0.621371)) };
    })
    .sort((a, b) => a.distanceKm - b.distanceKm)
    .slice(0, Math.max(0, n));
}

/** How many cities the "near you" block shows: the nearest live city plus the next three. */
export const NEAR_COUNT = 4;

/** The nearest live (indexable) cities to a point; noindex and unrendered cities are never offered. */
export function nearestLiveCities<T extends Point & { disposition: string }>(from: Point, cities: readonly T[], n = NEAR_COUNT) {
  return nearestCities(from, cities.filter((c) => c.disposition === "index"), n);
}

/** Distance as shown on the site: rounded to 5 miles, and left out (null) under 10 miles. */
export function aboutMiles(miles: number): number | null {
  if (!Number.isFinite(miles) || miles < 10) return null;
  return Math.max(10, Math.round(miles / 5) * 5);
}

/** Beyond this, the near-you block adds "Many builders travel. Check their service areas." */
export const FAR_MILES = 150;

export type NearbyCity = { name: string; state: string; path: string; builders: number; about: number | null; live: boolean };
export type NearbyStatus = "ok" | "none" | "non_us";
export type NearbyResponse = {
  status: NearbyStatus;
  /** The visitor's approximate city (IP lookups only; never their coordinates). */
  place: { city: string; state: string } | null;
  /** No city of ours is within COVERED_KM of the visitor's city. */
  uncovered: boolean;
  /** The visitor's city is in the city queue (only claimed when the queue write succeeded or was already done). */
  onList: boolean;
  nearest: NearbyCity | null;
  others: NearbyCity[];
  /** The nearest city is over FAR_MILES away. */
  far: boolean;
};

type StatusLike = Point & { slug: string; name: string; state: string; disposition: string; verified: number };

/**
 * Body of GET /api/nearby: the nearest city with a page (live or a short noindex list) plus the next three. The
 * crawlable full list on /contractors holds live cities only; noindex cities may still be offered here.
 */
export function nearbyPayload(
  from: Point | null,
  statuses: readonly StatusLike[],
  opts: { place?: { city: string; state: string } | null; onList?: boolean; status?: NearbyStatus } = {},
): NearbyResponse {
  const empty: NearbyResponse = { status: opts.status ?? "none", place: null, uncovered: false, onList: false, nearest: null, others: [], far: false };
  if (!from || (opts.status && opts.status !== "ok")) return empty;
  const shown = statuses.filter((c) => c.disposition === "index" || c.disposition === "noindex");
  const near = nearestCities(from, shown, NEAR_COUNT).map((c) => ({
    name: c.name,
    state: c.state,
    path: "/contractors/" + c.slug,
    builders: c.verified,
    about: aboutMiles(c.miles),
    live: c.disposition === "index",
    miles: c.miles,
  }));
  if (!near.length) return { ...empty, status: "none" };
  const uncovered = !!opts.place && !isCovered(from, statuses);
  const strip = (c: (typeof near)[number]): NearbyCity => ({ name: c.name, state: c.state, path: c.path, builders: c.builders, about: c.about, live: c.live });
  return {
    status: "ok",
    place: opts.place ?? null,
    uncovered,
    onList: uncovered && !!opts.onList,
    nearest: strip(near[0]),
    others: near.slice(1).map(strip),
    far: near[0].miles > FAR_MILES,
  };
}

/** True when the place is within COVERED_KM of any city we already have (live or still being built). */
export function isCovered(place: Point, cities: readonly Point[]): boolean {
  return cities.some((c) => haversineKm(place.lat, place.lng, c.lat, c.lng) <= COVERED_KM);
}

/** Rough US bounds (states, DC, Alaska, Hawaii) for coordinates sent by the "Use my location" button. */
export function inUsBounds(lat: number, lng: number): boolean {
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  const lower48 = lat >= 24 && lat <= 49.5 && lng >= -125 && lng <= -66.5;
  const alaska = lat >= 51 && lat <= 72 && ((lng >= -180 && lng <= -129) || lng >= 172);
  const hawaii = lat >= 18.5 && lat <= 22.5 && lng >= -160.5 && lng <= -154.5;
  return lower48 || alaska || hawaii;
}

/**
 * Limits how often the web process writes to the city queue: one write per city per window (so a busy city costs
 * one UPDATE per window, not one per page view) and a global cap per minute. Memory is bounded.
 */
export class QueueLimiter {
  private readonly perCity = new Map<string, number>();
  private windowStart = 0;
  private writes = 0;
  readonly cityWindowMs: number;
  readonly maxPerMinute: number;
  readonly maxKeys: number;

  constructor(opts: { cityWindowMs?: number; maxPerMinute?: number; maxKeys?: number } = {}) {
    this.cityWindowMs = opts.cityWindowMs ?? 6 * 3_600_000;
    this.maxPerMinute = opts.maxPerMinute ?? 30;
    this.maxKeys = opts.maxKeys ?? 5000;
  }

  allow(key: string, now: number): boolean {
    const last = this.perCity.get(key);
    if (last !== undefined && now - last < this.cityWindowMs) return false;
    if (now - this.windowStart >= 60_000) {
      this.windowStart = now;
      this.writes = 0;
    }
    if (this.writes >= this.maxPerMinute) return false;
    this.writes++;
    this.perCity.delete(key);
    this.perCity.set(key, now);
    if (this.perCity.size > this.maxKeys) this.perCity.delete(this.perCity.keys().next().value as string);
    return true;
  }
}

/** Most pending cities the queue holds; new cities beyond it are dropped until the job catches up. */
export const MAX_PENDING_REQUESTS = 1000;

export type QueueClient = {
  cityRequest: {
    findUnique(args: { where: { key: string }; select?: { id: true; status: true } }): Promise<{ id: string; status: string } | null>;
    update(args: { where: { key: string }; data: Record<string, unknown> }): Promise<unknown>;
    create(args: { data: Record<string, unknown> }): Promise<unknown>;
    count(args: { where: Record<string, unknown> }): Promise<number>;
  };
};

export type QueueResult = "covered" | "rate_limited" | "queued" | "counted" | "queue_full";

/**
 * Upsert a requested city into the queue (table CityRequest), deduped on its slug. The first request creates a
 * pending row; later ones raise requestCount and lastRequestedAt. Cities within COVERED_KM of one we already have
 * are not queued. Stores the city name, state and DB-IP's coordinates for the city only.
 */
export async function recordCityRequest(
  prisma: QueueClient,
  place: Place,
  opts: { known: readonly Point[]; limiter: QueueLimiter; now?: Date },
): Promise<QueueResult> {
  if (isCovered(place, opts.known)) return "covered";
  const key = citySlug(place.city, place.state);
  const now = opts.now ?? new Date();
  if (!opts.limiter.allow(key, now.getTime())) return "rate_limited";
  const bump = { requestCount: { increment: 1 }, lastRequestedAt: now };
  const existing = await prisma.cityRequest.findUnique({ where: { key }, select: { id: true, status: true } });
  if (existing) {
    await prisma.cityRequest.update({ where: { key }, data: bump });
    return "counted";
  }
  if ((await prisma.cityRequest.count({ where: { status: "pending" } })) >= MAX_PENDING_REQUESTS) return "queue_full";
  try {
    await prisma.cityRequest.create({
      data: { key, city: place.city, state: place.state, lat: place.lat, lng: place.lng, requestCount: 1, firstRequestedAt: now, lastRequestedAt: now, status: "pending" },
    });
    return "queued";
  } catch (e) {
    // Another instance created it a moment ago (unique key): count this request instead.
    if ((e as { code?: string })?.code !== "P2002") throw e;
    await prisma.cityRequest.update({ where: { key }, data: bump });
    return "counted";
  }
}
