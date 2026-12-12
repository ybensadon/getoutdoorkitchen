// Run the status refresh on its own: publishes builders whose website evidence is already stored, re-ranks each
// city and recomputes every city gate. No crawling and no discovery; safe to run any time (it also runs at the
// end of every contractors run). Usage: node scripts/ingest/refresh-statuses.mjs
import { requireDatabase } from "../lib/db.mjs";
import { refreshStatusesAndGates } from "../lib/status.mjs";

const prisma = requireDatabase("refresh-statuses");
try {
  await refreshStatusesAndGates(prisma);
} catch (e) {
  console.error("[refresh-statuses] failed: " + (e?.message || e));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
