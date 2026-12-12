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
// Memory: built for a 512 MB cron. DuckDB runs in a short-lived child process, one city at a time and only
// against the 1-2 Overture files that overlap the city (see scripts/lib/overture-worker.mjs), and each city
// is written to Postgres as soon as it is found. A killed run keeps its finished cities, and the next run
// resumes from them (same Overture release, within 7 days; INGEST_FRESH=1 starts over). Any earlier run
// still "running" is marked failed on start.
// Idempotent: re-running updates the same rows. Env: DATABASE_URL (required), INGEST_CITIES
// (comma-separated slugs), INGEST_MAX_SITES (default 4000 per run; alias MAX_SITES), INGEST_BATCH_SIZE (250), INGEST_REFRESH_EVERY (1000), INGEST_MAX_MINUTES (0),
// INGEST_REFRESH_ONLY=1 (skip discovery and crawl; just refresh statuses), INGEST_CONCURRENCY (default 10), INGEST_RECHECK_DAYS (default 60),
// OVERTURE_RELEASE (default: latest), INGEST_SKIP_CRAWL=1, INGEST_FRESH=1,
// DUCKDB_MEMORY_LIMIT (default 160MB, child process only).
import fs from "node:fs";
import { execFile } from "node:child_process";
import v8 from "node:v8";
import vm from "node:vm";
import { requireDatabase, startRun, cityFilter, resumableProgress } from "../lib/db.mjs";
import { latestRelease, filesForCity, crawlPriority } from "../lib/overture.mjs";
import { dedupe, mergeGroup } from "../lib/normalize.mjs";
import { politeFetch, mapLimit, resetHttpCaches } from "../lib/http.mjs";
import { crawlInBatches, heapNearLimit } from "../lib/crawl-batches.mjs";
import { evaluatePage, pickLinks, extractLicenseNumbers } from "../lib/evidence.mjs";
import { refreshStatusesAndGates } from "../lib/status.mjs";
import { seedAppliances } from "../seed-appliances.mjs";

const JOB = "contractors";
// Per-run limits, sized so one run stays well under the 160 MB heap and ends cleanly (then the next monthly or
// manual run continues with the sites not yet checked). A run also stops early, still refreshing statuses, if
// the heap gets within 20% of its cap or INGEST_MAX_MINUTES (default 0 = no limit) has passed.
const MAX_SITES = Number(process.env.INGEST_MAX_SITES || process.env.MAX_SITES || 4000);
const BATCH_SIZE = Math.max(1, Number(process.env.INGEST_BATCH_SIZE || 250));
const REFRESH_EVERY = Number(process.env.INGEST_REFRESH_EVERY || 1000); // sites between incremental status refreshes (0 = only at the end)
const MAX_MINUTES = Number(process.env.INGEST_MAX_MINUTES || 0);
const RECHECK_DAYS = Number(process.env.INGEST_RECHECK_DAYS || 60);
const CONCURRENCY = Number(process.env.INGEST_CONCURRENCY || 10);

// Release garbage between cities: V8 would otherwise let dozens of MB of dead objects pile up before collecting.
let collect = () => {};
try {
  v8.setFlagsFromString("--expose-gc");
  const g = vm.runInNewContext("gc");
  if (typeof g === "function") collect = g;
} catch {
  // Without gc access Node still collects on its own, just later.
}
const rssMb = () => { const m = process.memoryUsage(); return Math.round(m.rss / 1048576) + (process.env.MEMDBG ? " (heap " + Math.round(m.heapUsed / 1048576) + "/" + Math.round(m.heapTotal / 1048576) + ", ext " + Math.round(m.external / 1048576) + ", ab " + Math.round(m.arrayBuffers / 1048576) + ")" : ""); };
const WORKER = new URL("../lib/overture-worker.mjs", import.meta.url).pathname;

/**
 * Run one DuckDB job in a child process and return its JSON reply. The child's memory (footers, S3
 * buffers, allocator slack) goes back to the OS when it exits, and its heap is capped small.
 */
export function overtureWorker(request, { timeoutMs = 300_000 } = {}) {
  return new Promise((resolve, reject) => {
    execFile(
      process.execPath,
      ["--max-old-space-size=64", WORKER, JSON.stringify(request)],
      { maxBuffer: 128 * 1024 * 1024, timeout: timeoutMs, env: { ...process.env, MALLOC_ARENA_MAX: "1" } },
      (err, stdout, stderr) => {
        if (err) return reject(new Error("overture worker failed (" + (err.killed ? "timeout" : err.signal || err.code) + "): " + String(stderr || err.message).trim().slice(-300)));
        try {
          resolve(JSON.parse(stdout));
        } catch {
          reject(new Error("overture worker returned unreadable output"));
        }
      },
    );
  });
}

async function withRetry(fn, tries = 2) {
  let last;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (e) {
      last = e;
    }
  }
  throw last;
}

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
  const pages = [];
  const licenseNumbers = new Set();
  // Keep only what we store: the page's text is read for license numbers, then dropped, so a site never
  // holds more than one page of text at a time.
  const addPage = (p) => {
    for (const n of extractLicenseNumbers(p.text, c.region)) licenseNumbers.add(n);
    const rest = { ...p };
    delete rest.text;
    pages.push(rest);
  };
  addPage(evaluatePage({ url: home.url, html }));
  for (const link of pickLinks(html, home.url, 3)) {
    try {
      const r = await politeFetch(link);
      if (r.blocked || !r.ok || !/html/i.test(r.contentType)) continue;
      addPage(evaluatePage({ url: r.url, html: r.text() }));
    } catch {
      // A broken inner page is not evidence either way.
    }
  }
  const evidence = pages
    .filter((p) => p.isEvidence)
    .map((p) => ({ url: p.url, title: p.title, phrases: p.phrases, count: p.count, dedicated: p.dedicated, isEvidence: true, checkedAt }));
  return { websiteStatus: evidence.length ? "ok" : "no_evidence", evidence, licenseNumbers: [...licenseNumbers] };
}

/** Upsert one city's contractors; returns the set of contractor ids seen for the city. */
async function saveCity(prisma, run, city, found, release) {
  const seen = new Set();
  const records = found.map((r) => ({ ...r, cityId: city.id, region: r.region || city.state }));
  const groups = dedupe(records);
  run.inc("contractors_after_dedupe", groups.length);
  const now = new Date();
  for (const g of groups) {
    const m = mergeGroup(g);
    const distanceKm = Math.min(...g.map((r) => r.distanceKm));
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
      seen.add(row.id);
      await prisma.contractorCity.upsert({
        where: { contractorId_cityId: { contractorId: row.id, cityId: city.id } },
        create: { contractorId: row.id, cityId: city.id, distanceKm },
        update: { distanceKm },
      });
    } catch (e) {
      run.error("upsert " + m.name, e);
    }
  }
  return seen;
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
    if (process.env.INGEST_REFRESH_ONLY === "1") {
      const summary = await refreshStatusesAndGates(prisma);
      await run.finish("ok", { refreshOnly: true, verified: summary.verified });
      return;
    }
    const allCities = await upsertCities(prisma);
    const only = cityFilter();
    const cities = only ? allCities.filter((c) => only.has(c.slug)) : allCities;
    run.inc("cities", cities.length);

    const release = await latestRelease();
    console.log("[ingest:" + JOB + "] Overture release " + release + ", " + cities.length + " cities");

    // Resume after a crash: cities a failed run already wrote are skipped (same release only).
    const earlier = await resumableProgress(prisma, JOB, run.id, release);
    const done = new Set(earlier?.doneCities || []);
    run.progress.key = release;
    run.progress.doneCities = [...done];
    if (done.size) {
      console.log("[ingest:" + JOB + "] resuming: " + done.size + " cities already done in the earlier run");
      run.inc("cities_resumed", done.size);
    }
    const todo = cities.filter((c) => !done.has(c.slug));

    // Which Overture file covers which area (one footer at a time, in a child process).
    let extents = [];
    if (todo.length) extents = (await withRetry(() => overtureWorker({ op: "extents", release }))).extents;
    if (todo.length && !extents.length) throw new Error("no Overture place files found for release " + release);

    // One city at a time: find, dedupe, write to Postgres, checkpoint. Memory stays flat and a crash keeps
    // every finished city. Contractors in two metros merge through findExisting (domain / phone / source id).
    const perCity = earlier?.perCity || {};
    for (const city of todo) {
      let found;
      try {
        found = (await withRetry(() => overtureWorker({ op: "places", release, city, files: filesForCity(extents, city) }))).places;
      } catch (e) {
        run.error("overture " + city.slug, e);
        continue;
      }
      perCity[city.slug] = { candidates: found.length };
      run.inc("places_candidates", found.length);
      const seen = await saveCity(prisma, run, city, found, release);
      // Links for this city that the release no longer returns are removed.
      const del = await prisma.contractorCity.deleteMany({ where: { cityId: city.id, contractorId: { notIn: [...seen] } } });
      if (del.count) run.inc("city_links_removed", del.count);
      done.add(city.slug);
      run.progress.doneCities = [...done];
      run.progress.perCity = perCity;
      await run.checkpoint();
      collect();
      console.log("[ingest:" + JOB + "] " + city.slug + ": " + found.length + " candidates (" + done.size + "/" + cities.length + "), rss " + rssMb() + " MB");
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
        // Only what the crawl needs (not the stored evidence JSON of every contractor).
        select: { id: true, name: true, categories: true, website: true, domain: true, region: true, evidenceCheckedAt: true },
      });
      // Never-checked sites first, then the likeliest outdoor-kitchen builders, then the oldest checks.
      due.sort((a, b) => Number(!!a.evidenceCheckedAt) - Number(!!b.evidenceCheckedAt) || crawlPriority(b) - crawlPriority(a) || (a.evidenceCheckedAt ?? 0) - (b.evidenceCheckedAt ?? 0));
      const dueTotal = due.length;
      due.splice(MAX_SITES);
      console.log("[ingest:" + JOB + "] crawling " + due.length + " contractor sites in batches of " + BATCH_SIZE + " (limit " + MAX_SITES + " per run)");
      const startedAt = Date.now();
      let sinceRefresh = 0;
      let lastChecked = 0;
      const crawl = await crawlInBatches(due, {
        batchSize: BATCH_SIZE,
        concurrency: CONCURRENCY,
        mapLimit,
        crawlOne: crawlSite,
        // Each site is written as soon as it is checked; nothing about it is kept afterwards.
        saveOne: async (c, r) => {
          if (r.error) run.error("site " + c.domain, r.error);
          run.inc("sites_" + r.websiteStatus);
          await prisma.contractor.update({
            where: { id: c.id },
            data: { websiteStatus: r.websiteStatus, evidenceJson: r.evidence, siteLicenseNumbers: r.licenseNumbers, evidenceCheckedAt: new Date() },
          });
        },
        resetCaches: resetHttpCaches,
        collect,
        shouldStop: () => (heapNearLimit() ? "heap near its cap" : MAX_MINUTES && Date.now() - startedAt > MAX_MINUTES * 60_000 ? "time limit" : false),
        onBatch: async ({ checked, total }) => {
          sinceRefresh += checked - lastChecked;
          lastChecked = checked;
          run.progress.sitesChecked = checked;
          await run.checkpoint();
          console.log("[ingest:" + JOB + "] crawled " + checked + "/" + total + ", rss " + rssMb() + " MB");
          // Incremental publishing: builders found so far go live without waiting for the crawl to end.
          if (REFRESH_EVERY > 0 && sinceRefresh >= REFRESH_EVERY && checked < total) {
            sinceRefresh = 0;
            await refreshStatusesAndGates(prisma);
            collect();
          }
        },
      });
      run.inc("sites_checked_this_run", crawl.checked);
      // Sites still waiting after this run. While it is above zero the next run (within 7 days) skips city
      // discovery and goes straight on with the crawl (see resumableProgress).
      run.progress.crawlRemaining = dueTotal - crawl.checked;
      console.log("[ingest:" + JOB + "] " + run.progress.crawlRemaining + " due sites left for the next run");
      if (crawl.stoppedEarly) {
        console.log("[ingest:" + JOB + "] crawl stopped early (" + crawl.stoppedEarly + ") after " + crawl.checked + " sites; the next run continues");
        run.progress.crawlStoppedEarly = crawl.stoppedEarly;
      }
    }

    console.log("[ingest:" + JOB + "] crawl done, rss " + rssMb() + " MB");
    const summary = await refreshStatusesAndGates(prisma);
    console.log("[ingest:" + JOB + "] statuses refreshed, rss " + rssMb() + " MB");
    await run.finish(run.errors.length ? "ok_with_errors" : "ok", { release, verified: summary.verified, perCity: run.progress.perCity || {} });
  } catch (e) {
    run.error("fatal", e);
    // Builders found before the failure still get published.
    try {
      await refreshStatusesAndGates(prisma);
    } catch (e2) {
      run.error("status refresh after failure", e2);
    }
    await run.finish("failed");
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

main();
