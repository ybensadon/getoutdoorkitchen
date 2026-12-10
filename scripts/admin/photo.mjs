#!/usr/bin/env node
// Editor CLI for photos. Nothing renders until approved here.
//   node scripts/admin/photo.mjs slots                       slots and their status
//   node scripts/admin/photo.mjs list <slot>                 candidates (open the page URL to view and check the license)
//   node scripts/admin/photo.mjs approve <id> --by "Name" [--alt "Alt text"]   one approved photo per slot
//   node scripts/admin/photo.mjs reject <id> --by "Name" [--note "why"]
//   node scripts/admin/photo.mjs unapprove <id>
// After approving, the next gok-ingest-photos run fires Unsplash's download endpoint or stores the
// Pixabay copy; the photo appears only after that (and within 15 minutes of cache revalidation).
import { requireDatabase } from "../lib/db.mjs";
import { photoSlots } from "../ingest/photos.mjs";

const [cmd, arg, ...rest] = process.argv.slice(2);
const f = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) f[rest[i].slice(2)] = rest[++i];
const prisma = requireDatabase("admin");
try {
  if (cmd === "slots") {
    for (const { slot } of photoSlots()) {
      const rows = await prisma.photo.findMany({ where: { slot }, select: { approvedAt: true, rejectedAt: true, source: true, downloadTrackedAt: true, asset: { select: { photoId: true } } } });
      const a = rows.find((r) => r.approvedAt);
      const live = a && (a.source === "unsplash" ? !!a.downloadTrackedAt : a.source === "pixabay" ? !!a.asset : true);
      console.log(slot.padEnd(40), a ? (live ? "approved, live" : "approved, waiting for photos job") : rows.filter((r) => !r.rejectedAt).length + " candidates");
    }
  } else if (cmd === "list") {
    const rows = await prisma.photo.findMany({ where: { slot: arg }, orderBy: { fetchedAt: "asc" } });
    for (const p of rows) {
      console.log(p.id, p.source, p.approvedAt ? "APPROVED" : p.rejectedAt ? "rejected" : "candidate", p.width + "x" + p.height);
      console.log("   by " + p.photographer + " · " + p.licenseText + " · page: " + p.sourceUrl);
      if (p.alt) console.log("   alt: " + p.alt);
    }
  } else if (cmd === "approve") {
    if (!f.by) throw new Error("--by is required");
    const p = await prisma.photo.findUniqueOrThrow({ where: { id: arg } });
    if (p.slot) await prisma.photo.updateMany({ where: { slot: p.slot, id: { not: p.id }, approvedAt: { not: null } }, data: { approvedAt: null, approvedBy: null } });
    await prisma.photo.update({ where: { id: p.id }, data: { approvedAt: new Date(), approvedBy: f.by, rejectedAt: null, ...(f.alt ? { alt: f.alt } : {}) } });
    console.log("approved " + p.id + " for " + p.slot);
  } else if (cmd === "reject") {
    if (!f.by) throw new Error("--by is required");
    await prisma.photo.update({ where: { id: arg }, data: { rejectedAt: new Date(), approvedAt: null, approvedBy: f.by, reviewNote: f.note || null } });
    console.log("rejected " + arg);
  } else if (cmd === "unapprove") {
    await prisma.photo.update({ where: { id: arg }, data: { approvedAt: null, approvedBy: null } });
    console.log("unapproved " + arg);
  } else {
    console.log("usage: photo.mjs slots | list <slot> | approve <id> --by Name [--alt text] | reject <id> --by Name [--note text] | unapprove <id>");
    process.exitCode = cmd ? 1 : 0;
  }
} catch (err) {
  console.error(String(err?.message || err));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
