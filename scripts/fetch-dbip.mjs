// Downloads DB-IP "IP to City Lite" (CC BY 4.0, https://db-ip.com; free, no key) for the "builders near you" block.
// Runs in the web service's build (npm run build), so every deploy ships the current month's file, and the server
// reruns it in the background when the file is over 40 days old (src/lib/geo.server.ts). DB-IP publishes a new
// file on the 1st of each month; this tries the current month, then the previous one.
//
// Streams download -> gunzip -> temp file -> rename, so memory stays small (about 40 MB) and a failed download never
// replaces a good file. Never fails the build: without the file the site simply shows no "near you" block.
// The footer credits DB-IP ("IP geolocation by DB-IP"), as the license requires.
//
// Env: DBIP_MMDB_PATH (default data/geo/dbip-city-lite.mmdb), DBIP_MAX_AGE_DAYS (25: a newer file is kept),
// DBIP_FORCE=1 (download anyway), DBIP_SKIP=1 (do nothing), DBIP_REQUIRED=1 (exit 1 on failure).
import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { createGunzip } from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEST = process.env.DBIP_MMDB_PATH || path.join(ROOT, "data", "geo", "dbip-city-lite.mmdb");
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
export function looksValid(file) {
  const size = fs.statSync(file).size;
  if (size < 10 * 1024 * 1024) return false;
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

async function download(month) {
  const url = "https://download.db-ip.com/free/dbip-city-lite-" + month + ".mmdb.gz";
  const res = await fetch(url, { signal: AbortSignal.timeout(300_000) });
  if (!res.ok || !res.body) throw new Error("HTTP " + res.status + " for " + month);
  const tmp = DEST + ".tmp-" + process.pid;
  try {
    await pipeline(Readable.fromWeb(res.body), createGunzip(), fs.createWriteStream(tmp));
    if (!looksValid(tmp)) throw new Error("downloaded file for " + month + " is not a valid database");
    fs.renameSync(tmp, DEST);
  } finally {
    fs.rmSync(tmp, { force: true });
  }
  return url;
}

async function main() {
  if (process.env.DBIP_SKIP === "1") return log("DBIP_SKIP=1; skipped");
  fs.mkdirSync(path.dirname(DEST), { recursive: true });
  if (process.env.DBIP_FORCE !== "1" && fs.existsSync(DEST)) {
    const ageDays = (Date.now() - fs.statSync(DEST).mtimeMs) / 86_400_000;
    if (ageDays < MAX_AGE_DAYS && looksValid(DEST)) return log("current file is " + ageDays.toFixed(1) + " days old; kept");
  }
  let lastError;
  for (const month of candidateMonths()) {
    try {
      const url = await download(month);
      return log("saved " + path.relative(ROOT, DEST) + " from " + url + " (" + Math.round(fs.statSync(DEST).size / 1048576) + " MB)");
    } catch (e) {
      lastError = e;
      log("could not get " + month + ": " + (e?.message || e));
    }
  }
  const msg = "no DB-IP file downloaded (" + (lastError?.message || "unknown error") + "); " + (fs.existsSync(DEST) ? "keeping the previous file" : "the near-you block stays off until the next try");
  if (process.env.DBIP_REQUIRED === "1") {
    console.error("[dbip] " + msg);
    process.exitCode = 1;
  } else log(msg);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
