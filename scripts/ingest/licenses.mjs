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
import { requireDatabase, startRun, cityFilter } from "../lib/db.mjs";
import { checkLicense, licensingFor, prepareLicenseChecks } from "../lib/licenses.mjs";
import { evidenceItems, refreshStatusesAndGates } from "../lib/status.mjs";
import { mapLimit } from "../lib/http.mjs";

const JOB = "licenses";
const RECHECK_DAYS = Number(process.env.INGEST_LICENSE_RECHECK_DAYS || 25);
const MAX_CHECKS = Number(process.env.INGEST_MAX_LICENSE_CHECKS || 2000);

async function main() {
  const prisma = requireDatabase(JOB);
  const run = await startRun(prisma, JOB);
  try {
    const only = cityFilter();
    const cityIds = only ? (await prisma.city.findMany({ where: { slug: { in: [...only] } } })).map((c) => c.id) : null;
    const cutoff = new Date(Date.now() - RECHECK_DAYS * 86_400_000);
    const rows = await prisma.contractor.findMany({
      where: {
        status: { not: "hidden" },
        ...(cityIds ? { cities: { some: { cityId: { in: cityIds } } } } : {}),
        OR: [{ licenseCheckedAt: null }, { licenseCheckedAt: { lt: cutoff } }],
      },
      include: { cities: { include: { city: true } } },
      orderBy: [{ licenseCheckedAt: { sort: "asc", nulls: "first" } }],
    });
    // Only contractors with website evidence need a license check.
    const due = rows.filter((c) => evidenceItems(c).length).slice(0, MAX_CHECKS);
    run.inc("due", due.length);
    // Download and index the state files (California, Florida) once, before any check.
    const fileCounts = await prepareLicenseChecks(due.map((c) => ({ ...c, region: c.region || c.cities[0]?.city.state || null })));
    for (const [k, v] of Object.entries(fileCounts)) run.inc(k, v);
    // One worker per board keeps each board at our per-host rate limit.
    const byAdapter = new Map();
    for (const c of due) {
      const region = c.region || c.cities[0]?.city.state || null;
      const key = licensingFor(region).adapter || licensingFor(region).model;
      if (!byAdapter.has(key)) byAdapter.set(key, []);
      byAdapter.get(key).push({ ...c, region });
    }
    await mapLimit([...byAdapter.values()], 4, async (list) => {
      for (const c of list) {
        try {
          const data = await checkLicense(c);
          await prisma.contractor.update({ where: { id: c.id }, data });
          run.inc("license_" + data.licenseStatus);
        } catch (e) {
          run.error("license " + (c.region || "?") + " " + c.name, e);
        }
      }
    });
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

main();
