#!/usr/bin/env node
// One-off data fix (Dec 12, 2026): hide city links whose builder's stored address/location (often a chain head
// office kept by the domain/phone merge) does not belong to that city, e.g. "System Pavers, San Rafael, CA" on
// /contractors/portland-or. Uses the same guard as the ingest refresh (scripts/lib/mismatch.mjs via
// refreshStatusesAndGates), so it is idempotent: a second run changes nothing. Nothing is deleted; links are
// marked with ContractorCity.excludedReason, statuses, ranks and city gates are recomputed.
//
// Run AFTER the 0006_city_link_mismatch migration is applied (the web deploy runs prisma migrate deploy).
//   node scripts/admin/fix-city-mismatches.mjs            dry run: prints what would change, writes nothing
//   node scripts/admin/fix-city-mismatches.mjs --apply    writes the flags and recomputes ranks and gates
import { requireDatabase } from "../lib/db.mjs";
import { linkMismatch } from "../lib/mismatch.mjs";
import { refreshStatusesAndGates, verification, gate, isFresh } from "../lib/status.mjs";

const apply = process.argv.includes("--apply");
const prisma = requireDatabase("fix-city-mismatches");
const log = (...a) => console.log("[fix-city-mismatches]", ...a);

try {
  const now = new Date();
  const cities = await prisma.city.findMany({ orderBy: { slug: "asc" } });
  const changes = [];
  const before = {};
  const after = {};
  for (const city of cities) {
    const links = await prisma.contractorCity.findMany({ where: { cityId: city.id }, include: { contractor: true } });
    let b = 0;
    let a = 0;
    for (const l of links) {
      const reason = linkMismatch(l.contractor, city);
      if ((l.excludedReason ?? null) !== reason) changes.push({ city: city.slug, name: l.contractor.name, status: l.contractor.status, from: l.excludedReason ?? null, to: reason });
      const verified = verification(l.contractor).status === "verified";
      if (verified && !l.excludedReason) b++;
      if (verified && !reason) a++;
    }
    before[city.slug] = b;
    after[city.slug] = a;
  }
  log(apply ? "APPLY" : "DRY RUN", "-", changes.length, "link(s) to change");
  for (const c of changes) log((c.to ? "exclude " : "restore ") + c.city + " | " + c.name + " (" + c.status + ")" + (c.to ? " | " + c.to : " | was: " + c.from));

  if (apply) {
    const summary = await refreshStatusesAndGates(prisma, (m) => log(m));
    log("refresh done", JSON.stringify(summary));
    const flagged = await prisma.contractorCity.count({ where: { excludedReason: { not: null } } });
    log("links flagged in total:", flagged);
  }

  const disp = (n, hidden) => gate({ verifiedContractors: n, dataFresh: true, hidden }).disposition;
  log("city counts (verified, shown links; gate ignores freshness here):");
  for (const city of cities) {
    const b = before[city.slug];
    const a = after[city.slug];
    if (b === a) continue;
    log("  " + city.slug + ": " + b + " -> " + a + "  gate " + disp(b, !!city.hiddenAt) + " -> " + disp(a, !!city.hiddenAt));
  }
  void isFresh;
  void now;
} catch (err) {
  console.error("[fix-city-mismatches] failed: " + (err?.message || err));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
