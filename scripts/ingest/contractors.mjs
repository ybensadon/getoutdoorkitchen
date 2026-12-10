// Cron: gok-ingest-contractors (monthly). Run it first: everything below publishes automatically.
// 0. Seeds the calculator appliances (idempotent; also runs in every deploy).
// 1. Upserts the main-city list (src/content/cities.json) into City.
// 2. Discovers outdoor-kitchen, landscape, hardscape and patio contractors around each city from the
//    latest Overture Maps Places release (open data; no Google, Yelp or Foursquare API; no ratings).
// 3. Normalizes and dedupes them (name + phone + domain) into Contractor / ContractorCity.
// 4. Reads each contractor's own website (robots.txt respected, polite rate limits) for evidence of
//    outdoor-kitchen work, storing URLs, phrases found and the check date, plus any license number
//    printed on the site.
// 5. Recomputes verification, ranks and the city gate, and logs an IngestRun. A builder is published when
//    its own site shows outdoor-kitchen work (a license match is only an extra); a city page renders at
//    3+ such builders and is indexable at 5+ with website checks under 90 days old (src/lib/indexing.ts).
//    No manual approval step. Admin hides (scripts/admin/*.mjs) are never overridden.
// Idempotent: re-running updates the same rows. Env: DATABASE_URL (required), INGEST_CITIES
// (comma-separated slugs), INGEST_MAX_SITES (default 8000), INGEST_CONCURRENCY (default 12), INGEST_RECHECK_DAYS (default 60),
// OVERTURE_RELEASE (default: latest), INGEST_SKIP_CRAWL=1.
import fs from "node:fs";
import { requireDatabase, startRun, cityFilter } from "../lib/db.mjs";
import { latestRelease, openDuck, placesNear, crawlPriority } from "../lib/overture.mjs";
import { dedupe, mergeGroup } from "../lib/normalize.mjs";
import { politeFetch, mapLimit } from "../lib/http.mjs";
import { evaluatePage, pickLinks, extractLicenseNumbers } from "../lib/evidence.mjs";
import { refreshStatusesAndGates } from "../lib/status.mjs";
import { seedAppliances } from "../seed-appliances.mjs";

const JOB = "contractors";
const MAX_SITES = Number(process.env.INGEST_MAX_SITES || 8000);
const RECHECK_DAYS = Number(process.env.INGEST_RECHECK_DAYS || 60);
const CONCURRENCY = Number(process.env.INGEST_CONCURRENCY || 12);

const CITY_FILE = new URL("../../src/content/cities.json", import.meta.url);

export async function upsertCities(prisma) {
  const { cities } = JSON.parse(fs.readFileSync(CITY_FILE, "utf8"));
  for (const c of cities) {
    await prisma.city.upsert({
      where: { slug: c.slug },
      create: { slug: c.slug, name: c.name, state: c.state, lat: c.lat, lng: c.lng, censusGeoid: c.censusGeoid },
      // Admin fields (cityText, localFactsJson, hiddenAt, radiusKm) are never overwritten.
      update: { name: c.name, state: c.state, lat: c.lat, lng: c.lng, censusGeoid: c.censusGeoid },
    });
  }
  return prisma.city.findMany({ orderBy: { slug: "asc" } });
}

async function findExisting(prisma, m) {
  if (m.domain) {
    const byDomain = await prisma.contractor.findFirst({ where: { domain: m.domain } });
    if (byDomain) return byDomain;
  }
  if (m.phone) {
    const byPhone = await prisma.contractor.findFirst({ where: { phone: m.phone } });
    if (byPhone) return byPhone;
  }
  return prisma.contractor.findFirst({ where: { OR: [{ source: "overture", sourceId: { in: m.sourceIds } }, { sourceIds: { hasSome: m.sourceIds } }] } });
}

async function crawlSite(c) {
  const checkedAt = new Date().toISOString();
  // Try HTTPS first (most sites have it even when the open-data record says http://), then the URL as listed.
  const tries = [...new Set([c.website.replace(/^http:\/\//i, "https://"), c.website])];
  let home;
  let lastError;
  for (const url of tries) {
    try {
      home = await politeFetch(url);
      if (home.blocked === "robots" || home.ok) break;
      lastError = new Error(home.blocked ? "robots.txt unreachable" : "HTTP " + home.status);
      home = undefined;
    } catch (e) {
      lastError = e;
      home = undefined;
    }
  }
  if (!home) return { websiteStatus: "unreachable", evidence: [], licenseNumbers: [], error: lastError };
  if (home.blocked) return { websiteStatus: "robots_disallowed", evidence: [], licenseNumbers: [] };
  if (!/html/i.test(home.contentType)) return { websiteStatus: "not_html", evidence: [], licenseNumbers: [] };
  const html = home.text();
  const pages = [evaluatePage({ url: home.url, html })];
  for (const link of pickLinks(html, home.url, 3)) {
    try {
      const r = await politeFetch(link);
      if (r.blocked || !r.ok || !/html/i.test(r.contentType)) continue;
      pages.push(evaluatePage({ url: r.url, html: r.text() }));
    } catch {
      // A broken inner page is not evidence either way.
    }
  }
  const licenseNumbers = [...new Set(pages.flatMap((p) => extractLicenseNumbers(p.text, c.region)))];
  const evidence = pages
    .filter((p) => p.isEvidence)
    .map((p) => ({ url: p.url, title: p.title, phrases: p.phrases, count: p.count, dedicated: p.dedicated, isEvidence: true, checkedAt }));
  return { websiteStatus: evidence.length ? "ok" : "no_evidence", evidence, licenseNumbers };
}

async function main() {
  const prisma = requireDatabase(JOB);
  const run = await startRun(prisma, JOB);
  try {
    try {
      await seedAppliances(prisma);
    } catch (e) {
      run.error("seed appliances", e);
    }
    const allCities = await upsertCities(prisma);
    const only = cityFilter();
    const cities = only ? allCities.filter((c) => only.has(c.slug)) : allCities;
    run.inc("cities", cities.length);

    const release = await latestRelease();
    console.log("[ingest:" + JOB + "] Overture release " + release + ", " + cities.length + " cities");
    const duck = await openDuck();

    // Discover per city, then dedupe across all cities at once (metros overlap).
    const records = [];
    const perCity = {};
    for (const city of cities) {
      try {
        const found = await placesNear(duck, release, city);
        perCity[city.slug] = { candidates: found.length };
        for (const r of found) records.push({ ...r, cityId: city.id, region: r.region || city.state });
        run.inc("places_candidates", found.length);
      } catch (e) {
        run.error("overture " + city.slug, e);
      }
    }
    duck.close();

    const groups = dedupe(records);
    run.inc("contractors_after_dedupe", groups.length);
    const now = new Date();
    const seenByCity = new Map(cities.map((c) => [c.id, new Set()]));

    for (const g of groups) {
      const m = mergeGroup(g);
      const cityDistances = new Map();
      for (const r of g) cityDistances.set(r.cityId, Math.min(cityDistances.get(r.cityId) ?? Infinity, r.distanceKm));
      const data = {
        name: m.name,
        categories: m.categories,
        address: m.address,
        locality: m.locality,
        region: m.region,
        postcode: m.postcode,
        lat: m.lat,
        lng: m.lng,
        phone: m.phone,
        website: m.website,
        domain: m.domain,
        operatingStatus: m.operatingStatus || "open",
        sourceIds: m.sourceIds,
        sourceRelease: release,
        sourceLicense: [...new Set(g.flatMap((r) => r.licenses || []))].join(", ") || null,
        fetchedAt: now,
      };
      try {
        const existing = await findExisting(prisma, m);
        const row = existing
          ? await prisma.contractor.update({ where: { id: existing.id }, data: { ...data, sourceIds: [...new Set([...(existing.sourceIds || []), ...m.sourceIds])] } })
          : await prisma.contractor.create({ data: { ...data, source: "overture", sourceId: m.id } });
        run.inc(existing ? "contractors_updated" : "contractors_created");
        for (const [cityId, distanceKm] of cityDistances) {
          seenByCity.get(cityId)?.add(row.id);
          await prisma.contractorCity.upsert({
            where: { contractorId_cityId: { contractorId: row.id, cityId } },
            create: { contractorId: row.id, cityId, distanceKm },
            update: { distanceKm },
          });
        }
      } catch (e) {
        run.error("upsert " + m.name, e);
      }
    }
    // Links for processed cities that this release no longer returns are removed.
    for (const [cityId, seen] of seenByCity) {
      const del = await prisma.contractorCity.deleteMany({ where: { cityId, contractorId: { notIn: [...seen] } } });
      if (del.count) run.inc("city_links_removed", del.count);
    }

    // Website evidence.
    if (process.env.INGEST_SKIP_CRAWL !== "1") {
      const cutoff = new Date(Date.now() - RECHECK_DAYS * 86_400_000);
      const due = await prisma.contractor.findMany({
        where: {
          status: { not: "hidden" },
          website: { not: null },
          cities: { some: { cityId: { in: cities.map((c) => c.id) } } },
          OR: [{ evidenceCheckedAt: null }, { evidenceCheckedAt: { lt: cutoff } }],
        },
      });
      // Never-checked sites first, then the likeliest outdoor-kitchen builders, then the oldest checks.
      due.sort((a, b) => Number(!!a.evidenceCheckedAt) - Number(!!b.evidenceCheckedAt) || crawlPriority(b) - crawlPriority(a) || (a.evidenceCheckedAt ?? 0) - (b.evidenceCheckedAt ?? 0));
      due.splice(MAX_SITES);
      console.log("[ingest:" + JOB + "] crawling " + due.length + " contractor sites");
      await mapLimit(due, CONCURRENCY, async (c) => {
        const r = await crawlSite(c);
        if (r.error) run.error("site " + c.domain, r.error);
        run.inc("sites_" + r.websiteStatus);
        await prisma.contractor.update({
          where: { id: c.id },
          data: { websiteStatus: r.websiteStatus, evidenceJson: r.evidence, siteLicenseNumbers: r.licenseNumbers, evidenceCheckedAt: new Date() },
        });
      });
    }

    const summary = await refreshStatusesAndGates(prisma);
    await run.finish(run.errors.length ? "ok_with_errors" : "ok", { release, verified: summary.verified, perCity });
  } catch (e) {
    run.error("fatal", e);
    await run.finish("failed");
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
