// Cron: gok-ingest-licenses (monthly, an hour after the contractors job). Run it second.
// A license match is a trust extra shown on a builder's card; it never decides whether a builder or a
// city is published (a board record showing an inactive license is the one exception: that builder is
// not listed). Checks each contractor that has outdoor-kitchen evidence against its state's public license
// source (see scripts/lib/licenses.mjs for adapters and states that block automated access),
// stores status, number, board name, classification, dates and the check date, then recomputes
// verification, ranks and the city gate. Idempotent. Env: DATABASE_URL (required),
// INGEST_CITIES, INGEST_LICENSE_RECHECK_DAYS (default 25, so a monthly run re-checks everything),
// INGEST_MAX_LICENSE_CHECKS (default 2000). California and Florida read the boards' bulk licensee files,
// downloaded once per run and streamed (no per-page or per-contractor lookups; pages only read
// Postgres). Optional overrides: CSLB_MASTER_CSV and FL_CONSTRUCTION_CSV (a local path or https URL,
// tried before the default download), INGEST_DOWNLOAD_TIMEOUT_MS (default 900000).
//
// Memory: the cron has 512 MB. The first version loaded every contractor (31,500+) with all its columns
// and its cities, which alone took about 1.1 GB, and the run was killed for out of memory. Now only the
// contractors whose website shows outdoor-kitchen work are read (websiteStatus "ok", about 1,240), in
// pages, with just the columns a lookup needs. The contractors are grouped by license source; the
// California and Florida files are loaded one at a time, just before that state's checks, and each index
// is released right after, so only one state file is in memory at once. The launcher below runs the job
// in a child process with a capped heap, like the contractors job. Set GOK_INGEST_CHILD=1 to run directly.
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const JOB = fileURLToPath(import.meta.url);

const PAGE = 500;

/** Contractors that need a license check: not hidden, website shows outdoor-kitchen work, not checked recently. */
function licenseDueWhere({ cityIds = null, cutoff }) {
  return {
    status: { not: "hidden" },
    websiteStatus: "ok",
    ...(cityIds ? { cities: { some: { cityId: { in: cityIds } } } } : {}),
    OR: [{ licenseCheckedAt: null }, { licenseCheckedAt: { lt: cutoff } }],
  };
}

const SELECT = {
  id: true, name: true, phone: true, region: true, locality: true, postcode: true, siteLicenseNumbers: true, evidenceJson: true,
  cities: { select: { city: { select: { state: true } } } },
};

/** Read the due contractors page by page (by id), so memory does not grow with the directory. */
async function loadDueContractors(prisma, where, maxChecks, evidenceItems) {
  const due = [];
  let after = null;
  while (due.length < maxChecks) {
    const page = await prisma.contractor.findMany({
      where: after ? { AND: [where, { id: { gt: after } }] } : where,
      select: SELECT,
      orderBy: { id: "asc" },
      take: PAGE,
    });
    if (!page.length) break;
    for (const c of page) if (evidenceItems(c).length) due.push(c);
    after = page[page.length - 1].id;
    if (page.length < PAGE) break;
  }
  return due.slice(0, maxChecks);
}

async function runJob() {
  const { requireDatabase, startRun, cityFilter } = await import("../lib/db.mjs");
  const { checkLicense, licensingFor, prepareLicenseChecks, releaseLicenseIndex } = await import("../lib/licenses.mjs");
  const { evidenceItems, refreshStatusesAndGates } = await import("../lib/status.mjs");
  const RECHECK_DAYS = Number(process.env.INGEST_LICENSE_RECHECK_DAYS || 25);
  const MAX_CHECKS = Number(process.env.INGEST_MAX_LICENSE_CHECKS || 2000);
  const rss = () => Math.round(process.memoryUsage.rss() / 1048576) + " MB";

  const prisma = requireDatabase("licenses");
  // startRun marks any licenses run still "running" (killed or out of memory) as failed.
  const run = await startRun(prisma, "licenses");
  try {
    const only = cityFilter();
    const cityIds = only ? (await prisma.city.findMany({ where: { slug: { in: [...only] } } })).map((c) => c.id) : null;
    const cutoff = new Date(Date.now() - RECHECK_DAYS * 86_400_000);
    const due = await loadDueContractors(prisma, licenseDueWhere({ cityIds, cutoff }), MAX_CHECKS, evidenceItems);
    run.inc("due", due.length);
    console.log("[ingest:licenses] " + due.length + " contractors due, rss " + rss());

    // Group by license source, and give each contractor its state.
    const groups = new Map();
    for (const c of due) {
      const region = c.region || c.cities[0]?.city.state || null;
      const key = licensingFor(region).adapter || licensingFor(region).model;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push({ ...c, region, cities: undefined, evidenceJson: undefined });
    }
    // File-based states last, one at a time; everything else first.
    const fileKeys = ["ca-cslb-file", "fl-dbpr-file"];
    const order = [...groups.keys()].filter((k) => !fileKeys.includes(k)).concat(fileKeys.filter((k) => groups.has(k)));

    for (const key of order) {
      const list = groups.get(key);
      const isFile = fileKeys.includes(key);
      if (isFile) {
        const fileCounts = await prepareLicenseChecks(list);
        for (const [k, v] of Object.entries(fileCounts)) run.inc(k, v);
        console.log("[ingest:licenses] " + key + ": file loaded for " + list.length + " contractors, rss " + rss());
      }
      // One worker per board keeps each board at our per-host rate limit.
      for (const c of list) {
        try {
          const data = await checkLicense(c);
          await prisma.contractor.update({ where: { id: c.id }, data });
          run.inc("license_" + data.licenseStatus);
        } catch (e) {
          run.error("license " + (c.region || "?") + " " + c.name, e);
        }
      }
      if (isFile) {
        releaseLicenseIndex(key);
        global.gc?.();
        console.log("[ingest:licenses] " + key + ": done, index released, rss " + rss());
      }
      await run.checkpoint();
    }
    const summary = await refreshStatusesAndGates(prisma);
    await run.finish(run.errors.length ? "ok_with_errors" : "ok", { verified: summary.verified, cities: summary.cities });
  } catch (e) {
    run.error("fatal", e);
    await run.finish("failed");
    process.exitCode = 1;
  } finally {
    await prisma.$disconnect();
  }
}

if (process.env.GOK_INGEST_CHILD === "1") {
  await runJob();
} else {
  const heapMb = process.env.INGEST_HEAP_MB || "192";
  const child = spawn(process.execPath, ["--max-old-space-size=" + heapMb, "--max-semi-space-size=4", "--expose-gc", JOB], {
    stdio: "inherit",
    env: { ...process.env, GOK_INGEST_CHILD: "1", MALLOC_ARENA_MAX: process.env.MALLOC_ARENA_MAX || "2" },
  });
  for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => child.kill(sig));
  child.on("error", (e) => {
    console.error("[ingest:licenses] could not start the job: " + e.message);
    process.exit(1);
  });
  child.on("exit", async (code, signal) => {
    if (signal) console.error("[ingest:licenses] job process ended by " + signal);
    // Tell IndexNow about pages whose license checks or gates changed. Off outside Render; never fails the job.
    try {
      const { runIndexNowAfterJob } = await import("../indexnow-sync.mjs");
      await runIndexNowAfterJob("licenses");
    } catch (e) {
      console.error("[indexnow] licenses: " + (e?.message || e));
    }
    process.exit(code ?? 137);
  });
}
