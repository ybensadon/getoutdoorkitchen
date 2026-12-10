// Shared Prisma client and IngestRun bookkeeping for the cron jobs.
import { PrismaClient } from "@prisma/client";

export function requireDatabase(job) {
  if (!process.env.DATABASE_URL) {
    console.error("[ingest:" + job + "] DATABASE_URL is not set; nothing to do.");
    process.exit(1);
  }
  return new PrismaClient();
}

/** Start an IngestRun row; returns helpers to count, log errors and finish. */
export async function startRun(prisma, job) {
  // A run that never finished (killed, out of memory) is marked so it doesn't look in progress forever.
  await prisma.ingestRun.updateMany({ where: { job, status: "running", startedAt: { lt: new Date(Date.now() - 12 * 3600_000) } }, data: { status: "abandoned" } });
  const run = await prisma.ingestRun.create({ data: { job, status: "running" } });
  const counts = {};
  const errors = [];
  return {
    id: run.id,
    counts,
    errors,
    inc(key, n = 1) {
      counts[key] = (counts[key] || 0) + n;
    },
    error(where, err) {
      const msg = String(err?.message || err).slice(0, 300);
      if (errors.length < 200) errors.push({ where, msg });
      console.warn("[ingest:" + job + "] " + where + ": " + msg);
    },
    async finish(status = "ok", extra = {}) {
      await prisma.ingestRun.update({ where: { id: run.id }, data: { status, finishedAt: new Date(), counts: { ...counts, ...extra }, errors } });
      console.log("[ingest:" + job + "] " + status + " " + JSON.stringify({ ...counts, ...extra }) + (errors.length ? " errors=" + errors.length : ""));
    },
  };
}

/** Comma-separated INGEST_CITIES (slugs) limits a run to some cities. */
export function cityFilter() {
  const v = (process.env.INGEST_CITIES || "").trim();
  return v ? new Set(v.split(",").map((s) => s.trim()).filter(Boolean)) : null;
}
