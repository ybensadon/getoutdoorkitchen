#!/usr/bin/env node
// IndexNow sync for the cron jobs (and manual runs). Fetches the live sitemap, diffs it (URL + lastmod,
// indexable pages only) against the IndexNowSnapshot table, and submits only new, changed or removed URLs.
// Same logic as the web server's startup sync (src/lib/indexnow-sync.ts).
//
// Runs only on Render, or when INDEXNOW_AUTO=1 / INDEXNOW_ENABLED=1 is set. INDEXNOW_DISABLE=1 or
// INDEXNOW_ENABLED=0 turns it off. Local runs and tests never ping.
//
// Usage:
//   node scripts/indexnow-sync.mjs              sync now (gated as above)
//   node scripts/indexnow-sync.mjs --dry-run    fetch the sitemap and print what would be pinged; no POST, no write
//   npm run indexnow -- [--dry-run] <url-or-path> [...]   submit specific URLs (manual; still gated unless --dry-run)
import { pathToFileURL } from "node:url";
// The shared IndexNow code lives in src/lib/*.ts and uses extensionless relative imports, which plain node
// cannot resolve. Load it after registering a small resolve hook that adds ".ts" to those imports.
import { registerHooks } from "node:module";
import fs from "node:fs";

registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\.[a-z]+$/i.test(specifier) && context.parentURL?.startsWith("file:")) {
      const candidate = new URL(specifier + ".ts", context.parentURL);
      if (fs.existsSync(candidate)) return nextResolve(candidate.href, context);
    }
    return nextResolve(specifier, context);
  },
});

const {
  canonicalizeUrlList,
  diffIndexNowUrls,
  INDEXNOW_BASE_URL,
  indexNowKeyLocation,
  parseSitemapXml,
  shouldRunFromCron,
  submitIndexNow,
} = await import("../src/lib/indexnow.ts");
const { dbIndexNowParts, singleConnectionUrl, syncIndexNow, waitUntilIndexNowKeyLive, withCalculatorStamp } = await import("../src/lib/indexnow-sync.ts");

const SITEMAP_URL = INDEXNOW_BASE_URL + "/sitemap.xml";

async function fetchSitemap(fetchFn = globalThis.fetch) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20_000);
  try {
    const res = await fetchFn(SITEMAP_URL, { headers: { accept: "application/xml" }, signal: controller.signal, cache: "no-store" });
    if (!res.ok) throw new Error("sitemap HTTP " + res.status);
    return parseSitemapXml(await res.text());
  } finally {
    clearTimeout(timer);
  }
}

/** Sync after a cron job. Never throws and never changes the job's exit code. */
export async function runIndexNowAfterJob(job, { prisma } = {}) {
  if (!shouldRunFromCron()) {
    console.log(`[indexnow] ${job}: off (runs only on Render; INDEXNOW_DISABLE=1 or INDEXNOW_ENABLED=0 also turns it off)`);
    return { skipped: "disabled" };
  }
  if (!process.env.DATABASE_URL) {
    console.log(`[indexnow] ${job}: no DATABASE_URL; skipping`);
    return { skipped: "no-database" };
  }
  let own = null;
  try {
    if (!prisma) {
      const { PrismaClient } = await import("@prisma/client");
      // One connection, so the session advisory lock is released on the same connection that took it.
      own = new PrismaClient({ datasources: { db: { url: singleConnectionUrl(process.env.DATABASE_URL) } } });
      prisma = own;
    }
    const parts = dbIndexNowParts(prisma);
    return await syncIndexNow({
      loadSitemap: async () => withCalculatorStamp(await fetchSitemap(), await parts.priceCheckedAt()),
      loadSnapshot: parts.loadSnapshot,
      saveSnapshot: parts.saveSnapshot,
      tryLock: parts.tryLock,
      unlock: parts.unlock,
      submit: (urls) => submitIndexNow(urls),
      // Cron jobs run while the site is live, so a few checks of the key file are enough.
      waitUntilKeyLive: () => waitUntilIndexNowKeyLive({ attempts: 3, delayMs: 10_000 }),
      log: (m) => console.log(`[indexnow] ${job}: ${m}`),
    });
  } catch (err) {
    console.error(`[indexnow] ${job}: sync failed: ${err?.message || err}`);
    return { skipped: "error" };
  } finally {
    if (own) await own.$disconnect().catch(() => {});
  }
}

async function dryRun() {
  const entries = await fetchSitemap();
  let previous = null;
  let prisma = null;
  if (process.env.DATABASE_URL) {
    try {
      const { PrismaClient } = await import("@prisma/client");
      prisma = new PrismaClient();
      const parts = dbIndexNowParts(prisma);
      previous = await parts.loadSnapshot();
      entries.splice(0, entries.length, ...withCalculatorStamp(entries, await parts.priceCheckedAt()));
    } catch (err) {
      console.log("[indexnow] dry-run: could not read the snapshot (" + (err?.message || err) + "); treating as a first run");
    } finally {
      if (prisma) await prisma.$disconnect().catch(() => {});
    }
  }
  const diff = diffIndexNowUrls(entries, previous);
  process.stdout.write(`keyLocation: ${indexNowKeyLocation()}\n`);
  process.stdout.write(`sitemap URLs: ${entries.length}; ${diff.firstRun ? "first run (seed list)" : "diff against stored snapshot"}\n`);
  for (const url of diff.toPing) process.stdout.write(`${url}\n`);
  process.stdout.write(`dry-run: ${diff.toPing.length} URL(s) would be submitted; nothing sent, nothing written\n`);
}

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) {
    process.stdout.write(
      "Usage:\n  node scripts/indexnow-sync.mjs [--dry-run]\n  node scripts/indexnow-sync.mjs [--dry-run] <url-or-path> [...]\n",
    );
    return;
  }
  const dry = args.includes("--dry-run");
  const inputs = args.filter((a) => !a.startsWith("--"));
  if (inputs.length > 0) {
    const urlList = canonicalizeUrlList(inputs);
    if (urlList.length === 0) {
      console.error("[indexnow] no valid getoutdoorkitchen.com URLs to submit");
      process.exitCode = 1;
      return;
    }
    process.stdout.write(`keyLocation: ${indexNowKeyLocation()}\n`);
    for (const url of urlList) process.stdout.write(`${url}\n`);
    if (dry) {
      process.stdout.write(`dry-run: ${urlList.length} URL(s), nothing submitted\n`);
      return;
    }
    if (!shouldRunFromCron()) {
      console.error("[indexnow] off: manual submits run only on Render or with INDEXNOW_AUTO=1 / INDEXNOW_ENABLED=1 (and not with INDEXNOW_DISABLE=1 / INDEXNOW_ENABLED=0)");
      process.exitCode = 1;
      return;
    }
    const result = await submitIndexNow(urlList);
    if (!result.ok) process.exitCode = 1;
    else process.stdout.write(`submitted ${result.submitted} URL(s), HTTP ${result.status ?? "ok"}\n`);
    return;
  }
  if (dry) {
    await dryRun();
    return;
  }
  await runIndexNowAfterJob("manual");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error("[indexnow]", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  });
}
