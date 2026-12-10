// Discovery from Overture Maps Places (open data: CDLA-Permissive-2.0, with Apache-2.0 and CC0
// sub-sources; https://docs.overturemaps.org/guides/places/). We read the public GeoParquet release
// on S3 with DuckDB, filtered to a bounding box per city, so no API key is needed.
// No ratings or reviews exist in this dataset, and none are stored.
import { normalizePhone, normalizeWebsite, domainOf, haversineKm } from "./normalize.mjs";

const BUCKET_HTTP = "https://overturemaps-us-west-2.s3.us-west-2.amazonaws.com";
const BUCKET_S3 = "s3://overturemaps-us-west-2";

/** Latest Overture release id (e.g. "2026-11-18.0"), from the public bucket listing. */
export async function latestRelease() {
  if (process.env.OVERTURE_RELEASE) return process.env.OVERTURE_RELEASE;
  const res = await fetch(BUCKET_HTTP + "/?list-type=2&prefix=release/&delimiter=/", { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error("Overture release listing failed: HTTP " + res.status);
  const xml = await res.text();
  const releases = [...xml.matchAll(/<Prefix>release\/([^<\/]+)\/<\/Prefix>/g)].map((m) => m[1]).filter((r) => /^\d{4}-\d{2}-\d{2}\.\d+$/.test(r));
  if (!releases.length) throw new Error("No Overture releases found in the bucket listing");
  return releases.sort().at(-1);
}

/** Primary categories that are outdoor-kitchen trades on their own. */
export const CORE_CATEGORIES = new Set([
  "landscaping", "landscape_architect", "masonry_concrete", "masonry_contractor", "stone_and_masonry",
  "patio_covers", "paving_contractor", "deck_and_railing_sales_service", "fireplace_service", "kitchen_remodeling",
  "outdoor_kitchen", "hardscaping",
]);
/** Broad categories: only kept when the business name points at outdoor living work. */
export const BROAD_CATEGORIES = new Set([
  "contractor", "building_contractor", "general_contractor", "building_or_construction_service",
  "altering_and_remodeling_contractor", "home_developer", "pool_and_hot_tub_service", "swimming_pool",
  "pool_cleaning", "home_service", "carpenter", "countertop_installation", "construction_management",
  "welder", "irrigation_service", "fence_and_gate_sales_service",
]);
export const NAME_HINT = /outdoor\s*kitchen|outdoor\s*living|outdoor\s*spaces?|hardscap|bbq|barbe?c?ue|grill|patio|paver|landscap|stone|mason|backyard|pergola|fire\s*pit|pool/i;
const STRONG_NAME = /outdoor\s*kitchen|outdoor\s*living|hardscap|bbq\s*island|backyard/i;

const SQL_CATEGORIES = "[" + [...CORE_CATEGORIES, ...BROAD_CATEGORIES].map((c) => "'" + c + "'").join(", ") + "]";

/** Should an Overture place become a contractor candidate? */
export function isCandidate({ name, categories, website, operatingStatus, confidence }) {
  if (!name || !website) return false; // evidence needs the contractor's own site
  if (operatingStatus && operatingStatus !== "open") return false;
  if (confidence != null && confidence < 0.4) return false;
  if (STRONG_NAME.test(name)) return categories.every((c) => !/restaurant|store|bar$|cafe|hotel|spa$/.test(c));
  if (categories.some((c) => CORE_CATEGORIES.has(c))) return true;
  if (categories.some((c) => BROAD_CATEGORIES.has(c)) && NAME_HINT.test(name)) return true;
  return false;
}

/** Crawl order: names that point at outdoor kitchens first, then specialist trades. */
export function crawlPriority({ name, categories = [] }) {
  if (STRONG_NAME.test(name || "")) return 3;
  if (NAME_HINT.test(name || "")) return 2;
  if (categories.some((c) => CORE_CATEGORIES.has(c) && c !== "landscaping")) return 1;
  return 0;
}

/** Bounding box around a point (km radius). */
export function bboxAround(lat, lng, radiusKm) {
  const dLat = radiusKm / 111.32;
  const dLng = radiusKm / (111.32 * Math.cos((lat * Math.PI) / 180));
  return { xmin: lng - dLng, xmax: lng + dLng, ymin: lat - dLat, ymax: lat + dLat };
}

/**
 * In-memory DuckDB sized for a 512 MB Render cron: the buffer pool is capped well under the plan, one
 * thread (less per-thread buffering and fewer parallel S3 range reads), and anything bigger spills to
 * /tmp. Override with DUCKDB_MEMORY_LIMIT / DUCKDB_THREADS / DUCKDB_TEMP_DIR.
 */
export async function openDuck() {
  // Loaded on demand: the native DuckDB library is ~80 MB, and the parent job only needs the pure helpers.
  const { DuckDBInstance } = await import("@duckdb/node-api");
  const inst = await DuckDBInstance.create(":memory:", {
    memory_limit: process.env.DUCKDB_MEMORY_LIMIT || "160MB",
    threads: process.env.DUCKDB_THREADS || "1",
    temp_directory: process.env.DUCKDB_TEMP_DIR || "/tmp/gok-duckdb",
    preserve_insertion_order: "false",
  });
  const con = await inst.connect();
  const run = async (sql) => (await con.runAndReadAll(sql)).getRowObjectsJson();
  try {
    await run("LOAD httpfs");
  } catch {
    await run("INSTALL httpfs");
    await run("LOAD httpfs");
  }
  await run("SET s3_region='us-west-2'");
  // Footers and column chunks are read once per city; caching them would only hold memory.
  await run("SET enable_external_file_cache=false");
  await run("SET enable_object_cache=false").catch(() => {});
  return {
    run,
    close: () => {
      con.closeSync?.();
      inst.closeSync?.();
    },
  };
}

const PLACES_GLOB = (release) => BUCKET_S3 + "/release/" + release + "/theme=places/type=place/*";

/**
 * The places theme is split into ~16 spatially partitioned parquet files, each with a huge footer
 * (thousands of row groups, ~50-100 MB of metadata once parsed). Reading "*" parses all 16 footers and
 * takes more than 700 MB, so we first learn which file covers which area and then only ever touch the
 * file(s) that overlap a city. Runs in its own short-lived DuckDB instance, one footer at a time.
 * Returns [{ file, xmin, xmax, ymin, ymax }]; a file whose stats are missing gets null bounds (always tried).
 */
export async function fileExtents(release) {
  const duck = await openDuck();
  try {
    const files = (await duck.run("SELECT file FROM glob('" + PLACES_GLOB(release) + "') ORDER BY file")).map((r) => r.file);
    const out = [];
    for (const file of files) {
      const rows = await duck.run(
        "SELECT min(CASE WHEN path_in_schema = 'bbox, xmin' THEN stats_min_value::DOUBLE END) AS xmin, " +
          "max(CASE WHEN path_in_schema = 'bbox, xmax' THEN stats_max_value::DOUBLE END) AS xmax, " +
          "min(CASE WHEN path_in_schema = 'bbox, ymin' THEN stats_min_value::DOUBLE END) AS ymin, " +
          "max(CASE WHEN path_in_schema = 'bbox, ymax' THEN stats_max_value::DOUBLE END) AS ymax " +
          "FROM parquet_metadata('" + file + "')",
      );
      const e = rows[0] || {};
      const ok = [e.xmin, e.xmax, e.ymin, e.ymax].every((v) => v != null && Number.isFinite(Number(v)));
      out.push(ok ? { file, xmin: Number(e.xmin), xmax: Number(e.xmax), ymin: Number(e.ymin), ymax: Number(e.ymax) } : { file, xmin: null, xmax: null, ymin: null, ymax: null });
    }
    return out;
  } finally {
    duck.close();
  }
}

/** The files whose extent overlaps a city's search box (all files if extents are unknown). */
export function filesForCity(extents, city) {
  const b = bboxAround(city.lat, city.lng, city.radiusKm || 40);
  const pad = 0.01; // stats are float32
  const hit = extents.filter((e) => e.xmin == null || (e.xmin <= b.xmax + pad && e.xmax >= b.xmin - pad && e.ymin <= b.ymax + pad && e.ymax >= b.ymin - pad));
  return hit.map((e) => e.file);
}

const num = (v) => (v == null ? null : Number(v));
const sqlNum = (n) => Number(n).toFixed(6);

/**
 * Candidate places around a city. Returns normalized records:
 * { id, name, categories, website, domain, phone, address, locality, region, postcode, lat, lng,
 *   confidence, operatingStatus, licenses, distanceKm }
 */
export async function placesNear(duck, release, city, files = null) {
  // An empty file list means no Overture file covers the city; never fall back to reading every file.
  if (files && !files.length) return [];
  const radius = city.radiusKm || 40;
  const b = bboxAround(city.lat, city.lng, radius);
  const rows = await duck.run(
    "SELECT id, names.primary AS name, taxonomy.primary AS cat, taxonomy.alternates AS alts, basic_category AS basic, " +
      "websites, phones, addresses, operating_status, confidence, " +
      "list_distinct(list_transform(sources, lambda s: s.license)) AS licenses, " +
      "(bbox.xmin + bbox.xmax) / 2 AS lng, (bbox.ymin + bbox.ymax) / 2 AS lat " +
      "FROM read_parquet(" + (files ? "[" + files.map((f) => "'" + f + "'").join(", ") + "]" : "'" + PLACES_GLOB(release) + "'") + ") " +
      "WHERE bbox.xmin BETWEEN " + sqlNum(b.xmin) + " AND " + sqlNum(b.xmax) +
      " AND bbox.ymin BETWEEN " + sqlNum(b.ymin) + " AND " + sqlNum(b.ymax) +
      // Cheap prefilter in DuckDB so only plausible rows reach JS (isCandidate below stays authoritative).
      " AND len(websites) > 0 AND coalesce(operating_status, 'open') = 'open' AND coalesce(confidence, 1) >= 0.4" +
      " AND (list_has_any(list_concat([taxonomy.primary], coalesce(taxonomy.alternates, [])), " + SQL_CATEGORIES + ")" +
      " OR regexp_matches(lower(names.primary), '" + STRONG_NAME.source + "'))",
  );
  const out = [];
  for (const r of rows) {
    const categories = [r.cat, ...(r.alts || [])].filter(Boolean);
    const website = (r.websites || []).map(normalizeWebsite).find((w) => w && domainOf(w)) || null;
    const rec = {
      id: r.id,
      name: (r.name || "").trim(),
      categories,
      website,
      operatingStatus: r.operating_status || null,
      confidence: num(r.confidence),
    };
    if (!isCandidate(rec)) continue;
    const lat = num(r.lat);
    const lng = num(r.lng);
    const distanceKm = haversineKm(city.lat, city.lng, lat, lng);
    if (distanceKm > radius) continue;
    const addr = (r.addresses || [])[0] || {};
    out.push({
      ...rec,
      domain: domainOf(website),
      phone: (r.phones || []).map(normalizePhone).find(Boolean) || null,
      address: addr.freeform || null,
      locality: addr.locality || null,
      region: addr.region ? String(addr.region).replace(/^US-/, "").toUpperCase().slice(0, 2) : null,
      postcode: addr.postcode ? String(addr.postcode).slice(0, 5) : null,
      lat,
      lng,
      licenses: r.licenses || [],
      distanceKm: Math.round(distanceKm * 10) / 10,
    });
  }
  return out;
}
