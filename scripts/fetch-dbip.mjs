// Downloads DB-IP "IP to City Lite" and "IP to Country Lite" (CC BY 4.0, https://db-ip.com; free, no key).
// City Lite feeds the "builders near you" block. Country Lite is the small (~8 MB) file used to block visitors
// from configured countries (src/lib/geo-block.server.ts). City Lite is optional and is not always on the
// Render instance (a failed download never fails the build); Country Lite is required on Render so country
// lookup always works, and stays optional elsewhere so a local build without network still succeeds.
//
// Runs in the web service's build (npm run build), so every deploy ships the current month's files, and the
// server reruns the City Lite download in the background when that file is over 40 days old
// (src/lib/geo.server.ts). DB-IP publishes a new file on the 1st of each month; this tries the current month,
// then the previous one.
//
// Streams download -> gunzip -> temp file -> rename, so memory stays small and a failed download never
// replaces a good file. The footer credits DB-IP ("Location data by DB-IP"), as the license requires.
//
// Env: DBIP_MMDB_PATH (default data/geo/dbip-city-lite.mmdb), DBIP_COUNTRY_MMDB_PATH (default
// data/geo/dbip-country-lite.mmdb), DBIP_MAX_AGE_DAYS (25: a newer file is kept), DBIP_FORCE=1 (download
// anyway), DBIP_SKIP=1 (do nothing), DBIP_REQUIRED=1 (exit 1 if City Lite is missing after the try),
// DBIP_COUNTRY_REQUIRED=1 (exit 1 if Country Lite is missing; also implied when RENDER=true),
// DBIP_COUNTRY_ONLY=1 (skip City Lite).
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEST = process.env.DBIP_MMDB_PATH || path.join(ROOT, "data", "geo", "dbip-city-lite.mmdb");
const DEST_COUNTRY = process.env.DBIP_COUNTRY_MMDB_PATH || path.join(ROOT, "data", "geo", "dbip-country-lite.mmdb");
const MAX_AGE_DAYS = Number(process.env.DBIP_MAX_AGE_DAYS || 25);
const MARKER = Buffer.from([0xab, 0xcd, 0xef, ...Buffer.from("MaxMind.com", "ascii")]);
const log = (s) => console.log("[dbip] " + s);

/** "YYYY-MM" for this month and the one before, in UTC. */
export function candidateMonths(now = new Date()) {
  const ym = (d) => d.toISOString().slice(0, 7);
  const prev = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 1, 1));
  return [ym(now), ym(prev)];
}

/** A complete MaxMind DB file: big enough and with the metadata marker near its end. */
export function looksValid(file, minBytes = 10 * 1024 * 1024) {
  const size = fs.statSync(file).size;
  if (size < minBytes) return false;
  const len = Math.min(size, 128 * 1024);
  const buf = Buffer.alloc(len);
  const fd = fs.openSync(file, "r");
  try {
    fs.readSync(fd, buf, 0, len, size - len);
  } finally {
    fs.closeSync(fd);
  }
  return buf.lastIndexOf(MARKER) >= 0;
}

async function download(month, dest, kind, minBytes) {
  const url = "https://download.db-ip.com/free/dbip-" + kind + "-lite-" + month + ".mmdb.gz";
  const res = await fetch(url, { signal: AbortSignal.timeout(300_000) });
  if (!res.ok || !res.body) throw new Error("HTTP " + res.status + " for " + month);
  const tmp = dest + ".tmp-" + process.pid;
  try {
    await pipeline(Readable.fromWeb(res.body), createGunzip(), fs.createWriteStream(tmp));
    if (!looksValid(tmp, minBytes)) throw new Error("downloaded file for " + month + " is not a valid database");
    fs.renameSync(tmp, dest);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
  return url;
}

async function fetchOne({ dest, kind, minBytes, label, required, missingNote }) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  if (process.env.DBIP_FORCE !== "1" && fs.existsSync(dest)) {
    const ageDays = (Date.now() - fs.statSync(dest).mtimeMs) / 86_400_000;
    if (ageDays < MAX_AGE_DAYS && looksValid(dest, minBytes)) {
      log(label + " is " + ageDays.toFixed(1) + " days old; kept");
      return true;
    }
  }
  let lastError;
  for (const month of candidateMonths()) {
    try {
      const url = await download(month, dest, kind, minBytes);
      log("saved " + path.relative(ROOT, dest) + " from " + url + " (" + Math.round(fs.statSync(dest).size / 1048576) + " MB)");
      return true;
    } catch (e) {
      lastError = e;
      log("could not get " + kind + " " + month + ": " + (e?.message || e));
    }
  }
  const kept = fs.existsSync(dest) && looksValid(dest, minBytes);
  const msg = "no DB-IP " + label + " downloaded (" + (lastError?.message || "unknown error") + "); " + (kept ? "keeping the previous file" : missingNote);
  if (required && !kept) {
    console.error("[dbip] " + msg);
    process.exitCode = 1;
    return false;
  }
  log(msg);
  return kept;
}

async function main() {
  if (process.env.DBIP_SKIP === "1") return log("DBIP_SKIP=1; skipped");
  const countryRequired = process.env.DBIP_COUNTRY_REQUIRED === "1" || process.env.RENDER === "true";
  if (process.env.DBIP_COUNTRY_ONLY !== "1") {
    await fetchOne({
      dest: DEST,
      kind: "city",
      minBytes: 10 * 1024 * 1024,
      label: "City Lite file",
      required: process.env.DBIP_REQUIRED === "1",
      missingNote: "the near-you block stays off until the next try",
    });
  }
  await fetchOne({
    dest: DEST_COUNTRY,
    kind: "country",
    minBytes: 1 * 1024 * 1024,
    label: "Country Lite file",
    required: countryRequired,
    missingNote: "country blocking fails open until the next try",
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
