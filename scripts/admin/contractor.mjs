#!/usr/bin/env node
// Editor CLI for single builders.
//   node scripts/admin/contractor.mjs show <id|domain>
// Builders are published automatically when their own website shows outdoor kitchen work; use this to
// look at one or to hide one. Run with DATABASE_URL pointing at the database. Pages update within 15 minutes.
//   node scripts/admin/contractor.mjs hide <id|domain> [--by "Name"] [--note "why"]   unpublished; the jobs never bring it back until unhidden
//   node scripts/admin/contractor.mjs unhide <id|domain> [--by "Name"]   back to the automatic rules
//   node scripts/admin/contractor.mjs recheck <id|domain>   clears check dates so the next cron runs re-check it
import { requireDatabase } from "../lib/db.mjs";
import { refreshStatusesAndGates, verification } from "../lib/status.mjs";

const [cmd, key, ...rest] = process.argv.slice(2);
const f = {};
for (let i = 0; i < rest.length; i++) if (rest[i].startsWith("--")) f[rest[i].slice(2)] = rest[++i];
const prisma = requireDatabase("admin");
try {
  if (!cmd || !key) throw new Error("usage: contractor.mjs show|hide|unhide|recheck <id|domain> [--by Name] [--note text]");
  const c = (await prisma.contractor.findUnique({ where: { id: key } })) || (await prisma.contractor.findFirst({ where: { domain: key.toLowerCase().replace(/^www\./, "") } }));
  if (!c) throw new Error("not found: " + key);
  if (cmd === "show") {
    const { evidenceJson, ...rest2 } = c;
    console.log(JSON.stringify({ ...rest2, evidence: evidenceJson }, null, 2));
  } else if (cmd === "hide") {
    await prisma.contractor.update({ where: { id: c.id }, data: { status: "hidden", reviewedBy: f.by || "admin", reviewedAt: new Date(), editorNote: f.note || c.editorNote } });
  } else if (cmd === "unhide") {
    const next = verification({ ...c, status: "candidate" }).status;
    await prisma.contractor.update({ where: { id: c.id }, data: { status: next, reviewedBy: f.by || "admin", reviewedAt: new Date() } });
  } else if (cmd === "recheck") {
    await prisma.contractor.update({ where: { id: c.id }, data: { evidenceCheckedAt: null, licenseCheckedAt: null } });
  } else throw new Error("unknown command " + cmd);
  if (cmd !== "show") {
    await refreshStatusesAndGates(prisma, () => {});
    console.log(cmd + " " + c.name + " (" + c.id + ")");
  }
} catch (err) {
  console.error(String(err?.message || err));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
