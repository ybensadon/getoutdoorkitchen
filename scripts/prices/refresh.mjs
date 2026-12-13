#!/usr/bin/env node
// Monthly calculator price refresh. Rechecks every product page behind src/content/prices.json, rebuilds each range
// from what it finds, and saves the result to the PriceSnapshot table, which the calculator reads (with the JSON
// file as the fallback). Runs from the existing gok-ingest-recipes-support cron (Sundays); it does real work only
// when the last refresh is 28+ days old, so it runs about once a month.
//
// Rules: a page that can't be fetched (robots.txt, 403, timeout, no price on it) keeps its last good price and date;
// a new price more than 60% away from the last good one is treated as a wrong match and ignored; an entry whose
// oldest price is more than 90 days old is flagged stale (shown as "older" on the sources list). After three
// blocked or failed fetches in a row from one site, the rest of that site's pages are skipped for this run.
// Wages: BLS publishes OEWS once a year; the job checks whether the next release is out and logs it (rebuild with
// scripts/prices/build-wages.py). Nothing here invents a price: entries with fewer than three found products keep
// their last good range.
//
// Usage: node scripts/prices/refresh.mjs [--dry-run] [--force] [--write-file]
//   --write-file  also rewrites src/content/prices.json (for a local run that is then committed)
//   PRICES_FORCE=1 is the same as --force (ignore the 28-day gate).
import fs from "node:fs";
import { pathToFileURL } from "node:url";
import { politeFetch, rawFetch, mapLimit } from "../lib/http.mjs";
import { recompute, extractPagePrices, shopifyJsonUrl, shopifyPrices, closest, acceptPrice, nextOewsUrl, mergeSnapshot } from "./refresh-lib.mjs";

const FILE = new URL("../../src/content/prices.json", import.meta.url);
const MIN_DAYS_BETWEEN = 28;

async function fetchPrice(sample, hostFails) {
  const host = new URL(sample.url).host;
  if ((hostFails.get(host) || 0) >= 3) return { ok: false, why: "site skipped" };
  const fail = (why) => {
    hostFails.set(host, (hostFails.get(host) || 0) + 1);
    return { ok: false, why };
  };
  try {
    const sj = shopifyJsonUrl(sample.url);
    let prices = [];
    if (sj) {
      const r = await politeFetch(sj, { accept: "application/json" });
      if (r.blocked) return fail(r.blocked);
      if (r.status === 200) {
        try {
          prices = shopifyPrices(JSON.parse(r.text()));
        } catch {
          prices = [];
        }
      }
    }
    if (!prices.length) {
      const r = await politeFetch(sample.url);
      if (r.blocked) return fail(r.blocked);
      if (r.status !== 200) return fail("http " + r.status);
      prices = extractPagePrices(r.text());
    }
    const next = closest(prices, sample.price);
    if (next == null) return fail("no price on page");
    hostFails.set(host, 0);
    if (!acceptPrice(sample.price, next)) return { ok: false, why: "price jump " + sample.price + " -> " + next };
    return { ok: true, price: next };
  } catch (err) {
    return fail(String(err?.message || err).slice(0, 80));
  }
}

/** Refresh a price file object in memory. Returns { data, counts }. */
export async function refreshData(data, { log = console.log, now = new Date() } = {}) {
  const day = now.toISOString().slice(0, 10);
  const hostFails = new Map();
  const counts = { samples: 0, updated: 0, unchanged: 0, failed: 0, jumps: 0, stale: 0 };
  const groups = [data.items, data.materials];
  const jobs = [];
  for (const g of groups) for (const [id, e] of Object.entries(g)) for (const s of e.samples) jobs.push({ id, s });
  // Spread hosts out so the per-host politeness delay doesn't serialize the whole run.
  jobs.sort((a, b) => a.s.url.localeCompare(b.s.url));
  await mapLimit(jobs, 6, async ({ s }) => {
    counts.samples++;
    const r = await fetchPrice(s, hostFails);
    if (r.ok) {
      if (r.price !== s.price) counts.updated++;
      else counts.unchanged++;
      s.price = r.price;
      s.checkedAt = day;
    } else if (/^price jump/.test(r.why)) counts.jumps++;
    else counts.failed++;
  });
  for (const g of groups) for (const id of Object.keys(g)) {
    g[id] = recompute(g[id], now, data.staleAfterDays || 90);
    if (g[id].stale) counts.stale++;
  }

  // Labor sources: still published? Then they count as checked today.
  for (const k of ["masonry", "electrical"]) {
    const src = data.labor[k];
    try {
      const r = await politeFetch(src.sourceUrl, { maxBytes: 200_000 });
      if (!r.blocked && r.status === 200) src.checkedAt = day;
      else log("[prices] labor source not reachable (" + (r.blocked || r.status) + "): " + src.sourceUrl);
    } catch (err) {
      log("[prices] labor source check failed: " + String(err?.message || err).slice(0, 80));
    }
  }

  // Wages: is the next OEWS release out? (BLS asks automated clients to identify themselves; our user agent does.)
  const next = nextOewsUrl(data.wages.release);
  if (next) {
    try {
      const r = await rawFetch(next, { method: "HEAD", maxBytes: 0 });
      // A missing file redirects to the OEWS home page (200 text/html), so only a real zip counts.
      if (r.status === 200 && /zip/i.test(r.contentType) && /\.zip$/i.test(new URL(r.url).pathname)) {
        data.wages.newerRelease = next;
        log("[prices] a newer BLS OEWS release is out (" + next + "); rebuild wages with scripts/prices/build-wages.py");
      } else {
        data.wages.newerRelease = null;
        data.wages.checkedAt = day;
      }
    } catch (err) {
      log("[prices] OEWS release check failed: " + String(err?.message || err).slice(0, 80));
    }
  }
  data.checkedAt = day;
  return { data, counts };
}

export async function runPriceRefresh({ dryRun = false, force = false, writeFile = false, log = console.log } = {}) {
  const file = JSON.parse(fs.readFileSync(FILE, "utf8"));
  let prisma = null;
  if (process.env.DATABASE_URL && !dryRun) {
    const { requireDatabase } = await import("../lib/db.mjs");
    prisma = requireDatabase("prices");
  }
  let run = null;
  try {
    let current = file;
    if (prisma) {
      const row = await prisma.priceSnapshot.findUnique({ where: { id: "current" } });
      if (row && !force && Date.now() - row.updatedAt.getTime() < MIN_DAYS_BETWEEN * 86_400_000) {
        log("[prices] last refresh " + row.updatedAt.toISOString().slice(0, 10) + "; next one after " + MIN_DAYS_BETWEEN + " days. Skipping.");
        return { skipped: true };
      }
      current = mergeSnapshot(row?.data, file);
      const { startRun } = await import("../lib/db.mjs");
      run = await startRun(prisma, "prices");
    } else if (!dryRun && !writeFile) {
      log("[prices] DATABASE_URL is not set; nothing to save (use --dry-run or --write-file locally).");
      return { skipped: true };
    }
    const { data, counts } = await refreshData(structuredClone(current), { log });
    log("[prices] " + JSON.stringify(counts));
    if (prisma) {
      await prisma.priceSnapshot.upsert({
        where: { id: "current" },
        update: { data, checkedAt: new Date(data.checkedAt + "T00:00:00Z"), stale: counts.stale, failed: counts.failed },
        create: { id: "current", data, checkedAt: new Date(data.checkedAt + "T00:00:00Z"), stale: counts.stale, failed: counts.failed },
      });
      if (run) {
        for (const [k, v] of Object.entries(counts)) run.inc(k, v);
        await run.finish("ok");
      }
    }
    if (writeFile && !dryRun) fs.writeFileSync(FILE, JSON.stringify(data, null, 1) + "\n");
    return { counts };
  } catch (err) {
    if (run) await run.finish("failed").catch(() => {});
    throw err;
  } finally {
    if (prisma) await prisma.$disconnect();
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2);
  runPriceRefresh({ dryRun: a.includes("--dry-run"), force: a.includes("--force") || process.env.PRICES_FORCE === "1", writeFile: a.includes("--write-file") }).catch((err) => {
    console.error("[prices] failed:", String(err?.message || err));
    process.exitCode = 1;
  });
}
