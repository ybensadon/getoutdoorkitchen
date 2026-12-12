// The website crawl must stay flat in memory: bounded batches, caches dropped between batches, a clean stop
// near the heap cap, and a per-run limit that leaves the rest for the next run. No network or database here.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { crawlInBatches, heapNearLimit } from "../scripts/lib/crawl-batches.mjs";
import { mapLimit, resetHttpCaches } from "../scripts/lib/http.mjs";
import { startRun, resumableProgress } from "../scripts/lib/db.mjs";

const items = Array.from({ length: 1030 }, (_, i) => ({ id: i }));

test("sites are crawled in bounded batches; each result is saved at once and caches reset after every batch", async () => {
  let inFlight = 0;
  let maxInFlight = 0;
  let saved = 0;
  const resets = [];
  const batchSizes = [];
  const out = await crawlInBatches(items, {
    batchSize: 250,
    concurrency: 10,
    mapLimit,
    crawlOne: async (c) => {
      inFlight++;
      maxInFlight = Math.max(maxInFlight, inFlight);
      await new Promise((r) => setImmediate(r));
      inFlight--;
      return { id: c.id };
    },
    saveOne: async (c, r) => {
      assert.equal(r.id, c.id);
      saved++;
    },
    resetCaches: () => resets.push(saved),
    onBatch: async ({ checked }) => batchSizes.push(checked),
  });
  assert.equal(out.checked, 1030);
  assert.equal(out.batches, 5);
  assert.equal(saved, 1030);
  assert.ok(maxInFlight <= 10, "concurrency " + maxInFlight);
  assert.deepEqual(resets, [250, 500, 750, 1000, 1030], "caches reset between batches, with every earlier result already saved");
  assert.deepEqual(batchSizes, [250, 500, 750, 1000, 1030]);
});

test("the crawl stops cleanly between batches when asked (heap guard, time limit) and reports it", async () => {
  let n = 0;
  const out = await crawlInBatches(items, { batchSize: 100, concurrency: 5, mapLimit, crawlOne: async () => ({}), saveOne: async () => { n++; }, shouldStop: () => (n >= 300 ? "heap near its cap" : false) });
  assert.equal(out.checked, 300);
  assert.equal(out.stoppedEarly, "heap near its cap");
});

test("the heap guard is false for a normal heap", () => {
  assert.equal(heapNearLimit(), false);
  assert.equal(heapNearLimit(0), true);
});

test("per-site HTTP caches (robots.txt per origin, per-host timing) can be dropped between batches", () => {
  const src = fs.readFileSync(new URL("../scripts/lib/http.mjs", import.meta.url), "utf8");
  assert.match(src, /export function resetHttpCaches\(\) \{\s*robotsCache\.clear\(\);\s*nextSlot\.clear\(\);/);
  assert.doesNotThrow(() => resetHttpCaches());
  assert.match(src, /INGEST_MAX_BYTES \|\| 750_000/, "page bodies are capped");
  assert.match(src, /MAX_ROBOTS_BYTES = 100_000/);
});

test("the contractors job caps sites per run, crawls in batches, refreshes at the end and can refresh alone", () => {
  const src = fs.readFileSync(new URL("../scripts/ingest/contractors-job.mjs", import.meta.url), "utf8");
  assert.match(src, /INGEST_MAX_SITES \|\| process\.env\.MAX_SITES \|\| 4000/);
  assert.match(src, /crawlInBatches\(items/);
  assert.match(src, /INGEST_REFRESH_ONLY === "1"/);
  assert.match(src, /crawl done[\s\S]*refreshStatusesAndGates/);
  assert.match(src, /refreshStatusesAndGates\(prisma\);\s*\} catch \(e2\)/, "a failed run still publishes what it found");
  assert.ok(fs.existsSync(new URL("../scripts/ingest/refresh-statuses.mjs", import.meta.url)));
});

// Minimal Prisma stand-in for the run table.
function fakePrisma() {
  const rows = [];
  let n = 0;
  return {
    rows,
    ingestRun: {
      updateMany: async ({ where, data }) => {
        const hit = rows.filter((r) => r.job === where.job && r.status === where.status);
        hit.forEach((r) => Object.assign(r, data));
        return { count: hit.length };
      },
      create: async ({ data }) => { const r = { id: "r" + ++n, startedAt: new Date(), finishedAt: null, counts: null, errors: null, ...data }; rows.push(r); return r; },
      update: async ({ where, data }) => Object.assign(rows.find((r) => r.id === where.id), data),
      findFirst: async ({ where }) => [...rows].reverse().find((r) => r.job === where.job && r.id !== where.id.not && r.startedAt > where.startedAt.gt) || null,
    },
  };
}

test("a run that ended cleanly at its site limit with sites left is continued by the next run (no city rediscovery)", async () => {
  const db = fakePrisma();
  const first = await startRun(db, "contractors");
  first.progress.key = "2026-11-18.0";
  first.progress.doneCities = ["austin-tx", "phoenix-az"];
  first.progress.crawlRemaining = 19999;
  await first.finish("ok");
  const second = await startRun(db, "contractors");
  const p = await resumableProgress(db, "contractors", second.id, "2026-11-18.0");
  assert.deepEqual(p.doneCities, ["austin-tx", "phoenix-az"]);
  second.progress.key = "2026-11-18.0";
  second.progress.doneCities = ["austin-tx", "phoenix-az"];
  second.progress.crawlRemaining = 0;
  await second.finish("ok");
  const third = await startRun(db, "contractors");
  assert.equal(await resumableProgress(db, "contractors", third.id, "2026-11-18.0"), null, "all sites done: the next run starts fresh");
});
