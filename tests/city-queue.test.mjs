// Contractors job, queue mode (scripts/lib/city-queue.mjs).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { runCityQueue, queueModeFromEnv, queueLimitFromEnv, QUEUE_READY } from "../scripts/lib/city-queue.mjs";

const never = (name) => () => {
  throw new Error(name + " must not be called");
};

test("queue mode with an empty queue exits at once: no run row, no Overture, no crawl, no status refresh", async () => {
  let counted = 0;
  const prisma = {
    cityRequest: {
      count: async ({ where }) => {
        counted++;
        assert.deepEqual(where, QUEUE_READY);
        return 0;
      },
      findMany: never("cityRequest.findMany"),
      update: never("cityRequest.update"),
    },
    city: { findMany: never("city.findMany"), upsert: never("city.upsert") },
  };
  const logs = [];
  const out = await runCityQueue(
    prisma,
    { startRun: never("startRun"), discover: never("discover"), crawl: never("crawl"), refresh: never("refresh") },
    { log: (s) => logs.push(s) },
  );
  assert.deepEqual(out, { empty: true, processed: 0, added: [] });
  assert.equal(counted, 1);
  assert.match(logs.join("\n"), /empty/);
});

function fakeRun() {
  const run = { counts: {}, errors: [], finished: null };
  run.inc = (k, n = 1) => (run.counts[k] = (run.counts[k] || 0) + n);
  run.error = (w, e) => run.errors.push({ w, msg: String(e?.message || e) });
  run.finish = async (status, extra) => (run.finished = { status, extra });
  return run;
}

test("queue mode works the most requested cities: new City rows (origin requested), discovery, crawl, refresh", async () => {
  const requests = [
    { id: "q1", key: "lubbock-tx", city: "Lubbock", state: "TX", lat: 33.5779, lng: -101.8552, requestCount: 9 },
    { id: "q2", key: "plano-tx", city: "Plano", state: "TX", lat: 33.0198, lng: -96.6989, requestCount: 5 }, // covered by Dallas
    { id: "q3", key: "amarillo-tx", city: "Amarillo", state: "TX", lat: 35.222, lng: -101.8313, requestCount: 2 },
  ];
  const updates = [];
  const cities = [{ id: "c-dallas", slug: "dallas-tx", lat: 32.7767, lng: -96.797 }];
  let takeArg;
  const prisma = {
    cityRequest: {
      count: async () => requests.length,
      findMany: async (args) => {
        takeArg = args;
        return requests.slice(0, args.take);
      },
      update: async ({ where, data }) => updates.push([where.id, data]),
    },
    city: {
      findMany: async () => cities,
      upsert: async ({ where, create }) => {
        assert.equal(create.origin, "requested");
        const c = { id: "c-" + where.slug, ...create };
        cities.push(c);
        return c;
      },
    },
  };
  const run = fakeRun();
  const seen = { discover: null, crawl: null, refresh: 0 };
  const out = await runCityQueue(
    prisma,
    {
      startRun: async (_p, job) => {
        assert.equal(job, "contractors-queue");
        return run;
      },
      // Amarillo's Overture read fails this time.
      discover: async (_r, cs) => {
        seen.discover = cs.map((c) => c.slug);
        return new Set(["lubbock-tx"]);
      },
      crawl: async (_r, ids) => (seen.crawl = ids),
      refresh: async () => seen.refresh++,
    },
    { limit: 5, log: () => {} },
  );
  assert.deepEqual(takeArg.orderBy, [{ requestCount: "desc" }, { firstRequestedAt: "asc" }]);
  assert.equal(takeArg.take, 5);
  assert.deepEqual(seen.discover, ["lubbock-tx", "amarillo-tx"]);
  assert.deepEqual(seen.crawl, ["c-lubbock-tx"]);
  assert.equal(seen.refresh, 1);
  assert.deepEqual(out.added, ["lubbock-tx", "amarillo-tx"]);
  const final = (id) => updates.filter(([i]) => i === id).at(-1)[1];
  assert.equal(final("q1").status, "done");
  assert.equal(final("q2").status, "done");
  assert.match(final("q2").note, /covered by dallas-tx/);
  assert.equal(final("q3").status, "failed");
  assert.equal(run.finished.status, "ok");
});

test("queue mode flag: 1 = always, auto = every day but the 1st (full monthly run), unset = full run", () => {
  const d8 = new Date("2026-12-08T09:00:00Z");
  const d1 = new Date("2026-12-01T09:00:00Z");
  assert.equal(queueModeFromEnv({ INGEST_QUEUE_ONLY: "1" }, d1), true);
  assert.equal(queueModeFromEnv({ INGEST_QUEUE_ONLY: "auto" }, d8), true);
  assert.equal(queueModeFromEnv({ INGEST_QUEUE_ONLY: "auto" }, d1), false);
  assert.equal(queueModeFromEnv({}, d8), false);
  assert.equal(queueModeFromEnv({ INGEST_QUEUE_ONLY: "0" }, d8), false);
  assert.equal(queueLimitFromEnv({}), 5);
  assert.equal(queueLimitFromEnv({ INGEST_QUEUE_CITIES: "2" }), 2);
  assert.equal(queueLimitFromEnv({ INGEST_QUEUE_CITIES: "nope" }), 5);
});

test("the contractors job switches to queue mode before any full-run work", () => {
  const src = fs.readFileSync(new URL("../scripts/ingest/contractors-job.mjs", import.meta.url), "utf8");
  const main = src.slice(src.indexOf("async function main()"));
  assert.ok(main.indexOf("return queueOnly(prisma)") < main.indexOf("startRun(prisma, JOB)"));
  assert.ok(main.indexOf("return queueOnly(prisma)") < main.indexOf("upsertCities(prisma)"));
});
