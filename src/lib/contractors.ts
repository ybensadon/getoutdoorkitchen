import { db } from "./db";
import { CITY_GATES, cityEligibility, type CityEligibility, type CitySignals } from "./indexing";
import { MAIN_CITIES, STATE_NAMES, getMainCity, type MainCity } from "./cities";
import { relatedFor } from "./related-cities";
import { cityWriteup, type WriteupInput } from "./city-writeup";
import { formatDate, licenseBoardName } from "./contractor-format";

/**
 * Read side of the contractor directory. Everything shown comes from rows the ingest jobs wrote
 * (open data + license boards + the contractor's own site). Nothing is invented: with no data,
 * a city has no verified contractors and its URL is a 404.
 */

export const FRESH_EVIDENCE_DAYS = 90;
export const FRESH_LICENSE_DAYS = 120; // license checks older than this are no longer shown as current
const DAY = 86_400_000;

export type EvidenceItem = { url: string; title: string | null; phrases: Record<string, number>; count: number; dedicated: boolean; checkedAt: string };
export type LocalFact = { text: string; sourceName: string; sourceUrl: string; checkedAt: string };

export type ContractorCard = {
  id: string;
  name: string;
  categories: string[];
  locality: string | null;
  region: string | null;
  address: string | null;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  website: string | null;
  distanceKm: number | null;
  licenseStatus: string;
  licenseNumber: string | null;
  licenseName: string | null;
  licenseClass: string | null;
  licenseUrl: string | null;
  licenseSource: string | null;
  licenseNote: string | null;
  licenseIssuedAt: Date | null;
  licenseCheckedAt: Date | null;
  evidence: EvidenceItem[];
  evidenceCheckedAt: Date | null;
  sourceRelease: string | null;
  sourceLicense: string | null;
};

export type CityPage = {
  city: MainCity & { cityText: string | null };
  contractors: ContractorCard[];
  facts: LocalFact[];
  /** Paragraphs for the "About this list" section: the admin's own text if set, else generated from real data. */
  writeup: { paragraphs: string[]; generated: boolean; disclosure: string | null };
  signals: CitySignals;
  eligibility: CityEligibility;
  lastVerified: Date | null;
  /** Related indexable cities (same Census division, reciprocal). Not the old 100-mile list. */
  related: { slug: string; name: string; state: string }[];
};

export function countWords(text: string | null | undefined): number {
  return (String(text || "").match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []).length;
}

export function citedFacts(json: unknown): LocalFact[] {
  if (!Array.isArray(json)) return [];
  return json.filter((f): f is LocalFact => !!f && typeof f.text === "string" && /^https?:\/\//.test(f.sourceUrl || ""));
}

function evidenceOf(json: unknown): EvidenceItem[] {
  return Array.isArray(json) ? (json as EvidenceItem[]).filter((e) => e && typeof e.url === "string") : [];
}

/** Fresh = the builder's website evidence was checked within 90 days. License checks are an extra. */
export function isFresh(c: { evidenceCheckedAt: Date | null }, now = new Date()): boolean {
  const ev = c.evidenceCheckedAt ? (now.getTime() - c.evidenceCheckedAt.getTime()) / DAY : Infinity;
  return ev <= FRESH_EVIDENCE_DAYS;
}

/** Verified contractor counts per city slug (one query). Empty when the database is unavailable. */
async function verifiedCounts(): Promise<Map<string, { verified: number; lastVerified: Date | null; fresh: boolean }>> {
  const prisma = db();
  const out = new Map<string, { verified: number; lastVerified: Date | null; fresh: boolean }>();
  if (!prisma) return out;
  const links = await prisma.contractorCity.findMany({
    where: { excludedReason: null, contractor: { status: "verified" }, city: { hiddenAt: null } },
    select: { city: { select: { slug: true } }, contractor: { select: { evidenceCheckedAt: true, licenseCheckedAt: true } } },
  });
  const now = new Date();
  for (const l of links) {
    const cur = out.get(l.city.slug) || { verified: 0, lastVerified: null, fresh: true };
    cur.verified++;
    const dates = [l.contractor.evidenceCheckedAt, l.contractor.licenseCheckedAt].filter((d): d is Date => !!d);
    for (const d of dates) if (!cur.lastVerified || d > cur.lastVerified) cur.lastVerified = d;
    cur.fresh = cur.fresh && isFresh(l.contractor, now);
    out.set(l.city.slug, cur);
  }
  return out;
}

export type CityStatus = { slug: string; name: string; state: string; lat: number; lng: number; disposition: CityEligibility["disposition"]; verified: number; lastVerified: Date | null };

type CityRow = { slug: string; name: string; state: string; lat: number; lng: number; censusGeoid: string | null; hiddenAt: Date | null; origin: string };

/**
 * Every city we have a page for: the main cities (src/content/cities.json, in their order), then cities added from
 * the visitor city queue (City rows with origin "requested", which are not in the JSON file).
 */
export function allCities(rows: readonly CityRow[]): MainCity[] {
  const main = new Set(MAIN_CITIES.map((c) => c.slug));
  const requested = rows
    .filter((r) => r.origin === "requested" && !main.has(r.slug))
    .map((r) => ({ slug: r.slug, name: r.name, state: r.state, lat: r.lat, lng: r.lng, censusGeoid: r.censusGeoid ?? "" }))
    .sort((a, b) => a.name.localeCompare(b.name));
  return [...MAIN_CITIES, ...requested];
}

/** How long a successful read of the city list is reused within one server process. */
export const CITY_STATUS_TTL_MS = 15 * 60_000;

type CityStatusCache = { at: number; value: CityStatus[] };
const g = globalThis as unknown as { __gokCityStatuses?: CityStatusCache };

/**
 * Status of every main city, for the hub, sitemap, home, header and footer links.
 *
 * The list is read from the database at request time and kept in memory for 15 minutes. It is deliberately
 * NOT a "use cache" entry: the build has no database (db() returns null), and a cached function's build-time
 * result, an empty list, was stored and served after every deploy until the 15-minute revalidation, so the
 * sitemap, the hub and the home page lost their city links. Pages that show the list render it per request
 * (await connection()), so the build never produces it.
 *
 * Never stores an empty or failed result from a missing database: during the build or without DATABASE_URL it
 * returns [] without storing anything, and if the database read fails it returns the last good list (or [] if
 * there is none) and retries on the next call.
 */
export async function cityStatuses(now?: number): Promise<CityStatus[]> {
  const prisma = db();
  if (!prisma) return [];
  // Monotonic clock, not Date.now(): this list is also read while Next.js prerenders or revalidates a
  // page's static shell (header, footer, recipe pages), and Date.now() there throws
  // "encountered the unstable value Date.now() while prerendering" (logged on every route).
  // Only the age of the cached list matters, so elapsed process time is enough.
  now ??= performance.now();
  const hit = g.__gokCityStatuses;
  if (hit && now - hit.at < CITY_STATUS_TTL_MS) return hit.value;
  try {
    const [counts, rows] = await Promise.all([
      verifiedCounts(),
      prisma.city.findMany({ select: { slug: true, name: true, state: true, lat: true, lng: true, censusGeoid: true, hiddenAt: true, origin: true } }),
    ]);
    const bySlug = new Map(rows.map((r) => [r.slug, r]));
    const value = allCities(rows).map((c) => {
      const row = bySlug.get(c.slug);
      const n = counts.get(c.slug);
      const signals: CitySignals = {
        verifiedContractors: n?.verified ?? 0,
        dataFresh: !!n && n.fresh,
        hidden: !!row?.hiddenAt,
      };
      return { slug: c.slug, name: c.name, state: c.state, lat: c.lat, lng: c.lng, disposition: cityEligibility(signals).disposition, verified: signals.verifiedContractors, lastVerified: n?.lastVerified ?? null };
    });
    g.__gokCityStatuses = { at: now, value };
    return value;
  } catch (e) {
    console.error("[cityStatuses] database error", e);
    return hit ? hit.value : [];
  }
}

export async function indexableCityStatuses(): Promise<CityStatus[]> {
  return (await cityStatuses()).filter((c) => c.disposition === "index");
}

function writeupInput(main: MainCity, contractors: ContractorCard[]): WriteupInput {
  const checks = contractors.map((c) => c.evidenceCheckedAt).filter((d): d is Date => !!d);
  const lastSiteCheck = checks.length ? new Date(Math.max(...checks.map((d) => d.getTime()))) : null;
  const places = new Map<string, number>();
  for (const c of contractors) if (c.locality) places.set(c.locality, (places.get(c.locality) ?? 0) + 1);
  const dists = contractors.map((c) => c.distanceKm).filter((d): d is number => d != null).map((d) => d * 0.621371);
  const boards = new Map<string, number>();
  for (const c of contractors) if (c.licenseStatus === "active") boards.set(licenseBoardName(c.licenseSource), (boards.get(licenseBoardName(c.licenseSource)) ?? 0) + 1);
  const release = contractors.find((c) => c.sourceRelease)?.sourceRelease ?? null;
  return {
    city: main.name,
    stateName: STATE_NAMES[main.state] ?? main.state,
    builders: contractors.length,
    dedicatedPages: contractors.filter((c) => c.evidence.some((e) => e.dedicated)).length,
    places: [...places].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name)),
    nearestMiles: dists.length ? Math.max(1, Math.round(Math.min(...dists))) : null,
    withinTenMiles: dists.filter((d) => d <= 10).length,
    withinTwentyFiveMiles: dists.filter((d) => d <= 25).length,
    licenseMatches: [...boards].map(([board, count]) => ({ board, count })).sort((a, b) => b.count - a.count || a.board.localeCompare(b.board)),
    noStateLicense: contractors.filter((c) => c.licenseStatus === "not_required").length,
    lastChecked: lastSiteCheck ? formatDate(lastSiteCheck) : null,
    release,
    minToIndex: CITY_GATES.minVerifiedToIndex,
  };
}

/** Full data for one city page, read at request time. Null when the city is unknown or the DB is unavailable. */
export async function getCityPage(slug: string): Promise<CityPage | null> {
  const prisma = db();
  if (!prisma) return null;
  const row = await prisma.city.findUnique({
    where: { slug },
    include: {
      contractors: {
        where: { excludedReason: null, contractor: { status: "verified" } },
        orderBy: [{ rank: "asc" }],
        include: { contractor: true },
      },
    },
  });
  if (!row || row.hiddenAt) return null;
  // A main city (cities.json) or one added from the visitor city queue (database only).
  const main: MainCity | undefined =
    getMainCity(slug) ?? (row.origin === "requested" ? { slug: row.slug, name: row.name, state: row.state, lat: row.lat, lng: row.lng, censusGeoid: row.censusGeoid ?? "" } : undefined);
  if (!main) return null;
  const now = new Date();
  const contractors: ContractorCard[] = row.contractors.map(({ contractor: c, distanceKm }) => ({
    id: c.id,
    name: c.name,
    categories: c.categories,
    locality: c.locality,
    region: c.region,
    address: c.address,
    lat: c.lat,
    lng: c.lng,
    phone: c.phone,
    website: c.website,
    distanceKm,
    licenseStatus: c.licenseStatus,
    licenseNumber: c.licenseNumber,
    licenseName: c.licenseName,
    licenseClass: c.licenseClass,
    licenseUrl: c.licenseUrl,
    licenseSource: c.licenseSource,
    licenseNote: c.licenseNote,
    licenseIssuedAt: c.licenseIssuedAt,
    licenseCheckedAt: c.licenseCheckedAt,
    evidence: evidenceOf(c.evidenceJson),
    evidenceCheckedAt: c.evidenceCheckedAt,
    sourceRelease: c.sourceRelease,
    sourceLicense: c.sourceLicense,
  }));
  const facts = citedFacts(row.localFactsJson);
  const signals: CitySignals = {
    verifiedContractors: contractors.length,
    dataFresh: contractors.length > 0 && contractors.every((c) => isFresh(c, now)),
    hidden: false,
  };
  let lastVerified: Date | null = null;
  for (const c of contractors) for (const d of [c.evidenceCheckedAt, c.licenseCheckedAt]) if (d && (!lastVerified || d > lastVerified)) lastVerified = d;
  const indexable = await indexableCityStatuses();
  const own = (row.cityText || "").split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean);
  const writeup = own.length
    ? { paragraphs: own, generated: false, disclosure: null }
    : { ...cityWriteup(writeupInput(main, contractors)), generated: true };
  return {
    city: { ...main, cityText: row.cityText },
    contractors,
    facts,
    writeup,
    signals,
    eligibility: cityEligibility(signals),
    lastVerified,
    related: relatedFor(main, indexable),
  };
}
