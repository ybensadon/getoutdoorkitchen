#!/usr/bin/env node
// Admin CLI for city pages. Cities publish automatically: 3+ qualifying builders render the page,
// 5+ with current website checks make it indexable, and the write-up is generated from real data.
// Use this to look, to hide a city, or to override the write-up. Run with DATABASE_URL pointing at
// the database (Render: the database's External URL, from a trusted machine).
//
//   node scripts/admin/city.mjs status [slug]             builders, state of the gate and why for all cities or one
//   node scripts/admin/city.mjs list <slug> [--all]       builders for a city, with evidence and license
//   node scripts/admin/city.mjs hide <slug> [--note "why"]   unpublish: the city URL returns 404 until unhidden
//   node scripts/admin/city.mjs unhide <slug>             back to the automatic rules
//   node scripts/admin/city.mjs set-text <slug> <file>    optional: replace the generated write-up with your own text
//   node scripts/admin/city.mjs clear-text <slug>         go back to the generated write-up
//   node scripts/admin/city.mjs add-fact <slug> --text "..." --source-name "..." --source-url https://... [--checked YYYY-MM-DD]
//   node scripts/admin/city.mjs clear-facts <slug>
import { readFileSync } from "node:fs";
import { requireDatabase } from "../lib/db.mjs";
import { refreshStatusesAndGates, countWords } from "../lib/status.mjs";

function flags(args) {
  const out = {};
  for (let i = 0; i < args.length; i++) if (args[i].startsWith("--")) out[args[i].slice(2)] = args[++i];
  return out;
}

const [cmd, slug, ...rest] = process.argv.slice(2);
const prisma = requireDatabase("admin");

async function city(s) {
  const c = await prisma.city.findUnique({ where: { slug: s } });
  if (!c) throw new Error("unknown city " + s);
  return c;
}

try {
  if (cmd === "status") {
    const cities = await prisma.city.findMany({ where: slug ? { slug } : {}, orderBy: { slug: "asc" }, include: { contractors: { include: { contractor: { select: { status: true } } } } } });
    for (const c of cities) {
      const verified = c.contractors.filter((l) => l.contractor.status === "verified").length;
      console.log([c.slug.padEnd(22), "builders=" + String(verified).padStart(3), c.hiddenAt ? "HIDDEN" : verified < 3 ? "404" : (c.gateReasons || []).length ? "noindex: " + c.gateReasons.join("; ") : "indexable", c.cityText ? "(own text)" : ""].join("  "));
    }
  } else if (cmd === "list") {
    const c = await city(slug);
    const links = await prisma.contractorCity.findMany({ where: { cityId: c.id }, include: { contractor: true }, orderBy: { rank: "asc" } });
    for (const { contractor: k, rank, distanceKm } of links.filter((l) => l.contractor.status !== "candidate" || rest.includes("--all"))) {
      console.log("#" + rank, k.status, k.name, "|", k.website, "|", (distanceKm ?? 0).toFixed(1) + " km");
      console.log("   license:", k.licenseStatus, k.licenseNumber || "", k.licenseUrl || "", k.licenseCheckedAt?.toISOString().slice(0, 10) || "");
      for (const e of Array.isArray(k.evidenceJson) ? k.evidenceJson : []) console.log("   evidence:", e.url, e.checkedAt?.slice?.(0, 10) || "");
      console.log("   id:", k.id);
    }
  } else if (cmd === "set-text") {
    const c = await city(slug);
    const text = readFileSync(rest[0], "utf8").replace(/\r\n/g, "\n").trim();
    await prisma.city.update({ where: { id: c.id }, data: { cityText: text } });
    console.log("saved " + countWords(text) + " words for " + slug);
  } else if (cmd === "add-fact") {
    const c = await city(slug);
    const f = flags(rest);
    if (!f.text || !/^https?:\/\//.test(f["source-url"] || "")) throw new Error("--text and an http(s) --source-url are required");
    const facts = Array.isArray(c.localFactsJson) ? c.localFactsJson : [];
    facts.push({ text: f.text, sourceName: f["source-name"] || new URL(f["source-url"]).hostname, sourceUrl: f["source-url"], checkedAt: f.checked || new Date().toISOString().slice(0, 10) });
    await prisma.city.update({ where: { id: c.id }, data: { localFactsJson: facts } });
    console.log(slug + " now has " + facts.length + " facts");
  } else if (cmd === "clear-facts") {
    const c = await city(slug);
    await prisma.city.update({ where: { id: c.id }, data: { localFactsJson: [] } });
  } else if (cmd === "hide") {
    const c = await city(slug);
    await prisma.city.update({ where: { id: c.id }, data: { hiddenAt: new Date(), hiddenNote: flags(rest).note || null } });
    console.log("hidden " + slug + " (404 until unhidden)");
  } else if (cmd === "unhide") {
    const c = await city(slug);
    await prisma.city.update({ where: { id: c.id }, data: { hiddenAt: null, hiddenNote: null } });
    console.log("unhidden " + slug);
  } else if (cmd === "clear-text") {
    const c = await city(slug);
    await prisma.city.update({ where: { id: c.id }, data: { cityText: null } });
    console.log("cleared own text for " + slug + "; the generated write-up shows again");
  } else {
    console.log(readFileSync(new URL(import.meta.url), "utf8").split("\n").filter((l) => l.startsWith("//")).join("\n"));
    process.exit(cmd ? 1 : 0);
  }
  if (["set-text", "clear-text", "add-fact", "clear-facts", "hide", "unhide"].includes(cmd)) await refreshStatusesAndGates(prisma, () => {});
  if (cmd !== "status" && cmd !== "list") console.log("Pages update within 15 minutes (cache revalidation).");
} catch (err) {
  console.error(String(err?.message || err));
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
