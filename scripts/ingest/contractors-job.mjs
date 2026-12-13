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
// INGEST_PLAN_ONLY=1 (print, per tier and city, how many sites a crawl would check; read-only), INGEST_MIN_TIER (medium; high|medium|low|all),
// CITY_TARGET_BUILDERS (12), INGEST_DEAD_RECHECK_DAYS (90), INGEST_DISCOVERY_DAYS (30; cities discovered within it are not rediscovered),
// INGEST_REFRESH_ONLY=1 (skip discovery and crawl; just refresh statuses), INGEST_CONCURRENCY (default 10), INGEST_RECHECK_DAYS (default 60),
// OVERTURE_RELEASE (default: latest), INGEST_SKIP_CRAWL=1, INGEST_FRESH=1,
// DUCKDB_MEMORY_LIMIT (default 160MB, child process only),
// INGEST_QUEUE_ONLY (1 = only work the visitor city queue; auto = queue only, except a full run on the 1st of the month UTC;
// unset/0 = full run), INGEST_QUEUE_CITIES (5; queued cities per run). Queue mode exits at once when the queue is empty
// (no run row, no Overture or network calls); otherwise it adds each city (origin "requested"), discovers it on Overture,
// crawls only those cities' sites with the same limits, refreshes statuses, and logs an IngestRun "contractors-queue".
import fs from "node:fs";
import { execFile } from "node:child_process";
import v8 from "node:v8";
import vm from "node:vm";
import { requireDatabase, startRun, cityFilter, resumableProgress, recentlyDiscoveredCityIds } from "../lib/db.mjs";
import { buildCrawlList, CityTargets, estimatePlan, minTierFromEnv, cityTargetFromEnv, DEAD_END_STATUSES, scoreContractor, TIER_ORDER } from "../lib/crawl-plan.mjs";
import { latestRelease, filesForCity, crawlPriority } from "../lib/overture.mjs";
import { dedupe, mergeGroup } from "../lib/normalize.mjs";
import { politeFetch, mapLimit, resetHttpCaches } from "../lib/http.mjs";
import { crawlInBatches, heapNearLimit } from "../lib/crawl-batches.mjs";
import { evaluatePage, pickLinks, extractLicenseNumbers } from "../lib/evidence.mjs";
import { refreshStatusesAndGates } from "../lib/status.mjs";
import { seedAppliances } from "../seed-appliances.mjs";
import { queueModeFromEnv, queueLimitFromEnv, runCityQueue } from "../lib/city-queue.mjs";

const JOB = "contractors";
// Per-run limits, sized so one run stays well under the 160 MB heap and ends cleanly (then the next monthly or
// manual run continues with the sites not yet checked). A run also stops early, still refreshing statuses, if
// the heap gets within 20% of its cap or INGEST_MAX_MINUTES (default 0 = no limit) has passed.
const MAX_SITES = Number(process.env.INGEST_MAX_SITES || process.env.MAX_SITES || 4000);
const BATCH_SIZE = Math.max(1, Number(process.env.INGEST_BATCH_SIZE || 250));
const REFRESH_EVERY = Number(process.env.INGEST_REFRESH_EVERY || 1000); // sites between incremental status refreshes (0 = only at the end)
const MAX_MINUTES = Number(process.env.INGEST_MAX_MINUTES || 0);
const RECHECK_DAYS = Number(process.env.INGEST_RECHECK_DAYS || 60);
// A site that was unreachable, blocked by robots.txt or not HTML is not retried until this many days have passed.
const DEAD_RECHECK_DAYS = Number(process.env.INGEST_DEAD_RECHECK_DAYS || 90);
// Smart crawl (see scripts/lib/crawl-plan.mjs): tiers crawled, and builders a city needs before we stop checking it.
const MIN_TIER = minTierFromEnv();
const CITY_TARGET = cityTargetFromEnv();
const PLAN_ONLY = process.env.INGEST_PLAN_ONLY === "1";
const CONCURRENCY = Number(process.env.INGEST_CONCURRENCY || 10);
const QUEUE_ONLY = queueModeFromEnv();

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

/** Contractors whose website check is due: never checked, stale, or a dead end past its longer window. */
async function loadDue(prisma, cityIds) {
  const cutoff = new Date(Date.now() - RECHECK_DAYS * 86_400_000);
  const deadCutoff = new Date(Date.now() - DEAD_RECHECK_DAYS * 86_400_000);
  return prisma.contractor.findMany({
    where: {
      status: { not: "hidden" },
      website: { not: null },
      cities: { some: { cityId: { in: cityIds } } },
      OR: [
        { evidenceCheckedAt: null },
        { websiteStatus: { in: DEAD_END_STATUSES }, evidenceCheckedAt: { lt: deadCutoff } },
        { websiteStatus: { notIn: DEAD_END_STATUSES }, evidenceCheckedAt: { lt: cutoff } },
        { websiteStatus: null, evidenceCheckedAt: { lt: cutoff } },
      ],
    },
    // Only what the crawl needs (not the stored evidence JSON of every contractor).
    select: { id: true, name: true, categories: true, website: true, domain: true, region: true, evidenceCheckedAt: true, cities: { select: { cityId: true } } },
  });
}

/** Qualifying builders per city today: open, not hidden, own-site evidence checked inside the freshness window. */
async function currentCityCounts(prisma, cityIds) {
  const since = new Date(Date.now() - 90 * 86_400_000);
  const counts = {};
  for (const id of cityIds) {
    counts[id] = await prisma.contractorCity.count({
      where: { cityId: id, contractor: { websiteStatus: "ok", status: { not: "hidden" }, evidenceCheckedAt: { gte: since } } },
    });
  }
  return counts;
}

/** Share of already-checked sites per tier that showed evidence (feeds the estimate; falls back to defaults). */
async function yieldByTier(prisma) {
  const rows = await prisma.contractor.findMany({ where: { evidenceCheckedAt: { not: null } }, select: { name: true, categories: true, websiteStatus: true } });
  const t = {};
  for (const r of rows) {
    const k = scoreContractor(r).tier;
    (t[k] ||= { n: 0, ok: 0 }).n++;
    if (r.websiteStatus === "ok") t[k].ok++;
  }
  const out = { high: 0.25, medium: 0.1, low: 0.03, skip: 0.01 };
  for (const [k, v] of Object.entries(t)) if (v.n >= 30) out[k] = v.ok / v.n;
  return { yields: out, sample: t };
}

/** INGEST_PLAN_ONLY=1: print what a crawl would check, per tier and per city. Read-only; no run row, no network. */
async function planOnly(prisma) {
  const only = cityFilter();
  const all = await prisma.city.findMany({ orderBy: { slug: "asc" } });
  const cities = only ? all.filter((c) => only.has(c.slug)) : all;
  const due = await loadDue(prisma, cities.map((c) => c.id));
  const { items, stats } = buildCrawlList(due, { minTier: MIN_TIER });
  const start = await currentCityCounts(prisma, cities.map((c) => c.id));
  const { yields, sample } = await yieldByTier(prisma);
  const plan = estimatePlan(items, { target: CITY_TARGET, startCounts: start, yieldByTier: yields });
  const log = (s) => console.log("[plan] " + s);
  log("due contractors (never checked, stale, or dead end past " + DEAD_RECHECK_DAYS + " days): " + stats.input);
  log("no website: " + stats.noWebsite + "; by tier: " + TIER_ORDER.map((t) => t + " " + stats.tier[t]).join(", "));
  log("below min tier (" + MIN_TIER + "): " + stats.belowMinTier + "; shared-domain duplicates folded: " + stats.duplicateDomains + "; crawl list: " + items.length);
  log("yield (share of checked sites with evidence) by tier: " + Object.entries(yields).map(([k, v]) => k + " " + Math.round(v * 100) + "% (n=" + (sample[k]?.n || 0) + ")").join(", "));
  log("city target " + CITY_TARGET + " builders -> estimated sites to check: " + plan.toCheck + " (" + TIER_ORDER.slice(0, 3).map((t) => t + " " + plan.byTier[t]).join(", ") + ")");
  for (const c of cities) {
    const p = plan.byCity[c.id] || { eligible: 0, toCheck: 0, startCount: start[c.id] || 0, expectedEnd: start[c.id] || 0 };
    log(c.slug.padEnd(22) + " builders now " + String(p.startCount).padStart(3) + "  eligible " + String(p.eligible).padStart(4) + "  to check " + String(p.toCheck).padStart(4) + "  expected builders " + p.expectedEnd);
  }
  return plan;
}

/**
 * Smart crawl of the due sites around the given cities (scripts/lib/crawl-plan.mjs), in batches with the per-run
 * site limit, heap guard and time limit. Shared by the full run and the city-queue run.
 */
async function crawlCities(prisma, run, cityIds) {
  const due = await loadDue(prisma, cityIds);
  // Score and tier every due site, drop the tiers we skip, fold shared domains into one fetch, and sort:
  // never-checked first, then likeliest builders first (scripts/lib/crawl-plan.mjs).
  const { items, stats } = buildCrawlList(due, { minTier: MIN_TIER });
  const targets = new CityTargets(CITY_TARGET, await currentCityCounts(prisma, cityIds));
  const dueTotal = items.length;
  console.log("[ingest:" + JOB + "] " + stats.input + " due; no website " + stats.noWebsite + ", below " + MIN_TIER + " tier " + stats.belowMinTier + ", shared domains folded " + stats.duplicateDomains + " -> " + dueTotal + " to consider (city target " + CITY_TARGET + " builders)");
  console.log("[ingest:" + JOB + "] crawling in batches of " + BATCH_SIZE + " (limit " + MAX_SITES + " per run)");
  run.inc("sites_due", stats.input);
  run.inc("sites_below_min_tier", stats.belowMinTier);
  run.inc("sites_domain_duplicates", stats.duplicateDomains);
  const startedAt = Date.now();
  let sinceRefresh = 0;
  let lastChecked = 0;
  const crawl = await crawlInBatches(items, {
    batchSize: BATCH_SIZE,
    maxChecked: MAX_SITES,
    concurrency: CONCURRENCY,
    mapLimit,
    crawlOne: crawlSite,
    // A site is skipped once every city it serves already has CITY_TARGET qualifying builders.
    skipItem: (c) => targets.allAtTarget(c.cityIds),
    // Each site is written as soon as it is checked; nothing about it is kept afterwards. Rows that share the
    // domain get the same result, and every city the site serves counts it.
    saveOne: async (c, r) => {
      if (r.error) run.error("site " + c.domain, r.error);
      run.inc("sites_" + r.websiteStatus);
      const data = { websiteStatus: r.websiteStatus, evidenceJson: r.evidence, siteLicenseNumbers: r.licenseNumbers, evidenceCheckedAt: new Date() };
      await prisma.contractor.updateMany({ where: { id: { in: [c.id, ...c.alsoIds] } }, data });
      targets.record(c.cityIds, r.websiteStatus === "ok");
    },
    resetCaches: resetHttpCaches,
    collect,
    shouldStop: () => (heapNearLimit() ? "heap near its cap" : MAX_MINUTES && Date.now() - startedAt > MAX_MINUTES * 60_000 ? "time limit" : false),
    onBatch: async ({ checked, total, skipped }) => {
      sinceRefresh += checked - lastChecked;
      lastChecked = checked;
      run.progress.sitesChecked = checked;
      await run.checkpoint();
      console.log("[ingest:" + JOB + "] crawled " + checked + " (" + skipped + " skipped, cities at target), list " + total + ", rss " + rssMb() + " MB");
      // Incremental publishing: builders found so far go live without waiting for the crawl to end.
      if (REFRESH_EVERY > 0 && sinceRefresh >= REFRESH_EVERY) {
        sinceRefresh = 0;
        await refreshStatusesAndGates(prisma);
        collect();
      }
    },
  });
  run.inc("sites_skipped_city_at_target", crawl.skipped);
  run.inc("sites_checked_this_run", crawl.checked);
  // Sites still waiting after this run. While it is above zero the next run (within 7 days) skips city
  // discovery and goes straight on with the crawl (see resumableProgress).
  run.progress.crawlRemaining = crawl.remaining;
  console.log("[ingest:" + JOB + "] " + run.progress.crawlRemaining + " due sites left for the next run");
  if (crawl.stoppedEarly) {
    console.log("[ingest:" + JOB + "] crawl stopped early (" + crawl.stoppedEarly + ") after " + crawl.checked + " sites; the next run continues");
    run.progress.crawlStoppedEarly = crawl.stoppedEarly;
  }
}

/** Queue mode: discover each new city on Overture (one at a time, in the DuckDB child) and save its places. */
async function discoverCities(prisma, run, cities) {
  const ok = new Set();
  const release = await latestRelease();
  console.log("[ingest:" + JOB + "-queue] Overture release " + release + ", " + cities.length + " new cities");
  const extents = (await withRetry(() => overtureWorker({ op: "extents", release }))).extents;
  if (!extents.length) throw new Error("no Overture place files found for release " + release);
  for (const city of cities) {
    try {
      const found = (await withRetry(() => overtureWorker({ op: "places", release, city, files: filesForCity(extents, city) }))).places;
      run.inc("places_candidates", found.length);
      await saveCity(prisma, run, city, found, release);
      ok.add(city.slug);
      collect();
      console.log("[ingest:" + JOB + "-queue] " + city.slug + ": " + found.length + " candidates, rss " + rssMb() + " MB");
    } catch (e) {
      run.error("overture " + city.slug, e);
    }
  }
  return ok;
}

async function queueOnly(prisma) {
  try {
    await runCityQueue(
      prisma,
      {
        startRun,
        discover: (run, cities) => discoverCities(prisma, run, cities),
        crawl: (run, cityIds) => (process.env.INGEST_SKIP_CRAWL === "1" ? undefined : crawlCities(prisma, run, cityIds)),
        refresh: refreshStatusesAndGates,
      },
      { limit: queueLimitFromEnv() },
    );
  } catch (e) {
    console.error("[ingest:" + JOB + "-queue] failed: " + (e?.message || e));
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

async function main() {
  const prisma = requireDatabase(JOB);
  if (QUEUE_ONLY && !PLAN_ONLY) return queueOnly(prisma);
  if (PLAN_ONLY) {
    try {
      await planOnly(prisma);
    } catch (e) {
      console.error("[plan] failed: " + (e?.message || e));
      process.exitCode = 1;
    } finally {
      await prisma.$disconnect();
    }
    return;
  }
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
    // A city an earlier run "finished" with 0 candidates is looked at again (that is what a wrong city center looks like).
    const done = new Set((earlier?.doneCities || []).filter((s) => (earlier?.perCity?.[s]?.candidates ?? 1) > 0));
    run.progress.key = release;
    run.progress.doneCities = [...done];
    if (done.size) {
      console.log("[ingest:" + JOB + "] resuming: " + done.size + " cities already done in the earlier run");
      run.inc("cities_resumed", done.size);
    }
    // Discovery is skipped for any city whose contractors were fetched in the last 30 days (judged from the data, not
    // from how the last run ended), so crashed, canceled or failed runs never redo all cities. INGEST_FRESH=1 redoes them.
    const recent = await recentlyDiscoveredCityIds(prisma, cities.map((c) => c.id));
    const recentSlugs = cities.filter((c) => recent.has(c.id)).map((c) => c.slug);
    for (const s of recentSlugs) done.add(s);
    run.progress.doneCities = [...done];
    if (recentSlugs.length) {
      console.log("[ingest:" + JOB + "] " + recentSlugs.length + " cities already discovered in the last " + (process.env.INGEST_DISCOVERY_DAYS || 30) + " days; skipping their discovery");
      run.inc("cities_discovery_skipped", recentSlugs.length);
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
    if (process.env.INGEST_SKIP_CRAWL !== "1") await crawlCities(prisma, run, cities.map((c) => c.id));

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
