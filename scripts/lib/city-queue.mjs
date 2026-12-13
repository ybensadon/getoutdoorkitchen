// City queue (table CityRequest): US cities visitors are in that no city of ours covers yet. The web app adds them
// (src/lib/geo.ts recordCityRequest, from the visitor's approximate city by DB-IP); the contractors job works them in
// queue mode (INGEST_QUEUE_ONLY, see scripts/ingest/contractors-job.mjs): each becomes a City row (origin
// "requested") and goes through the same discovery (Overture) and smart crawl as the main cities. License boards
// are matched by the monthly licenses job like any other city. The 3/5-builder gates apply unchanged: a new city is
// a 404 below 3 builders, noindex at 3-4, and indexable and in the sitemap at 5+.
import { haversineKm } from "./normalize.mjs";

/** About 25 miles; keep in step with COVERED_KM in src/lib/geo.ts. */
export const COVERED_KM = 40;
/** A city is tried this many times (a run killed mid-city counts as one try), then left as "failed". */
export const MAX_ATTEMPTS = 3;
/** Requests the job may pick up: new, interrupted (processing) or failed, with tries left. */
export const QUEUE_READY = { status: { in: ["pending", "processing", "failed"] }, attempts: { lt: MAX_ATTEMPTS } };

/**
 * Whether this run only works the city queue. INGEST_QUEUE_ONLY=1: always. INGEST_QUEUE_ONLY=auto: on every day
 * except the 1st of the month (UTC), when the full monthly run happens; this lets the one existing cron run weekly.
 */
export function queueModeFromEnv(env = process.env, now = new Date()) {
  const v = String(env.INGEST_QUEUE_ONLY || "").trim().toLowerCase();
  if (v === "1" || v === "true") return true;
  if (v === "auto") return now.getUTCDate() !== 1;
  return false;
}

export function queueLimitFromEnv(env = process.env) {
  const n = Math.floor(Number(env.INGEST_QUEUE_CITIES || 5));
  return Number.isFinite(n) && n > 0 ? Math.min(n, 50) : 5;
}

/**
 * Work up to `limit` queued cities, most requested first. Returns right away, without starting a run, when the
 * queue is empty. deps: startRun(prisma, job), discover(run, cities) -> Set of slugs discovered, crawl(run, cityIds),
 * refresh(prisma).
 */
export async function runCityQueue(prisma, deps, { limit = 5, log = console.log } = {}) {
  const ready = await prisma.cityRequest.count({ where: QUEUE_READY });
  if (!ready) {
    log("[ingest:contractors-queue] city queue is empty; nothing to do");
    return { empty: true, processed: 0, added: [] };
  }
  const run = await deps.startRun(prisma, "contractors-queue");
  const requests = await prisma.cityRequest.findMany({ where: QUEUE_READY, orderBy: [{ requestCount: "desc" }, { firstRequestedAt: "asc" }], take: limit });
  log("[ingest:contractors-queue] " + ready + " cities waiting; working " + requests.length);
  const known = await prisma.city.findMany({ select: { id: true, slug: true, lat: true, lng: true } });
  const work = [];
  try {
    for (const r of requests) {
      // Another request (or a main city) may cover it by now.
      const near = known.find((c) => c.slug !== r.key && haversineKm(r.lat, r.lng, c.lat, c.lng) <= COVERED_KM);
      if (near) {
        await prisma.cityRequest.update({ where: { id: r.id }, data: { status: "done", processedAt: new Date(), cityId: near.id, note: "covered by " + near.slug } });
        run.inc("requests_covered");
        continue;
      }
      const city = await prisma.city.upsert({
        where: { slug: r.key },
        create: { slug: r.key, name: r.city, state: r.state, lat: r.lat, lng: r.lng, origin: "requested" },
        update: {},
      });
      await prisma.cityRequest.update({ where: { id: r.id }, data: { status: "processing", attempts: { increment: 1 }, cityId: city.id, note: null } });
      known.push(city);
      work.push({ request: r, city });
    }
    run.inc("cities_added", work.length);
    let discovered = new Set();
    if (work.length) {
      discovered = await deps.discover(run, work.map((w) => w.city));
      const ids = work.filter((w) => discovered.has(w.city.slug)).map((w) => w.city.id);
      if (ids.length) await deps.crawl(run, ids);
    }
    await deps.refresh(prisma);
    for (const w of work) {
      const ok = discovered.has(w.city.slug);
      await prisma.cityRequest.update({
        where: { id: w.request.id },
        data: ok ? { status: "done", processedAt: new Date() } : { status: "failed", note: "discovery failed; tried again next run" },
      });
      log("[ingest:contractors-queue] " + w.city.slug + ": " + (ok ? "done" : "failed"));
    }
    await run.finish(run.errors.length ? "ok_with_errors" : "ok", { queued: ready, worked: requests.length, added: work.map((w) => w.city.slug) });
    return { empty: false, processed: requests.length, added: work.map((w) => w.city.slug) };
  } catch (e) {
    run.error("fatal", e);
    try {
      await deps.refresh(prisma);
    } catch (e2) {
      run.error("status refresh after failure", e2);
    }
    await run.finish("failed");
    throw e;
  }
}
