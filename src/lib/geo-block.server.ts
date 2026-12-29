import fs from "node:fs";
import path from "node:path";
import { MmdbReader } from "./mmdb";
import { clientIp } from "./geo";
import {
  GEO_BLOCK_BODY,
  GEO_BLOCK_HEADERS,
  blockedCountries,
  geoBlockEnabled,
  shouldBlockRequest,
} from "./geo-block";
import { isVerifiedSearchCrawler } from "./crawler-verify.server";

/**
 * Local country lookup for request blocking.
 *
 * City Lite (src/lib/geo.server.ts) is optional: a failed download never fails the build, so it is not always
 * on the Render instance. Country Lite is ~8 MB on disk, includes country.iso_code, and is downloaded at
 * build time (scripts/fetch-dbip.mjs). The existing streaming MMDB reader keeps RAM to a 256 KB block cache.
 *
 * Lookup order: Country Lite, then City Lite if that file is present. Missing files fail open.
 */

export const DBIP_COUNTRY_FILE =
  process.env.DBIP_COUNTRY_MMDB_PATH ||
  path.join(/* turbopackIgnore: true */ process.cwd(), "data", "geo", "dbip-country-lite.mmdb");

export const DBIP_CITY_FILE =
  process.env.DBIP_MMDB_PATH || path.join(/* turbopackIgnore: true */ process.cwd(), "data", "geo", "dbip-city-lite.mmdb");

type Slot = { reader: MmdbReader | null; mtimeMs: number; checkedAt: number };
type Store = { country: Slot; city: Slot };
const g = globalThis as unknown as { __gokGeoBlock?: Store };
const store: Store = (g.__gokGeoBlock ??= {
  country: { reader: null, mtimeMs: 0, checkedAt: 0 },
  city: { reader: null, mtimeMs: 0, checkedAt: 0 },
});

function openSlot(slot: Slot, file: string, now: number): MmdbReader | null {
  if (slot.reader && now - slot.checkedAt < 600_000) return slot.reader;
  slot.checkedAt = now;
  let mtimeMs: number | null = null;
  try {
    mtimeMs = fs.statSync(file).mtimeMs;
  } catch {
    slot.reader?.close();
    slot.reader = null;
    slot.mtimeMs = 0;
    return null;
  }
  if (slot.reader && mtimeMs === slot.mtimeMs) return slot.reader;
  try {
    const next = new MmdbReader(file);
    slot.reader?.close();
    slot.reader = next;
    slot.mtimeMs = mtimeMs;
  } catch (e) {
    console.error("[geo-block] DB-IP file unreadable: " + (e as Error).message);
  }
  return slot.reader;
}

function countryFromReader(reader: MmdbReader | null, ip: string): string | null {
  if (!reader) return null;
  try {
    const rec = reader.get<{ country?: { iso_code?: string } }>(ip);
    const code = rec?.country?.iso_code;
    return typeof code === "string" && /^[A-Za-z]{2}$/.test(code) ? code.toUpperCase() : null;
  } catch (e) {
    console.error("[geo-block] lookup failed: " + (e as Error).message);
    return null;
  }
}

/** ISO country for an IP from the local DB-IP files, or null when unknown. Never throws. */
export function lookupCountry(ip: string, now = Date.now()): string | null {
  const fromCountry = countryFromReader(openSlot(store.country, DBIP_COUNTRY_FILE, now), ip);
  if (fromCountry) return fromCountry;
  return countryFromReader(openSlot(store.city, DBIP_CITY_FILE, now), ip);
}

type HeaderBag = { get(name: string): string | null };

export type GeoBlockRequest = {
  headers: HeaderBag;
  nextUrl?: { pathname: string };
  url?: string;
};

function pathnameOf(request: GeoBlockRequest): string {
  if (request.nextUrl?.pathname) return request.nextUrl.pathname;
  try {
    return new URL(request.url ?? "/", "http://localhost").pathname;
  } catch {
    return "/";
  }
}

/**
 * 403 Response when this request is from a blocked country; otherwise null (continue).
 * Genuine Googlebot and Bingbot are allowed through after the country check: bundled official IP ranges first,
 * then forward-confirmed reverse DNS for addresses outside those lists. A crawler name in the request is never
 * an exemption.
 * The crawler check runs only when the country would otherwise be blocked.
 */
export async function geoBlockResponse(request: GeoBlockRequest, env: NodeJS.ProcessEnv = process.env): Promise<Response | null> {
  const ip = clientIp((n) => request.headers.get(n));
  const block = shouldBlockRequest({
    enabled: geoBlockEnabled(env),
    pathname: pathnameOf(request),
    ip,
    cfCountryHeader: request.headers.get("cf-ipcountry"),
    lookupCountry,
    blocked: blockedCountries(env),
  });
  if (!block) return null;
  if (ip && (await isVerifiedSearchCrawler(ip))) return null;
  return new Response(GEO_BLOCK_BODY, { status: 403, headers: GEO_BLOCK_HEADERS });
}
