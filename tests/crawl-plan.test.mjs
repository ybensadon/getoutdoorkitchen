// Smart contractor crawl: scoring and tiers, tier skip, per-city stop, domain dedup, dead-end windows, and
// "discovery is skipped for recently discovered cities whatever happened to the last run". No network.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { scoreContractor, buildCrawlList, CityTargets, estimatePlan, minTierFromEnv, cityTargetFromEnv, tierAllowed, DEAD_END_STATUSES } from "../scripts/lib/crawl-plan.mjs";
import { crawlInBatches } from "../scripts/lib/crawl-batches.mjs";
import { mapLimit } from "../scripts/lib/http.mjs";
import { recentlyDiscoveredCityIds } from "../scripts/lib/db.mjs";

const tier = (name, categories) => scoreContractor({ name, categories }).tier;

test("high tier: outdoor kitchen, BBQ, patio, hardscape, deck, pergola, pool builder, landscape architect, masonry", () => {
  assert.equal(tier("Acme Outdoor Kitchens", ["landscaping"]), "high");
  assert.equal(tier("Smith Landscape Architects", ["landscape_architect"]), "high");
  assert.equal(tier("Rock Solid", ["masonry_contractor"]), "high");
  assert.equal(tier("Texas Patio Covers", ["patio_covers"]), "high");
  assert.equal(tier("Deck Pros", ["deck_and_railing_sales_service"]), "high");
  assert.equal(tier("Blue Water Custom Pools", ["swimming_pool"]), "high");
  assert.equal(tier("Aqua Pools", ["swimming_pool"]), "low", "a plain pool shop is not crawled by default");
  assert.equal(tier("Tully Pools", ["pool_cleaning"]), "medium", "pool_cleaning also tags pool builders");
  assert.equal(tier("Oak BBQ Island Builders", ["general_contractor"]), "high");
  assert.equal(tier("Paradise Outdoor Living", ["contractor"]), "high");
  assert.equal(tier("Stone Works", ["stone_and_masonry"]), "high");
});

test("medium tier: kitchen remodeling, general contractor, home builder, countertops, plain landscaping", () => {
  assert.equal(tier("Jones Kitchens", ["kitchen_remodeling"]), "medium");
  assert.equal(tier("Jones Construction", ["general_contractor"]), "medium");
  assert.equal(tier("Hill Homes", ["home_developer"]), "medium");
  assert.equal(tier("Granite Direct", ["countertop_installation"]), "medium");
  assert.equal(tier("Green Yards", ["landscaping"]), "medium");
});

test("skip tier: other trades are never crawled, even when a category says contractor", () => {
  assert.equal(tier("Ace Plumbing", ["plumber"]), "skip");
  assert.equal(tier("Bright Electric", ["electrician", "contractor"]), "skip");
  assert.equal(tier("Cool Air HVAC", ["hvac_contractor"]), "skip");
  assert.equal(tier("Top Roofing", ["roofing_contractor", "general_contractor"]), "skip");
  assert.equal(tier("Fresh Painting", ["painter"]), "skip");
  assert.equal(tier("Sparkle Cleaners", ["home_cleaning"]), "skip");
  assert.equal(tier("Bug Out Pest Control", ["pest_control_service"]), "skip");
  assert.equal(tier("Two Men Movers", ["mover"]), "skip");
  assert.equal(tier("Mr Handyman", ["handyman"]), "skip");
  assert.equal(tier("Floor Depot", ["flooring_contractor"]), "skip");
  assert.equal(tier("Clear Windows", ["window_installation"]), "skip");
  assert.equal(tier("Mow Town Lawn Mowing", ["landscaping"]), "skip");
  assert.equal(tier("Big Oak Tree Service", ["landscaping"]), "skip");
  assert.equal(tier("Realty One", ["real_estate_agent"]), "skip");
  assert.equal(tier("Patio Supply Store", ["home_improvement_store"]), "skip");
  assert.equal(tier("Lone Star Grill", ["restaurant"]), "skip");
});

test("a very strong name overrides a stray skip signal; a plain broad contractor with no hint is skip-or-low, not high", () => {
  assert.equal(tier("Outdoor Kitchen Plumbing & Gas", ["plumber"]), "high");
  assert.notEqual(tier("Generic Services", ["home_service"]), "high");
});

test("name keywords boost the score and the crawl order", () => {
  const plain = scoreContractor({ name: "Jones Landscaping", categories: ["landscaping"] }).score;
  const boosted = scoreContractor({ name: "Jones Outdoor Kitchen & Patio", categories: ["landscaping"] }).score;
  assert.ok(boosted > plain);
});

test("tiers: default crawls high and medium only; INGEST_MIN_TIER changes it", () => {
  assert.equal(minTierFromEnv({}), "medium");
  assert.equal(minTierFromEnv({ INGEST_MIN_TIER: "high" }), "high");
  assert.equal(minTierFromEnv({ INGEST_MIN_TIER: "all" }), "skip");
  assert.equal(minTierFromEnv({ INGEST_MIN_TIER: "nonsense" }), "medium");
  assert.ok(tierAllowed("high", "medium") && tierAllowed("medium", "medium"));
  assert.ok(!tierAllowed("low", "medium") && !tierAllowed("skip", "medium"));
  assert.ok(tierAllowed("skip", "skip"));
});

const row = (id, name, categories, website, cityIds = ["c1"], extra = {}) => ({ id, name, categories, website, domain: website ? new URL(website).hostname.replace(/^www\./, "") : null, cityIds, evidenceCheckedAt: null, ...extra });

test("buildCrawlList drops low/skip tiers and rows without a website, and sorts best score first", () => {
  const rows = [
    row("a", "Jones Construction", ["general_contractor"], "https://jones.example"),
    row("b", "Acme Outdoor Kitchens", ["landscaping"], "https://acme.example"),
    row("c", "Ace Plumbing", ["plumber"], "https://ace.example"),
    row("d", "No Site Patios", ["patio_covers"], null),
    row("e", "Generic Services", ["home_service"], "https://generic.example"),
  ];
  const { items, stats } = buildCrawlList(rows);
  assert.deepEqual(items.map((i) => i.id), ["b", "a"]);
  assert.equal(stats.noWebsite, 1);
  assert.equal(stats.tier.skip, 1);
  assert.equal(stats.belowMinTier, 2);
  const all = buildCrawlList(rows, { minTier: "skip" });
  assert.equal(all.items.length, 4);
});

test("shared domains (chains, franchises) are fetched once; the other rows get the result and their cities count", () => {
  const rows = [
    row("a", "Chain Landscaping Austin", ["landscaping"], "https://www.chain.example/austin", ["austin"]),
    row("b", "Chain Outdoor Living Dallas", ["landscaping"], "https://chain.example", ["dallas"]),
    row("c", "Other Co Landscaping", ["landscaping"], "https://other.example", ["austin"]),
  ];
  const { items, stats } = buildCrawlList(rows);
  assert.equal(items.length, 2);
  assert.equal(stats.duplicateDomains, 1);
  const chain = items.find((i) => i.id === "b" || i.id === "a");
  assert.equal(chain.id, "b", "the better-scoring row is the one fetched");
  assert.deepEqual(chain.alsoIds, ["a"]);
  assert.deepEqual([...chain.cityIds].sort(), ["austin", "dallas"]);
});

test("dead-end statuses and the due query keep unreachable / robots sites out for the longer window", () => {
  assert.deepEqual([...DEAD_END_STATUSES].sort(), ["not_html", "robots_disallowed", "unreachable"]);
  const job = fs.readFileSync(new URL("../scripts/ingest/contractors-job.mjs", import.meta.url), "utf8");
  assert.match(job, /websiteStatus: \{ in: DEAD_END_STATUSES \}, evidenceCheckedAt: \{ lt: deadCutoff \}/);
  assert.match(job, /INGEST_DEAD_RECHECK_DAYS \|\| 90/);
  assert.match(job, /website: \{ not: null \}/);
});

test("CITY_TARGET_BUILDERS defaults to 12 and is configurable", () => {
  assert.equal(cityTargetFromEnv({}), 12);
  assert.equal(cityTargetFromEnv({ CITY_TARGET_BUILDERS: "8" }), 8);
  assert.equal(cityTargetFromEnv({ CITY_TARGET_BUILDERS: "0" }), 12);
});

test("per-city stop: a site is skipped only when every city it serves is at target", () => {
  const t = new CityTargets(3, { a: 2, b: 3 });
  assert.ok(!t.allAtTarget(["a"]));
  assert.ok(t.allAtTarget(["b"]));
  assert.ok(!t.allAtTarget(["a", "b"]), "a city still under target keeps its sites in");
  t.record(["a"], false);
  assert.ok(!t.atTarget("a"), "a site without evidence does not count");
  t.record(["a"], true);
  assert.ok(t.atTarget("a"));
  assert.ok(t.allAtTarget(["a", "b"]));
  assert.ok(!t.allAtTarget([]), "a site with no city is never skipped by the city rule");
});

test("crawlInBatches: stops fetching a city once it has enough builders, caps checked sites, reports what is left", async () => {
  const items = Array.from({ length: 100 }, (_, i) => ({ id: "s" + i, cityIds: ["x"] }));
  const targets = new CityTargets(5);
  const fetched = [];
  const out = await crawlInBatches(items, {
    batchSize: 4,
    concurrency: 1,
    mapLimit,
    crawlOne: async (c) => (fetched.push(c.id), { ok: true }),
    saveOne: async (c, r) => targets.record(c.cityIds, r.ok),
    skipItem: (c) => targets.allAtTarget(c.cityIds),
  });
  assert.equal(out.checked, 8, "two batches of 4 reach the target (5); the rest are skipped");
  assert.equal(out.skipped, 92);
  assert.equal(out.remaining, 0);

  const capped = await crawlInBatches(items, { batchSize: 10, concurrency: 2, mapLimit, crawlOne: async () => ({}), saveOne: async () => {}, maxChecked: 25 });
  assert.equal(capped.checked, 25);
  assert.equal(capped.remaining, 75, "what a later run continues with");
});

test("estimatePlan skips cities already at target and counts a shared site once", () => {
  const items = [
    { id: "1", tier: "high", cityIds: ["a"] },
    { id: "2", tier: "high", cityIds: ["a", "b"] },
    { id: "3", tier: "medium", cityIds: ["b"] },
    { id: "4", tier: "medium", cityIds: ["c"] },
  ];
  const p = estimatePlan(items, { target: 2, startCounts: { c: 2 }, yieldByTier: { high: 1, medium: 1 } });
  assert.equal(p.toCheck, 3, "city c is already full");
  assert.deepEqual({ ...p.byTier }, { high: 2, medium: 1, low: 0, skip: 0 });
  assert.equal(p.byCity.a.toCheck, 2);
  assert.equal(p.byCity.c.toCheck, 0);
});

// ---- discovery skip ----
const fakeDb = (rows) => ({
  contractorCity: {
    findMany: async ({ where }) => {
      const since = where.contractor.fetchedAt.gte;
      const seen = new Set();
      return rows.filter((r) => where.cityId.in.includes(r.cityId) && r.fetchedAt >= since && !seen.has(r.cityId) && seen.add(r.cityId)).map((r) => ({ cityId: r.cityId }));
    },
  },
});
const day = 86_400_000;

test("discovery is skipped for cities discovered recently, whatever the last run's status was", async () => {
  const db = fakeDb([
    { cityId: "austin", fetchedAt: new Date(Date.now() - 1 * day) },
    { cityId: "austin", fetchedAt: new Date(Date.now() - 2 * day) },
    { cityId: "boston", fetchedAt: new Date(Date.now() - 29 * day) },
    { cityId: "denver", fetchedAt: new Date(Date.now() - 45 * day) }, // too old: rediscovered
  ]);
  const ids = ["austin", "boston", "denver", "miami"];
  delete process.env.INGEST_FRESH;
  const done = await recentlyDiscoveredCityIds(db, ids);
  assert.deepEqual([...done].sort(), ["austin", "boston"]);
  assert.deepEqual([...(await recentlyDiscoveredCityIds(db, ids, 60))].sort(), ["austin", "boston", "denver"]);
  process.env.INGEST_FRESH = "1";
  try {
    assert.equal((await recentlyDiscoveredCityIds(db, ids)).size, 0, "INGEST_FRESH=1 rediscovers everything");
  } finally {
    delete process.env.INGEST_FRESH;
  }
  assert.equal((await recentlyDiscoveredCityIds(db, [])).size, 0);
});

test("the job uses the data-based skip, redoes 0-candidate cities, and San Francisco is centered on the city", () => {
  const job = fs.readFileSync(new URL("../scripts/ingest/contractors-job.mjs", import.meta.url), "utf8");
  assert.match(job, /recentlyDiscoveredCityIds\(prisma/);
  assert.ok(job.includes("candidates ?? 1) > 0"));
  const { cities } = JSON.parse(fs.readFileSync(new URL("../src/content/cities.json", import.meta.url), "utf8"));
  const sf = cities.find((c) => c.slug === "san-francisco-ca");
  assert.ok(sf.lng > -122.6 && sf.lng < -122.3, "the Census centroid (-123.03) is out in the Pacific because the city limits include the Farallon Islands");
});
