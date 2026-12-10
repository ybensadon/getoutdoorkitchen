// Cron: gok-ingest-photos (daily).
// 1. For every photo slot (one per recipe, one per cooking method) without an approved photo, search
//    the enabled providers (Unsplash, Pixabay; Pexels only if its key is set) and store candidates
//    with license and attribution.
// 2. Auto-approve (scripts/lib/photo-approval.mjs): a candidate with a licensed source and complete
//    attribution is approved, one per slot; anything missing a license or credit is rejected. No
//    manual step. An admin can hide a photo (node scripts/admin/photo.mjs hide <id>); it is never
//    approved again and the slot takes the next candidate on the next run.
// 3. For approved photos: fire Unsplash's download endpoint once; download approved Pixabay images
//    into PhotoAsset (Pixabay forbids hotlinking). A photo goes live in the same run it is approved.
// Works with any subset of keys, including none (then it only reports). Keys are never printed.
// Env: DATABASE_URL, UNSPLASH_ACCESS_KEY, PIXABAY_API_KEY, PEXELS_API_KEY (all optional but the DB),
// PHOTO_MAX_SEARCHES (per provider per run, default 40; Unsplash demo apps get 50 requests/hour),
// PHOTO_CANDIDATES (per slot, default 6).
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { requireDatabase, startRun } from "../lib/db.mjs";
import { enabledProviders, searchProvider, trackUnsplashDownload, downloadPixabay, scrub } from "../lib/photo-providers.mjs";
import { autoApprovePhotos } from "../lib/photo-approval.mjs";

const JOB = "photos";
const SEARCH_CACHE_DAYS = 7; // Pixabay requires >= 24 h; we are stricter for every provider

export function photoSlots() {
  const data = JSON.parse(fs.readFileSync(new URL("../../src/content/recipes.json", import.meta.url), "utf8"));
  const methodNames = {
    "wood-fire-oven": "wood fired oven pizza", "charcoal-grill": "charcoal grill cooking", smoker: "barbecue smoker meat",
    "asado-parrilla": "asado parrilla fire", "shawarma-spit": "shawarma vertical rotisserie", kamado: "kamado grill", "griddle-plancha": "griddle plancha cooking",
  };
  return [
    ...data.recipes.map((r) => ({ slot: "recipe:" + r.slug, query: r.photoQuery })),
    ...Object.entries(methodNames).map(([m, q]) => ({ slot: "method:" + m, query: q })),
  ];
}

export async function runPhotos({ prisma, env = process.env, fetchImpl = fetch, log = console.log }) {
  const run = await startRun(prisma, JOB);
  const providers = enabledProviders(env);
  const maxSearches = Number(env.PHOTO_MAX_SEARCHES || 40);
  const perSlot = Number(env.PHOTO_CANDIDATES || 6);
  log("[ingest:photos] providers with keys: " + (providers.join(", ") || "none") + " (Pexels is optional)");
  try {
    // 1. Candidates for slots that still need a photo.
    const slots = photoSlots();
    run.inc("slots", slots.length);
    const searches = Object.fromEntries(providers.map((p) => [p, 0]));
    for (const { slot, query } of slots) {
      const approved = await prisma.photo.count({ where: { slot, approvedAt: { not: null } } });
      if (approved) {
        run.inc("slots_with_approved_photo");
        continue;
      }
      const have = await prisma.photo.count({ where: { slot, rejectedAt: null } });
      if (have >= perSlot) {
        run.inc("slots_with_candidates");
        continue;
      }
      for (const source of providers) {
        if (searches[source] >= maxSearches) continue;
        const prev = await prisma.photoSearch.findUnique({ where: { source_query: { source, query } } });
        if (prev && Date.now() - prev.searchedAt.getTime() < SEARCH_CACHE_DAYS * 86400_000) {
          run.inc("searches_cached");
          continue;
        }
        searches[source]++;
        try {
          const rows = await searchProvider(source, query, { env, fetchImpl, perPage: Math.ceil(perSlot / providers.length) + 1 });
          for (const row of rows) {
            await prisma.photo.upsert({
              where: { source_sourceId: { source: row.source, sourceId: row.sourceId } },
              // Keep approval and rejection decisions; refresh provider data.
              update: { url: row.url, previewUrl: row.previewUrl, downloadLocation: row.downloadLocation, photographer: row.photographer, photographerUrl: row.photographerUrl, sourceUrl: row.sourceUrl, width: row.width, height: row.height },
              create: { ...row, slot, query },
            });
            run.inc("candidates_" + source);
          }
          await prisma.photoSearch.upsert({ where: { source_query: { source, query } }, update: { searchedAt: new Date(), resultCount: rows.length }, create: { source, query, resultCount: rows.length } });
          run.inc("searches_" + source);
        } catch (e) {
          run.error("search " + source + " '" + query + "'", scrub(e?.message || e));
        }
      }
    }

    // 2. Automatic approval by rule.
    const auto = await autoApprovePhotos(prisma);
    for (const [k, v] of Object.entries(auto)) if (v) run.inc("auto_" + k, v);

    // 3. Obligations for approved photos.
    const approved = await prisma.photo.findMany({ where: { approvedAt: { not: null }, rejectedAt: null }, include: { asset: { select: { photoId: true } } } });
    for (const p of approved) {
      try {
        if (p.source === "unsplash" && !p.downloadTrackedAt) {
          if (!providers.includes("unsplash")) { run.inc("unsplash_pending_no_key"); continue; }
          if (!p.downloadLocation) throw new Error("no download_location stored");
          await trackUnsplashDownload(p.downloadLocation, { env, fetchImpl });
          await prisma.photo.update({ where: { id: p.id }, data: { downloadTrackedAt: new Date() } });
          run.inc("unsplash_downloads_tracked");
        } else if (p.source === "pixabay" && !p.asset) {
          if (!providers.includes("pixabay")) { run.inc("pixabay_pending_no_key"); continue; }
          const a = await downloadPixabay(p.sourceId, { env, fetchImpl });
          await prisma.photoAsset.create({ data: { photoId: p.id, mime: a.mime, bytes: a.bytes, width: a.width, height: a.height } });
          run.inc("pixabay_assets_stored");
        }
      } catch (e) {
        run.error("approved " + p.source + " " + p.sourceId, scrub(e?.message || e));
      }
    }
    run.inc("approved_photos", approved.length);
    await run.finish(run.errors.length ? "ok_with_errors" : "ok");
  } catch (e) {
    run.error("fatal", scrub(e?.stack || e));
    await run.finish("failed");
    throw e;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const prisma = requireDatabase(JOB);
  runPhotos({ prisma })
    .catch(() => (process.exitCode = 1))
    .finally(() => prisma.$disconnect());
}
