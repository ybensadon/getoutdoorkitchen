#!/usr/bin/env node
// CI check: no design-mock placeholders ship in the app (design handoff, PLACEHOLDERS.md global rule 1).
//
// Scans the app's source (src/, public/) for text that only exists in the static design mocks, plus
// claims the owner has not approved. With --built it also scans the build output (.next/server/app)
// and fails if that folder is missing, so run it after `npm run build`.
//
// Not scanned: tests/ (their fixtures may contain fake phone numbers), scripts/, and the mocks folder.
// Run: node scripts/check-placeholders.mjs [--built]

import { readdirSync, readFileSync, statSync, existsSync } from "node:fs";
import { join, relative, extname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(fileURLToPath(new URL(".", import.meta.url)), "..");
const TEXT_EXT = new Set([".ts", ".tsx", ".js", ".mjs", ".css", ".json", ".html", ".md", ".txt", ".xml", ".svg", ".rsc", ".body", ".meta"]);

/** [label, pattern] */
export const RULES = [
  ["data-placeholder attribute", /data-placeholder\s*=/],
  ["mock contractor name", /Sample Contractor/i],
  ["mock phone number (555-01xx)", /555-01/],
  ["mock listing tag", /Example listing/i],
  ["mock map label", /Map placeholder/i],
  ["mock illustration label", /Illustration placeholder/i],
  ["mock footer line", /Design mock\b/i],
  ["dead link href=\"#\"", /href=\{?["']#["']\}?/],
  ["ranking-for-sale claim (not decided by the owner)", /pay-to-rank|never for sale|no paid ranking|earned, not bought/i],
  ["retailer mention", /BBQGuys/i],
  ["human-tested / hand-written claim", /human-tested|hand-written|handwritten/i],
];

function* walk(dir) {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    const st = statSync(p);
    if (st.isDirectory()) yield* walk(p);
    else if (TEXT_EXT.has(extname(name)) && st.size < 2_000_000) yield p;
  }
}

/** Returns [{ file, line, rule, text }] for every hit in the given text. */
export function scanText(file, text, rules = RULES) {
  const hits = [];
  text.split("\n").forEach((line, i) => {
    for (const [rule, re] of rules) if (re.test(line)) hits.push({ file, line: i + 1, rule, text: line.trim().slice(0, 140) });
  });
  return hits;
}

export function scan({ built = false, root = ROOT } = {}) {
  const dirs = [join(root, "src"), join(root, "public")];
  if (built) {
    const out = join(root, ".next", "server", "app");
    if (!existsSync(out)) throw new Error("--built needs a build: .next/server/app is missing. Run npm run build first.");
    dirs.push(out);
  }
  const hits = [];
  for (const d of dirs) for (const f of walk(d)) hits.push(...scanText(relative(root, f), readFileSync(f, "utf8")));
  return hits;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const hits = scan({ built: process.argv.includes("--built") });
  if (hits.length) {
    console.error("Placeholder check failed:");
    for (const h of hits) console.error(`  ${h.file}:${h.line}  [${h.rule}]  ${h.text}`);
    process.exit(1);
  }
  console.log("Placeholder check passed: no mock strings, data-placeholder tags or dead # links.");
}
