// The contractors job must fit a 512 MB cron: DuckDB only ever touches the Overture files that overlap a
// city, a crash keeps finished cities, and a dead run never stays "running". No network or database here.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { filesForCity, placesNear, bboxAround } from "../scripts/lib/overture.mjs";
import { startRun, resumableProgress } from "../scripts/lib/db.mjs";

const quiet = (fn) => async (...a) => {
  const w = console.warn;
  console.warn = () => {};
  try {
    return await fn(...a);
  } finally {
    console.warn = w;
  }
};

// Extents shaped like the real release: spatially partitioned files, one with unknown stats.
const extents = [
  { file: "s3://x/part-0", xmin: -180, xmax: -74.9, ymin: -85, ymax: 28.4 },
  { file: "s3://x/part-1", xmin: -120.6, xmax: -76.4, ymin: 28.4, ymax: 34.8 },
  { file: "s3://x/part-2", xmin: -180, xmax: -87.9, ymin: 34.8, ymax: 81.8 },
  { file: "s3://x/part-3", xmin: 4.5, xmax: 35.3, ymin: -84, ymax: 42 },
];

test("a city only reads the Overture files that overlap its search box", () => {
  assert.deepEqual(filesForCity(extents, { lat: 30.3, lng: -97.75 }), ["s3://x/part-1"]); // Austin
  assert.deepEqual(filesForCity(extents, { lat: 47.6, lng: -122.35 }), ["s3://x/part-2"]); // Seattle
  assert.deepEqual(filesForCity(extents, { lat: 0, lng: 100 }), []); // nothing covers it
  // On a file border both files are read, never all of them.
  const border = filesForCity(extents, { lat: 34.78, lng: -100 });
  assert.deepEqual(border.sort(), ["s3://x/part-1", "s3://x/part-2"]);
});

test("a file with unknown extents is always tried, so a stats gap can't hide a city", () => {
  const withGap = [...extents, { file: "s3://x/part-gap", xmin: null, xmax: null, ymin: null, ymax: null }];
  assert.ok(filesForCity(withGap, { lat: 30.3, lng: -97.75 }).includes("s3://x/part-gap"));
});

test("an empty file list returns nothing and never falls back to reading every file", async () => {
  const duck = { run: async () => assert.fail("must not query DuckDB") };
  assert.deepEqual(await placesNear(duck, "2026-11-18.0", { lat: 0, lng: 100, radiusKm: 40 }, []), []);
});

test("the places query reads only the given files, with a bbox filter and only the needed columns", async () => {
  let sql = "";
  const duck = { run: async (q) => ((sql = q), []) };
  await placesNear(duck, "2026-11-18.0", { lat: 30.3, lng: -97.75, radiusKm: 40 }, ["s3://x/part-1"]);
  assert.match(sql, /read_parquet\(\['s3:\/\/x\/part-1'\]\)/);
  assert.doesNotMatch(sql, /type=place\/\*/);
  assert.match(sql, /bbox\.xmin BETWEEN/);
  assert.doesNotMatch(sql, /SELECT \*/);
  const b = bboxAround(30.3, -97.75, 40);
  assert.ok(sql.includes(b.xmin.toFixed(6)));
});

test("DuckDB is sized for a 512 MB cron by default", () => {
  const src = fs.readFileSync(new URL("../scripts/lib/overture.mjs", import.meta.url), "utf8");
  assert.match(src, /memory_limit: process\.env\.DUCKDB_MEMORY_LIMIT \|\| "160MB"/);
  assert.match(src, /threads: process\.env\.DUCKDB_THREADS \|\| "1"/);
  assert.match(src, /temp_directory/);
  assert.match(src, /preserve_insertion_order: "false"/);
  assert.doesNotMatch(src.split("export async function openDuck")[0], /import \{ DuckDBInstance \}/, "the native DuckDB library loads on demand, not in the parent job");
});

// Minimal IngestRun table.
function fakePrisma(rows = []) {
  let n = 0;
  const db = {
    rows,
    ingestRun: {
      updateMany: async ({ where, data }) => {
        const hit = rows.filter((r) => r.job === where.job && r.status === where.status);
        hit.forEach((r) => Object.assign(r, data));
        return { count: hit.length };
      },
      create: async ({ data }) => {
        const row = { id: "run" + ++n, startedAt: new Date(Date.now() - 100_000 + n * 1000), finishedAt: null, counts: null, errors: null, ...data };
        rows.push(row);
        return row;
      },
      update: async ({ where, data }) => Object.assign(rows.find((r) => r.id === where.id), data),
      findFirst: async ({ where }) => {
        const list = rows.filter((r) => r.job === where.job && r.id !== where.id.not && r.startedAt > where.startedAt.gt);
        return list.sort((a, b) => b.startedAt - a.startedAt)[0] || null;
      },
    },
  };
  return db;
}

test("starting a run marks any earlier run stuck at running as failed", quiet(async () => {
  const old = { id: "old", job: "contractors", status: "running", startedAt: new Date(Date.now() - 3600_000), finishedAt: null };
  const other = { id: "photos1", job: "photos", status: "running", startedAt: new Date(Date.now() - 3600_000), finishedAt: null };
  const done = { id: "done", job: "contractors", status: "ok", startedAt: new Date(Date.now() - 86_400_000), finishedAt: new Date() };
  const db = fakePrisma([old, other, done]);
  const run = await startRun(db, "contractors");
  assert.equal(old.status, "failed");
  assert.ok(old.finishedAt instanceof Date);
  assert.match(JSON.stringify(old.errors), /killed or out of memory|killed/);
  assert.equal(other.status, "running", "other jobs are left alone");
  assert.equal(done.status, "ok");
  assert.equal(run.markedDead, 1);
  assert.equal(db.rows.find((r) => r.id === run.id).status, "running");
}));

test("a crash keeps finished cities and the next run resumes from them (same release only)", quiet(async () => {
  const db = fakePrisma();
  const first = await startRun(db, "contractors");
  first.progress.key = "2026-11-18.0";
  first.progress.doneCities = ["austin-tx", "phoenix-az"];
  first.inc("places_candidates", 1940);
  await first.checkpoint(); // saved after each city; then the process is killed
  assert.deepEqual(db.rows[0].counts.progress.doneCities, ["austin-tx", "phoenix-az"]);

  const second = await startRun(db, "contractors"); // marks the dead run failed
  assert.equal(db.rows[0].status, "failed");
  const p = await resumableProgress(db, "contractors", second.id, "2026-11-18.0");
  assert.deepEqual(p.doneCities, ["austin-tx", "phoenix-az"]);
  assert.equal(await resumableProgress(db, "contractors", second.id, "2026-12-17.0"), null, "a new release starts over");

  process.env.INGEST_FRESH = "1";
  assert.equal(await resumableProgress(db, "contractors", second.id, "2026-11-18.0"), null, "INGEST_FRESH=1 starts over");
  delete process.env.INGEST_FRESH;

  second.progress.key = "2026-11-18.0";
  second.progress.doneCities = ["austin-tx", "phoenix-az", "dallas-tx"];
  await second.finish("ok");
  const third = await startRun(db, "contractors");
  assert.equal(await resumableProgress(db, "contractors", third.id, "2026-11-18.0"), null, "a finished run is never resumed");
}));

test("the photo credits page no longer says a person approves every photo", () => {
  const src = fs.readFileSync(new URL("../src/app/photo-credits/page.tsx", import.meta.url), "utf8");
  assert.doesNotMatch(src, /approved by a person|chosen and approved/i);
  assert.match(src, /chosen automatically/);
  assert.match(src, /full credit/);
});
