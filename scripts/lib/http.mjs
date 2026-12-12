// Polite HTTP client for ingest jobs: identifies itself, honors robots.txt and Crawl-delay,
// keeps at least MIN_DELAY_MS between requests to the same host, and caps body size.
import { parseRobots, isAllowed, crawlDelayFor } from "./robots.mjs";

export const USER_AGENT =
  process.env.INGEST_USER_AGENT ||
  "GetOutdoorKitchenBot/1.0 (+https://www.getoutdoorkitchen.com/contractors/how-we-choose)";
// Robots group name we answer to.
const ROBOTS_AGENT = "getoutdoorkitchenbot";

const MIN_DELAY_MS = Number(process.env.INGEST_MIN_DELAY_MS || 1500);
const MAX_DELAY_MS = 10_000;
const TIMEOUT_MS = Number(process.env.INGEST_TIMEOUT_MS || 15_000);
// Page bodies are cut off at this size (a home page's useful text is well inside it); robots.txt at 100 KB.
const MAX_BYTES = Number(process.env.INGEST_MAX_BYTES || 750_000);
const MAX_ROBOTS_BYTES = 100_000;

const robotsCache = new Map(); // origin -> Promise<{ groups, ok }>
const nextSlot = new Map(); // host -> timestamp when the next request may start

/**
 * Drop the per-site caches (parsed robots.txt per origin, next-request slot per host). Every site is a new
 * origin, so without this they grow by one entry per site for the whole run. Call it between batches, when no
 * request is in flight.
 */
export function resetHttpCaches() {
  robotsCache.clear();
  nextSlot.clear();
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function rawFetch(url, { method = "GET", headers = {}, body, accept = "text/html,application/xhtml+xml;q=0.9,*/*;q=0.5", maxBytes = MAX_BYTES } = {}) {
  const res = await fetch(url, {
    method,
    headers: { "User-Agent": USER_AGENT, Accept: accept, "Accept-Language": "en-US,en;q=0.8", ...headers },
    body,
    redirect: "follow",
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  const reader = res.body?.getReader();
  const chunks = [];
  let size = 0;
  if (reader) {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > maxBytes) {
        await reader.cancel();
        break;
      }
      chunks.push(value);
    }
  }
  const buf = Buffer.concat(chunks.map((c) => Buffer.from(c)));
  return { status: res.status, ok: res.ok, url: res.url, headers: res.headers, contentType: res.headers.get("content-type") || "", buffer: buf, text: () => buf.toString("utf8") };
}

const DISALLOW_ALL = [{ agents: ["*"], rules: [{ allow: false, path: "/" }], crawlDelay: null }];

async function robotsFor(origin) {
  if (!robotsCache.has(origin)) {
    robotsCache.set(
      origin,
      (async () => {
        try {
          await waitForHost(new URL(origin).host, null);
          const r = await rawFetch(origin + "/robots.txt", { accept: "text/plain,*/*;q=0.5", maxBytes: MAX_ROBOTS_BYTES });
          const type = r.contentType.toLowerCase();
          if (r.status >= 200 && r.status < 300) {
            // An HTML page served at /robots.txt (common on site builders) is not a robots file.
            return { groups: type.includes("html") ? [] : parseRobots(r.text()), ok: true };
          }
          // RFC 9309: 4xx means no restrictions; 5xx or unreachable means assume full disallow.
          if (r.status >= 400 && r.status < 500) return { groups: [], ok: true };
          return { groups: DISALLOW_ALL, ok: false };
        } catch {
          return { groups: DISALLOW_ALL, ok: false };
        }
      })(),
    );
  }
  return robotsCache.get(origin);
}

async function waitForHost(host, crawlDelaySec) {
  const delay = Math.min(MAX_DELAY_MS, Math.max(MIN_DELAY_MS, (crawlDelaySec || 0) * 1000));
  const now = Date.now();
  const slot = Math.max(now, nextSlot.get(host) || 0);
  nextSlot.set(host, slot + delay);
  if (slot > now) await sleep(slot - now);
}

/** True when robots.txt lets us fetch this URL. */
export async function robotsAllows(url) {
  const u = new URL(url);
  const { groups } = await robotsFor(u.origin);
  return isAllowed(groups, ROBOTS_AGENT, u.pathname + u.search);
}

/**
 * GET (or POST) a URL politely. Returns { blocked: "robots" | "robots_unreachable" } when robots.txt
 * disallows it or cannot be read.
 * Throws on network errors and timeouts.
 */
export async function politeFetch(url, opts = {}) {
  const u = new URL(url);
  const { groups, ok } = await robotsFor(u.origin);
  // "robots_unreachable": robots.txt could not be read (5xx or network error), so RFC 9309 says
  // assume everything is disallowed. Callers may try another scheme or retry on a later run.
  if (!isAllowed(groups, ROBOTS_AGENT, u.pathname + u.search)) return { blocked: ok ? "robots" : "robots_unreachable", url };
  await waitForHost(u.host, crawlDelayFor(groups, ROBOTS_AGENT));
  return rawFetch(url, opts);
}

/** Run async work over items with bounded concurrency. */
export async function mapLimit(items, limit, fn) {
  const out = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return out;
}
