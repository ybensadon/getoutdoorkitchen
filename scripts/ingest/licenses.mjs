// Cron: gok-ingest-licenses (weekly, after the contractors job).
// Checks each contractor that has outdoor-kitchen evidence against its state's public license
// source (see scripts/lib/licenses.mjs for adapters and states that block automated access),
// stores status, number, board name, classification, dates and the check date, then recomputes
// verification, ranks and the city gate. Idempotent. Env: DATABASE_URL (required),
// INGEST_CITIES, INGEST_LICENSE_RECHECK_DAYS (default 30), INGEST_MAX_LICENSE_CHECKS (default 2000),
// CSLB_MASTER_CSV (optional path/URL to the CSLB License Master CSV for California).
import { requireDatabase, startRun, cityFilter } from "../lib/db.mjs";
import { checkLicense, licensingFor } from "../lib/licenses.mjs";
import { evidenceItems, refreshStatusesAndGates } from "../lib/status.mjs";
import { mapLimit } from "../lib/http.mjs";

const JOB = "licenses";
const RECHECK_DAYS = Number(process.env.INGEST_LICENSE_RECHECK_DAYS || 30);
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
