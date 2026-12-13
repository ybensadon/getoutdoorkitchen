import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { db } from "./db";
import { MmdbReader } from "./mmdb";
import { clientIp, placeFromRecord, QueueLimiter, recordCityRequest, type Place, type QueueClient, type QueueResult } from "./geo";
import type { CityStatus } from "./contractors";

/**
 * Visitor city from the IP address, looked up in the DB-IP "IP to City Lite" file (CC BY 4.0, https://db-ip.com)
 * on this server. No API call, no key, nothing sent to anyone.
 *
 * Privacy: the IP is read from the request headers, looked up, and dropped. It is never logged, stored or put in a
 * response. Errors are logged without it.
 *
 * Memory: the 125 MB file stays on disk (src/lib/mmdb.ts reads only the bytes a lookup needs, with a 256 KB cache).
 *
 * The file is downloaded at build time (scripts/fetch-dbip.mjs, part of npm run build). If a deploy has not
 * happened for over 40 days, the server refreshes it in the background with the same script (at most every 12 h).
 */

export const DBIP_FILE = process.env.DBIP_MMDB_PATH || path.join(/* turbopackIgnore: true */ process.cwd(), "data", "geo", "dbip-city-lite.mmdb");
const STALE_DAYS = 40;

type State = { reader: MmdbReader | null; mtimeMs: number; checkedAt: number; refreshAt: number; limiter: QueueLimiter };
const g = globalThis as unknown as { __gokGeo?: State };
const st: State = (g.__gokGeo ??= { reader: null, mtimeMs: 0, checkedAt: 0, refreshAt: 0, limiter: new QueueLimiter() });

function maybeRefresh(mtimeMs: number | null, now: number) {
  if (process.env.NODE_ENV !== "production" || process.env.DBIP_AUTO_REFRESH === "0") return;
  if (mtimeMs !== null && now - mtimeMs < STALE_DAYS * 86_400_000) return;
  if (now - st.refreshAt < 12 * 3_600_000) return;
  st.refreshAt = now;
  try {
    const script = path.join(/* turbopackIgnore: true */ process.cwd(), "scripts", "fetch-dbip.mjs");
    if (!fs.existsSync(script)) return;
    const child = spawn(process.execPath, ["--max-old-space-size=48", script], { stdio: "ignore", detached: true, env: { ...process.env, DBIP_MMDB_PATH: DBIP_FILE } });
    child.unref();
  } catch (e) {
    console.error("[geo] could not start the DB-IP refresh: " + (e as Error).message);
  }
}

/** The open reader, reopened when the file is replaced (checked at most every 10 minutes). Null without a file. */
function reader(now = Date.now()): MmdbReader | null {
  if (st.reader && now - st.checkedAt < 600_000) return st.reader;
  st.checkedAt = now;
  let mtimeMs: number | null = null;
  try {
    mtimeMs = fs.statSync(DBIP_FILE).mtimeMs;
  } catch {
    // No file yet (build download failed): no location, and try a refresh.
  }
  maybeRefresh(mtimeMs, now);
  if (mtimeMs === null) {
    st.reader?.close();
    st.reader = null;
    return null;
  }
  if (st.reader && mtimeMs === st.mtimeMs) return st.reader;
  try {
    const next = new MmdbReader(DBIP_FILE);
    st.reader?.close();
    st.reader = next;
    st.mtimeMs = mtimeMs;
  } catch (e) {
    console.error("[geo] DB-IP file unreadable: " + (e as Error).message);
  }
  return st.reader;
}

type HeaderBag = { get(name: string): string | null };

/**
 * The visitor's approximate location from the request headers: a US city, "non_us" (DB-IP places them in another
 * country), or null (no address, no database file, or no usable city).
 */
export function visitorLocation(headers: HeaderBag): { place: Place } | "non_us" | null {
  const ip = clientIp((n) => headers.get(n));
  if (!ip) return null;
  try {
    const r = reader();
    const rec = r ? r.get<{ country?: { iso_code?: string } }>(ip) : null;
    if (!rec) return null;
    const country = rec.country?.iso_code;
    if (country && country !== "US") return "non_us";
    const place = placeFromRecord(rec);
    return place ? { place } : null;
  } catch (e) {
    console.error("[geo] lookup failed: " + (e as Error).message);
    return null;
  }
}


/**
 * Queue the visitor's city when no city of ours (live or not) is within about 25 miles. Rate-limited per process,
 * deduped in the database, never throws. Returns null when nothing could be written.
 */
export async function queueCityIfUncovered(place: Place, statuses: readonly CityStatus[]): Promise<QueueResult | null> {
  const prisma = db();
  if (!prisma) return null;
  try {
    return await recordCityRequest(prisma as unknown as QueueClient, place, { known: statuses, limiter: st.limiter });
  } catch (e) {
    console.error("[geo] city queue write failed: " + (e as Error).message);
    return null;
  }
}
