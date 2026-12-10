#!/usr/bin/env node
// Admin CLI for photos. Photos are approved automatically by rule (scripts/lib/photo-approval.mjs);
// use this only to look or to hide one. Run with DATABASE_URL pointing at the database.
//   node scripts/admin/photo.mjs slots                       slots and what is live in each
//   node scripts/admin/photo.mjs list <slot>                 candidates for a slot, with credit and decision
//   node scripts/admin/photo.mjs hide <id> [--by Name] [--note "why"]   unpublish; never approved again, slot takes the next candidate
//   node scripts/admin/photo.mjs unhide <id>                 lets the photos job consider it again
//   node scripts/admin/photo.mjs approve <id> [--by Name] [--alt "Alt text"]   optional override: approve a specific candidate
// Pages update within 15 minutes (cache revalidation).
import { requireDatabase } from "../lib/db.mjs";
import { photoSlots } from "../ingest/photos.mjs";

const [cmd, arg, ...rest] = process.argv.slice(2);
const f = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) f[rest[i].slice(2)] = rest[++i];
const by = f.by || "admin";
const prisma = requireDatabase("admin");
try {
  if (cmd === "slots") {
    for (const { slot } of photoSlots()) {
      const rows = await prisma.photo.findMany({ where: { slot }, select: { approvedAt: true, rejectedAt: true, source: true, downloadTrackedAt: true, asset: { select: { photoId: true } } } });
      const a = rows.find((r) => r.approvedAt && !r.rejectedAt);
      const live = a && (a.source === "unsplash" ? !!a.downloadTrackedAt : a.source === "pixabay" ? !!a.asset : true);
      console.log(slot.padEnd(40), a ? (live ? "approved, live" : "approved, waiting for the next photos job run") : rows.filter((r) => !r.rejectedAt).length + " candidates, " + rows.filter((r) => r.rejectedAt).length + " rejected");
    }
  } else if (cmd === "list") {
    const rows = await prisma.photo.findMany({ where: { slot: arg }, orderBy: { fetchedAt: "asc" } });
    for (const p of rows) {
      console.log(p.id, p.source, p.approvedAt && !p.rejectedAt ? "APPROVED (" + (p.approvedBy || "?") + ")" : p.rejectedAt ? "rejected" + (p.reviewNote ? " (" + p.reviewNote + ")" : "") : "candidate", p.width + "x" + p.height);
      console.log("   by " + p.photographer + " · " + p.licenseText + " · page: " + p.sourceUrl);
      if (p.alt) console.log("   alt: " + p.alt);
    }
  } else if (cmd === "hide" || cmd === "reject" || cmd === "unapprove") {
    await prisma.photo.update({ where: { id: arg }, data: { rejectedAt: new Date(), approvedAt: null, approvedBy: by, reviewNote: f.note ? "admin: " + f.note : "admin: hidden" } });
    console.log("hidden " + arg + ". The photos job fills the slot with the next candidate on its next run.");
  } else if (cmd === "unhide") {
    await prisma.photo.update({ where: { id: arg }, data: { rejectedAt: null, approvedAt: null, approvedBy: null, reviewNote: null } });
    console.log("unhidden " + arg + ". It is a candidate again.");
  } else if (cmd === "approve") {
    const p = await prisma.photo.findUniqueOrThrow({ where: { id: arg } });
    if (p.slot) await prisma.photo.updateMany({ where: { slot: p.slot, id: { not: p.id }, approvedAt: { not: null } }, data: { approvedAt: null, approvedBy: null } });
    await prisma.photo.update({ where: { id: p.id }, data: { approvedAt: new Date(), approvedBy: by, rejectedAt: null, ...(f.alt ? { alt: f.alt } : {}) } });
    console.log("approved " + p.id + " for " + p.slot);
  } else {
    console.log("usage: photo.mjs slots | list <slot> | hide <id> [--by Name] [--note text] | unhide <id> | approve <id> [--by Name] [--alt text]");
    process.exitCode = cmd ? 1 : 0;
  }
} catch (err) {
  console.error(String(err?.message || err));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
