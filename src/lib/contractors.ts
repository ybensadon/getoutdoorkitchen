import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { cityEligibility, type CityEligibility, type CitySignals } from "./indexing";
import { MAIN_CITIES, getMainCity, nearbyCandidates, type MainCity } from "./cities";

/**
 * Read side of the contractor directory. Everything shown comes from rows the ingest jobs wrote
 * (open data + license boards + the contractor's own site). Nothing is invented: with no data,
 * a city has no verified contractors and its URL is a 404.
 */

export const FRESH_EVIDENCE_DAYS = 90;
export const FRESH_LICENSE_DAYS = 120;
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
  city: MainCity & { cityText: string | null; liveAt: Date | null };
  contractors: ContractorCard[];
  facts: LocalFact[];
  signals: CitySignals;
  eligibility: CityEligibility;
  lastVerified: Date | null;
  nearby: MainCity[];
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

export function isFresh(c: { evidenceCheckedAt: Date | null; licenseCheckedAt: Date | null }, now = new Date()): boolean {
  const ev = c.evidenceCheckedAt ? (now.getTime() - c.evidenceCheckedAt.getTime()) / DAY : Infinity;
  const li = c.licenseCheckedAt ? (now.getTime() - c.licenseCheckedAt.getTime()) / DAY : Infinity;
  return ev <= FRESH_EVIDENCE_DAYS && li <= FRESH_LICENSE_DAYS;
}

/** Verified contractor counts per city slug (one query). Empty when the database is unavailable. */
async function verifiedCounts(): Promise<Map<string, { verified: number; lastVerified: Date | null; fresh: boolean }>> {
  const prisma = db();
  const out = new Map<string, { verified: number; lastVerified: Date | null; fresh: boolean }>();
  if (!prisma) return out;
  const links = await prisma.contractorCity.findMany({
    where: { contractor: { status: "verified" } },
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

export type CityStatus = { slug: string; name: string; state: string; disposition: CityEligibility["disposition"]; verified: number; lastVerified: Date | null };

/**
 * Status of every main city, for the hub, sitemap, home and footer links. Cached and revalidated
 * every 15 minutes; during `next build` (no database) it is empty, so no city is linked.
 */
export async function cityStatuses(): Promise<CityStatus[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86_400 });
  cacheTag("cities");
  const prisma = db();
  if (!prisma) return [];
  try {
    const [counts, rows] = await Promise.all([
      verifiedCounts(),
      prisma.city.findMany({ select: { slug: true, cityText: true, localFactsJson: true, maxOverlap: true, liveAt: true } }),
    ]);
    const bySlug = new Map(rows.map((r) => [r.slug, r]));
    return MAIN_CITIES.map((c) => {
      const row = bySlug.get(c.slug);
      const n = counts.get(c.slug);
      const signals: CitySignals = {
        verifiedContractors: n?.verified ?? 0,
        citySpecificWords: countWords(row?.cityText),
        citedLocalFacts: citedFacts(row?.localFactsJson).length,
        maxOverlap: row?.maxOverlap ?? 0,
        dataFresh: !!n && n.fresh,
        approved: !!row?.liveAt,
      };
      return { slug: c.slug, name: c.name, state: c.state, disposition: cityEligibility(signals).disposition, verified: signals.verifiedContractors, lastVerified: n?.lastVerified ?? null };
    });
  } catch (e) {
    console.error("[cityStatuses] database error", e);
    return [];
  }
}

export async function indexableCityStatuses(): Promise<CityStatus[]> {
  return (await cityStatuses()).filter((c) => c.disposition === "index");
}

/** Full data for one city page, read at request time. Null when the city is unknown or the DB is unavailable. */
export async function getCityPage(slug: string): Promise<CityPage | null> {
  const main = getMainCity(slug);
  const prisma = db();
  if (!main || !prisma) return null;
  const row = await prisma.city.findUnique({
    where: { slug },
    include: {
      contractors: {
        where: { contractor: { status: "verified" } },
        orderBy: [{ rank: "asc" }],
        include: { contractor: true },
      },
    },
  });
  if (!row) return null;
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
    citySpecificWords: countWords(row.cityText),
    citedLocalFacts: facts.length,
    maxOverlap: row.maxOverlap ?? 0,
    dataFresh: contractors.length > 0 && contractors.every((c) => isFresh(c, now)),
    approved: !!row.liveAt,
  };
  let lastVerified: Date | null = null;
  for (const c of contractors) for (const d of [c.evidenceCheckedAt, c.licenseCheckedAt]) if (d && (!lastVerified || d > lastVerified)) lastVerified = d;
  const indexable = new Set((await indexableCityStatuses()).map((c) => c.slug));
  return {
    city: { ...main, cityText: row.cityText, liveAt: row.liveAt },
    contractors,
    facts,
    signals,
    eligibility: cityEligibility(signals),
    lastVerified,
    nearby: nearbyCandidates(main).filter((c) => indexable.has(c.slug)),
  };
}
