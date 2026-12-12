// Shared Prisma client and IngestRun bookkeeping for the cron jobs.
import { PrismaClient } from "@prisma/client";

export function requireDatabase(job) {
  if (!process.env.DATABASE_URL) {
    console.error("[ingest:" + job + "] DATABASE_URL is not set; nothing to do.");
    process.exit(1);
  }
  // Prisma opens (CPUs x 2 + 1) connections by default, each with its own buffers. A cron job runs one
  // query at a time, so a small pool saves memory (an explicit connection_limit in DATABASE_URL still wins).
  const url = process.env.DATABASE_URL;
  if (/[?&]connection_limit=/.test(url)) return new PrismaClient();
  return new PrismaClient({ datasources: { db: { url: url + (url.includes("?") ? "&" : "?") + "connection_limit=" + (process.env.INGEST_DB_CONNECTIONS || "3") } } });
}

/**
 * Start an IngestRun row; returns helpers to count, log errors, checkpoint and finish.
 * A cron job never overlaps itself, so any row still "running" when a job starts belongs to a dead run
 * (killed, out of memory, redeployed): it is marked "failed" first, so it doesn't look in progress forever
 * and so resumable jobs can pick up its progress (see resumableProgress).
 */
export async function startRun(prisma, job) {
  const dead = await prisma.ingestRun.updateMany({
    where: { job, status: "running" },
    data: { status: "failed", finishedAt: new Date(), errors: [{ where: "run", msg: "Run ended without finishing (process killed or out of memory); marked failed by the next run." }] },
  });
  if (dead.count) console.warn("[ingest:" + job + "] marked " + dead.count + " unfinished earlier run(s) as failed");
  const run = await prisma.ingestRun.create({ data: { job, status: "running" } });
  const counts = {};
  const errors = [];
  const progress = {};
  const payload = (extra = {}) => ({ ...counts, ...extra, ...(Object.keys(progress).length ? { progress } : {}) });
  return {
    id: run.id,
    counts,
    errors,
    progress,
    markedDead: dead.count,
    inc(key, n = 1) {
      counts[key] = (counts[key] || 0) + n;
    },
    error(where, err) {
      const msg = String(err?.message || err).slice(0, 300);
      if (errors.length < 200) errors.push({ where, msg });
      console.warn("[ingest:" + job + "] " + where + ": " + msg);
    },
    /** Save counts and progress now, so a crash later keeps what finished. */
    async checkpoint() {
      await prisma.ingestRun.update({ where: { id: run.id }, data: { counts: payload(), errors } });
    },
    async finish(status = "ok", extra = {}) {
      await prisma.ingestRun.update({ where: { id: run.id }, data: { status, finishedAt: new Date(), counts: payload(extra), errors } });
      console.log("[ingest:" + job + "] " + status + " " + JSON.stringify({ ...counts, ...extra }) + (errors.length ? " errors=" + errors.length : ""));
    },
  };
}

/**
 * Progress to resume from: the most recent earlier run of this job, if it failed (or was marked failed, or stopped at its per-run limit with work left)
 * within maxAgeDays and recorded progress for the same key (e.g. the same Overture release).
 * Returns the progress object, or null to start fresh. Set INGEST_FRESH=1 to ignore earlier runs.
 */
export async function resumableProgress(prisma, job, currentRunId, key, maxAgeDays = 7) {
  if (process.env.INGEST_FRESH === "1") return null;
  const prev = await prisma.ingestRun.findFirst({
    where: { job, id: { not: currentRunId }, startedAt: { gt: new Date(Date.now() - maxAgeDays * 86_400_000) } },
    orderBy: { startedAt: "desc" },
  });
  if (!prev) return null;
  const p = prev.counts && typeof prev.counts === "object" ? prev.counts.progress : null;
  // A failed run is resumed; so is a run that ended cleanly at its per-run site limit with sites still waiting
  // (crawlRemaining > 0), so the next run goes straight on with the crawl. Any other finished run starts over.
  const unfinished = prev.status === "failed" || (p && p.crawlRemaining > 0);
  if (!unfinished) return null;
  return p && p.key === key ? p : null;
}

/** Comma-separated INGEST_CITIES (slugs) limits a run to some cities. */
export function cityFilter() {
  const v = (process.env.INGEST_CITIES || "").trim();
  return v ? new Set(v.split(",").map((s) => s.trim()).filter(Boolean)) : null;
}

/**
 * Cities whose contractors were discovered recently, judged from the data itself (a contractor linked to the city
 * with fetchedAt inside the window), not from how the last run ended. Crashed, canceled or failed runs therefore
 * never force the 72-city discovery to start over. INGEST_FRESH=1 returns an empty set (rediscover everything);
 * INGEST_DISCOVERY_DAYS changes the window (default 30). Returns a Set of city ids.
 */
export async function recentlyDiscoveredCityIds(prisma, cityIds, days = Number(process.env.INGEST_DISCOVERY_DAYS || 30)) {
  if (process.env.INGEST_FRESH === "1" || !cityIds.length) return new Set();
  const since = new Date(Date.now() - days * 86_400_000);
  const rows = await prisma.contractorCity.findMany({
    where: { cityId: { in: cityIds }, contractor: { fetchedAt: { gte: since } } },
    select: { cityId: true },
    distinct: ["cityId"],
  });
  return new Set(rows.map((r) => r.cityId));
}
