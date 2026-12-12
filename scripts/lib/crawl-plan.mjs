// Smarter website crawl: which contractor sites are worth fetching, in what order, and when a city has enough.
// Pure functions (no network, no database), unit-tested in tests/crawl-plan.test.mjs.
//  - Score: Overture categories + name keywords -> tier high / medium / low / skip.
//  - Default crawl: high + medium only (INGEST_MIN_TIER=high|medium|low|all to change).
//  - Per-city stop: a city stops being crawled once it has CITY_TARGET_BUILDERS qualifying builders.
//  - One fetch per domain (chains/franchises share a site); dead ends are not retried inside their window.
// No Google, Yelp or Foursquare data is used; categories and names come from the Overture records we already stored.

export const TIER_ORDER = ["high", "medium", "low", "skip"];

// Category points. Overture categories are lowercase_with_underscores. swimming_pool gets none on its own: only 3 of 752
// checked sites with that category (and no other signal) showed outdoor-kitchen work.
const HIGH_CAT = /outdoor_kitchen|outdoor_living|outdoor|bbq|barbecue|grill|patio|hardscap|deck|pergola|gazebo|fire_?pit|landscape_architect|landscape_design|landscape_contractor|masonry|stone|paving|brick|pool_builder|pool_contractor|swimming_pool_contractor|spa_builder/;
const MEDIUM_CAT = /^(kitchen_remodeling|general_contractor|building_contractor|contractor|home_developer|home_builder|altering_and_remodeling_contractor|countertop_installation|countertop|stone_fabricat\w*|landscaping|carpenter|construction_management|building_or_construction_service|fireplace_service|pool_and_hot_tub_service|custom_home_builder|remodeling)/;
const LOW_CAT = /^(pool_cleaning|irrigation_service|fence_and_gate_sales_service|welder|home_service|concrete|cement)/;
// A primary category that is not a builder at all.
// pool_cleaning is exempt: in Overture it also tags many pool builders (about 7% of the ones we checked showed outdoor-kitchen work).
const SKIP_CAT = /plumb|electric|hvac|heating|air_condition|cooling|roof|paint|(?<!pool_)clean|janitor|maid|pest|exterminat|mov(er|ing)|handyman|floor|carpet|window|appliance|lawn_(mow|care|service)|tree_|arborist|snow|real_estate|realty|property_management|store|shop|supplier|supply|dealer|wholesale|rental|hardware|restaurant|bar$|cafe|hotel|junk|septic|locksmith|garage_door|gutter|siding|insulation|towing|auto_|car_|storage/;
// Name words that mark a different trade; ignored when the name also says outdoor kitchen / BBQ island / etc.
const SKIP_NAME = /plumb|electric|hvac|heating|cooling|air\s*condition|roofing|roofer|\broof\b|paint(ing|er)|clean(ing|ers?)\b|maid|janitor|pest|termite|exterminat|\bmov(er|ers|ing)\b|handyman|flooring|carpet|windows?\b|appliance|lawn\s*(mow|care|service)|mowing|tree\s*(service|removal|care)|arborist|snow|real\s*estate|realty|\bsupply\b|supplies|hardware|\brentals?\b|junk|septic|locksmith|garage\s*door|gutter|siding|insulation|towing|auto\s*(body|repair)|restaurant|bbq\s*(joint|restaurant|catering)|steakhouse|smokehouse|pit\s*bbq/i;
const VERY_STRONG_NAME = /outdoor\s*kitchen|bbq\s*island|barbe?c?ue\s*island|outdoor\s*living|hardscap/i;
const STRONG_NAME = /outdoor\s*kitchen|bbq\s*island|outdoor\s*living|outdoor\s*spaces?|hardscap|backyard|patio|pergola|gazebo|paver|fire\s*pit|\bbbq\b|barbe?c?ue|\bgrills?\b|pool\s*(builders?|design|construction)|custom\s*pools?|landscape\s*(design|architect)/i;
const SOFT_NAME = /landscap|stone|mason|\bpools?\b|\bdeck|design[\s-]*build|remodel|custom\s*(home|build)|builders?|construction|outdoor|concrete|brick|fence/i;

const POINTS = { high: 6, medium: 3, low: 1 };

/** Score one contractor: { score, tier, reasons }. Higher score = crawled earlier. */
export function scoreContractor({ name = "", categories = [] } = {}) {
  const cats = (categories || []).map((c) => String(c).toLowerCase());
  const primary = cats[0] || "";
  let catPts = 0;
  let catWhy = "";
  for (const c of cats) {
    const p = HIGH_CAT.test(c) ? "high" : MEDIUM_CAT.test(c) ? "medium" : LOW_CAT.test(c) ? "low" : null;
    if (p && POINTS[p] > catPts) {
      catPts = POINTS[p];
      catWhy = p + " category " + c;
    }
  }
  const veryStrong = VERY_STRONG_NAME.test(name);
  const nameBoost = veryStrong ? 8 : STRONG_NAME.test(name) ? 6 : SOFT_NAME.test(name) ? 2 : 0;
  const reasons = [];
  if (catWhy) reasons.push(catWhy);
  if (nameBoost) reasons.push((nameBoost >= 6 ? "strong" : "soft") + " name keyword");
  if (!veryStrong && SKIP_CAT.test(primary) && !HIGH_CAT.test(primary)) return { score: 0, tier: "skip", reasons: ["primary category " + primary + " is a different trade"] };
  if (nameBoost < 6 && SKIP_NAME.test(name)) return { score: 0, tier: "skip", reasons: ["name points at a different trade"] };
  const score = catPts + nameBoost;
  const tier = score >= 6 ? "high" : score >= 3 ? "medium" : score >= 1 ? "low" : "skip";
  return { score, tier, reasons };
}

/** Lowest tier that is still crawled. Env INGEST_MIN_TIER: high | medium (default) | low | all. */
export function minTierFromEnv(env = process.env) {
  const v = String(env.INGEST_MIN_TIER || "medium").toLowerCase();
  if (v === "all") return "skip";
  return TIER_ORDER.includes(v) ? v : "medium";
}

/** True when a tier is at or above the lowest tier we crawl. */
export function tierAllowed(tier, minTier = "medium") {
  return TIER_ORDER.indexOf(tier) <= TIER_ORDER.indexOf(minTier);
}

/** Qualifying builders per city before a city is left alone. Env CITY_TARGET_BUILDERS, default 12. */
export function cityTargetFromEnv(env = process.env) {
  const n = Number(env.CITY_TARGET_BUILDERS);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 12;
}

/** Statuses that mean the site could not be read; they are not retried inside the dead-end window. */
export const DEAD_END_STATUSES = ["unreachable", "robots_disallowed", "not_html"];

/** Registrable-ish key for "same website": host without www, lowercased. */
export function siteKey(c) {
  if (c.domain) return String(c.domain).toLowerCase().replace(/^www\d?\./, "");
  try {
    return new URL(c.website).hostname.toLowerCase().replace(/^www\d?\./, "");
  } catch {
    return null;
  }
}

/**
 * Turn the due contractors into the crawl list: drop rows without a website, score them, drop tiers below minTier,
 * collapse rows that share a domain into one fetch (the best-scoring row is fetched; the others get the same
 * result via alsoIds and share their cities), and sort by score (never-checked first, then oldest check).
 * Each item: { ...row, score, tier, alsoIds, cityIds }.
 */
export function buildCrawlList(rows, { minTier = "medium" } = {}) {
  const stats = { input: rows.length, noWebsite: 0, tier: { high: 0, medium: 0, low: 0, skip: 0 }, belowMinTier: 0, duplicateDomains: 0 };
  const byKey = new Map();
  const out = [];
  for (const r of rows) {
    if (!r.website || !String(r.website).trim()) {
      stats.noWebsite++;
      continue;
    }
    const s = scoreContractor(r);
    stats.tier[s.tier]++;
    if (!tierAllowed(s.tier, minTier)) {
      stats.belowMinTier++;
      continue;
    }
    const item = { ...r, score: s.score, tier: s.tier, alsoIds: [], cityIds: [...new Set(r.cityIds || (r.cities || []).map((x) => x.cityId))] };
    const key = siteKey(r);
    const seen = key ? byKey.get(key) : null;
    if (seen) {
      stats.duplicateDomains++;
      const keep = item.score > seen.score ? item : seen;
      const other = keep === item ? seen : item;
      keep.alsoIds = [...new Set([...keep.alsoIds, other.id, ...other.alsoIds])];
      keep.cityIds = [...new Set([...keep.cityIds, ...other.cityIds])];
      if (keep === item) {
        out[out.indexOf(seen)] = item;
        byKey.set(key, item);
      }
      continue;
    }
    if (key) byKey.set(key, item);
    out.push(item);
  }
  const t = (x) => (x.evidenceCheckedAt ? new Date(x.evidenceCheckedAt).getTime() : 0);
  out.sort((a, b) => Number(!!a.evidenceCheckedAt) - Number(!!b.evidenceCheckedAt) || b.score - a.score || t(a) - t(b));
  return { items: out, stats };
}

/** Running count of qualifying builders per city; a site is skipped once every city it serves is at target. */
export class CityTargets {
  constructor(target = 12, initial = {}) {
    this.target = target;
    this.counts = new Map(Object.entries(initial));
  }
  count(cityId) {
    return this.counts.get(cityId) || 0;
  }
  atTarget(cityId) {
    return this.count(cityId) >= this.target;
  }
  /** True when the site belongs to at least one city and all of them already have enough builders. */
  allAtTarget(cityIds) {
    return cityIds.length > 0 && cityIds.every((id) => this.atTarget(id));
  }
  /** Record a checked site; counts only when the site shows outdoor-kitchen evidence. */
  record(cityIds, qualifies, by = 1) {
    if (!qualifies) return;
    for (const id of cityIds) this.counts.set(id, this.count(id) + by);
  }
}

/**
 * Expected-value plan: walks the list in crawl order, skipping sites whose cities are all at target, and adds the
 * expected yield (share of checked sites in that tier that showed evidence) to each city. Returns
 * { toCheck, byTier, byCity: { [cityId]: { eligible, toCheck, startCount, expectedEnd } } }.
 */
export function estimatePlan(items, { target = 12, startCounts = {}, yieldByTier = { high: 0.25, medium: 0.1 }, maxChecked = Infinity } = {}) {
  const t = new CityTargets(target, startCounts);
  const byTier = { high: 0, medium: 0, low: 0, skip: 0 };
  const byCity = {};
  const city = (id) => (byCity[id] ||= { eligible: 0, toCheck: 0, startCount: startCounts[id] || 0, expectedEnd: 0 });
  for (const it of items) for (const id of it.cityIds) city(id).eligible++;
  let toCheck = 0;
  for (const it of items) {
    if (toCheck >= maxChecked) break;
    if (t.allAtTarget(it.cityIds)) continue;
    toCheck++;
    byTier[it.tier]++;
    for (const id of it.cityIds) city(id).toCheck++;
    t.record(it.cityIds, true, yieldByTier[it.tier] ?? 0.05);
  }
  for (const id of Object.keys(byCity)) byCity[id].expectedEnd = Math.round(t.count(id) * 10) / 10;
  return { toCheck, byTier, byCity };
}
