// The licenses job must fit the 512 MB cron. The first version read every contractor (31,500+) with all
// columns and cities at once (about 1.1 GB) and was killed for out of memory. No network or database here.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { startRun } from "../scripts/lib/db.mjs";

const src = fs.readFileSync(new URL("../scripts/ingest/licenses.mjs", import.meta.url), "utf8");

test("licenses job reads only contractors with website evidence, in pages, with a small selection", () => {
  assert.match(src, /websiteStatus: "ok"/);
  assert.doesNotMatch(src, /include: \{ cities: \{ include: \{ city: true \} \} \}/, "no full rows with nested cities");
  assert.match(src, /take: PAGE/);
  assert.match(src, /select: SELECT/);
  const select = src.slice(src.indexOf("const SELECT = {"), src.indexOf("};", src.indexOf("const SELECT = {")));
  assert.doesNotMatch(select, /include/);
});

test("licenses job runs in a child process with a capped heap, like the contractors job", () => {
  assert.match(src, /--max-old-space-size=/);
  assert.match(src, /GOK_INGEST_CHILD/);
});

test("licenses job loads the California and Florida files one state at a time and releases each index", () => {
  assert.match(src, /prepareLicenseChecks\(list\)/);
  assert.match(src, /releaseLicenseIndex\(key\)/);
  assert.doesNotMatch(src, /prepareLicenseChecks\(due/);
});

test("licenses job marks a stale running licenses run as failed when it starts", () => {
  assert.match(src, /startRun\(prisma, "licenses"\)/);
});

test("starting a licenses run marks an earlier licenses run stuck at running as failed", async () => {
  const rows = [
    { id: "dead", job: "licenses", status: "running", startedAt: new Date(Date.now() - 3600_000), finishedAt: null },
    { id: "other", job: "contractors", status: "running", startedAt: new Date(Date.now() - 3600_000), finishedAt: null },
  ];
  const db = {
    rows,
    ingestRun: {
      updateMany: async ({ where, data }) => {
        let count = 0;
        for (const r of rows) if (r.job === where.job && r.status === where.status) { Object.assign(r, data); count++; }
        return { count };
      },
      create: async ({ data }) => { const r = { id: "new", startedAt: new Date(), ...data }; rows.push(r); return r; },
    },
  };
  const warn = console.warn;
  console.warn = () => {};
  try {
    const run = await startRun(db, "licenses");
    assert.equal(run.markedDead, 1);
  } finally {
    console.warn = warn;
  }
  assert.equal(rows[0].status, "failed");
  assert.equal(rows[1].status, "running", "other jobs are left alone");
});
