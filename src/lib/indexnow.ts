/**
 * IndexNow helper, following BuildItCost (lib/indexnow.ts) and TripAssembler (indexnow.py).
 * The key is public by design: it is also the file public/<key>.txt, served at /<key>.txt.
 *
 * Automatic pings happen only on Render (see shouldAutoPing): when the web server starts
 * (src/instrumentation.ts) and after the cron jobs that change pages (scripts/indexnow-sync.mjs).
 * Both diff the live sitemap (URL + lastmod, indexable pages only) against the snapshot stored in the
 * IndexNowSnapshot table, so only new, changed or removed URLs are submitted.
 */

export const INDEXNOW_HOST = "www.getoutdoorkitchen.com";
export const INDEXNOW_BASE_URL = "https://www.getoutdoorkitchen.com";
export const INDEXNOW_ENDPOINT = "https://api.indexnow.org/indexnow";
export const INDEXNOW_TIMEOUT_MS = 8_000;
export const INDEXNOW_MAX_URLS = 10_000;

/** Baked-in public key; matches public/<key>.txt. */
export const INDEXNOW_FILE_KEY = "7baff4770111b6386eca347a72458837";

/**
 * First-run seed list. Used only when no snapshot exists, so the first run never mass-pings the sitemap.
 * Later runs ping whatever the sitemap diff finds.
 */
export const INDEXNOW_SEED_PATHS = ["/", "/cost-calculator", "/contractors", "/guides"] as const;

export function indexNowKeyLocation(key = INDEXNOW_FILE_KEY): string {
  return `${INDEXNOW_BASE_URL}/${key}.txt`;
}

export function indexNowSeedUrls(): string[] {
  return INDEXNOW_SEED_PATHS.map((path) => (path === "/" ? INDEXNOW_BASE_URL : `${INDEXNOW_BASE_URL}${path}`));
}

/**
 * Accept a path or absolute URL and return the canonical https://www.getoutdoorkitchen.com URL.
 * The bare domain and localhost are rewritten to www. Other hosts are rejected. The home page has no
 * trailing slash, as in the sitemap.
 */
export function canonicalIndexNowUrl(input: string): string | null {
  const raw = String(input ?? "").trim();
  if (!raw) return null;
  try {
    const hasHost = /^https?:\/\//i.test(raw);
    const url = hasHost ? new URL(raw) : new URL(raw.startsWith("/") ? raw : `/${raw}`, INDEXNOW_BASE_URL);
    const host = url.hostname.toLowerCase();
    const isLocal = host === "localhost" || host === "127.0.0.1";
    if (host !== INDEXNOW_HOST && host !== "getoutdoorkitchen.com" && !isLocal) return null;
    let path = url.pathname || "/";
    if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
    return path === "/" ? INDEXNOW_BASE_URL : `${INDEXNOW_BASE_URL}${path}`;
  } catch {
    return null;
  }
}

export function canonicalizeUrlList(inputs: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const input of inputs) {
    const url = canonicalIndexNowUrl(input);
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
    if (out.length >= INDEXNOW_MAX_URLS) break;
  }
  return out;
}

export type SitemapStamp = { url: string; lastModified: string };

export function normalizeLastmod(value: string | Date): string {
  if (value instanceof Date) return value.toISOString();
  return String(value).trim();
}

export function snapshotFromEntries(entries: SitemapStamp[]): Record<string, string> {
  const snapshot: Record<string, string> = {};
  for (const entry of entries) {
    const url = canonicalIndexNowUrl(entry.url);
    if (!url) continue;
    snapshot[url] = normalizeLastmod(entry.lastModified);
  }
  return snapshot;
}

const decodeXml = (s: string) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, "&");

/** Reads <loc> and <lastmod> from a sitemap XML document (used by the cron jobs, which fetch /sitemap.xml). */
export function parseSitemapXml(xml: string): SitemapStamp[] {
  const out: SitemapStamp[] = [];
  for (const m of String(xml ?? "").matchAll(/<url>([\s\S]*?)<\/url>/g)) {
    const block = m[1];
    const loc = block.match(/<loc>\s*([^<]*?)\s*<\/loc>/);
    if (!loc) continue;
    const lastmod = block.match(/<lastmod>\s*([^<]*?)\s*<\/lastmod>/);
    out.push({ url: decodeXml(loc[1]), lastModified: lastmod ? decodeXml(lastmod[1]) : "" });
  }
  return out;
}

export type IndexNowDiff = {
  toPing: string[];
  snapshot: Record<string, string>;
  firstRun: boolean;
};

/**
 * Compare the current sitemap (URL + lastmod) to the stored snapshot.
 * A missing snapshot is a first run: ping only the seed list, and still store the full snapshot.
 * Later runs ping URLs that are new, whose lastmod changed, or that disappeared (removed from the sitemap).
 */
export function diffIndexNowUrls(
  current: SitemapStamp[],
  previous: Record<string, string> | null,
  seedUrls: string[] = indexNowSeedUrls(),
): IndexNowDiff {
  const snapshot = snapshotFromEntries(current);
  if (previous == null) {
    // Only seed URLs that are actually in the sitemap (never ping a noindex or missing page).
    return {
      toPing: canonicalizeUrlList(seedUrls).filter((url) => url in snapshot),
      snapshot,
      firstRun: true,
    };
  }
  const toPing: string[] = [];
  const seen = new Set<string>();
  const add = (url: string) => {
    if (seen.has(url)) return;
    seen.add(url);
    toPing.push(url);
  };
  for (const [url, lastmod] of Object.entries(snapshot)) {
    if (!(url in previous) || previous[url] !== lastmod) add(url);
  }
  for (const url of Object.keys(previous)) {
    if (!(url in snapshot)) add(url);
  }
  return { toPing, snapshot, firstRun: false };
}

export type IndexNowResult = {
  ok: boolean;
  status?: number;
  submitted: number;
  error?: string;
  urlList: string[];
  skipped?: string;
};

export type SubmitIndexNowOptions = {
  fetch?: typeof fetch;
  timeoutMs?: number;
  endpoint?: string;
};

/**
 * POST a batch of absolute getoutdoorkitchen.com URLs to IndexNow.
 * Never throws: failures are logged and returned. fetch can be injected for tests.
 * Callers gate this with shouldAutoPing / shouldRunFromCron; the manual CLI is explicit.
 */
export async function submitIndexNow(urls: string[], options: SubmitIndexNowOptions = {}): Promise<IndexNowResult> {
  const urlList = canonicalizeUrlList(urls);
  if (urlList.length === 0) {
    return { ok: true, submitted: 0, urlList };
  }
  const endpoint = options.endpoint ?? INDEXNOW_ENDPOINT;
  const timeoutMs = options.timeoutMs ?? INDEXNOW_TIMEOUT_MS;
  const fetchFn = options.fetch ?? globalThis.fetch;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    if (typeof fetchFn !== "function") {
      const error = "fetch is not available";
      console.error("[indexnow]", error);
      return { ok: false, submitted: 0, error, urlList };
    }
    const response = await fetchFn(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: INDEXNOW_HOST,
        key: INDEXNOW_FILE_KEY,
        keyLocation: indexNowKeyLocation(),
        urlList,
      }),
      signal: controller.signal,
    });
    const status = response.status;
    if (status === 200 || status === 202) {
      console.info(`[indexnow] submitted ${urlList.length} URL(s), HTTP ${status}`);
      return { ok: true, status, submitted: urlList.length, urlList };
    }
    let detail = "";
    try {
      detail = (await response.text()).slice(0, 200);
    } catch {
      detail = "";
    }
    const error = `HTTP ${status}${detail ? `: ${detail}` : ""}`;
    console.error(`[indexnow] submit failed: ${error}`);
    return { ok: false, status, submitted: 0, error, urlList };
  } catch (err) {
    const name = err instanceof Error ? err.name : "";
    const message = err instanceof Error ? err.message : String(err);
    const error = name === "AbortError" ? `timeout after ${timeoutMs}ms` : message;
    console.error(`[indexnow] submit failed: ${error}`);
    return { ok: false, submitted: 0, error, urlList };
  } finally {
    clearTimeout(timer);
  }
}

type Env = Record<string, string | undefined>;

function turnedOff(env: Env): boolean {
  if (env.INDEXNOW_DISABLE === "1") return true;
  const flag = (env.INDEXNOW_ENABLED ?? "").trim().toLowerCase();
  return ["0", "false", "no", "off"].includes(flag);
}

function optedIn(env: Env): boolean {
  const flag = (env.INDEXNOW_ENABLED ?? "").trim().toLowerCase();
  return env.RENDER === "true" || env.INDEXNOW_AUTO === "1" || ["1", "true", "yes", "on"].includes(flag);
}

/**
 * Web server start: ping only on a Render production server, not during `next build`, `next dev`,
 * a local `next start`, or tests. INDEXNOW_AUTO=1 or INDEXNOW_ENABLED=1 opts in off Render.
 * INDEXNOW_DISABLE=1 or INDEXNOW_ENABLED=0 turns it off even on Render.
 */
export function shouldAutoPing(env: Env = process.env): boolean {
  if (turnedOff(env)) return false;
  if (env.NODE_ENV !== "production") return false;
  if (env.NEXT_RUNTIME === "edge") return false;
  const phase = env.NEXT_PHASE;
  if (phase === "phase-production-build" || phase === "phase-development-server") return false;
  return optedIn(env);
}

/**
 * Cron jobs and the manual CLI: only on Render (or with INDEXNOW_AUTO=1 / INDEXNOW_ENABLED=1), and never
 * when INDEXNOW_DISABLE=1 or INDEXNOW_ENABLED=0. Local runs and tests therefore never ping.
 */
export function shouldRunFromCron(env: Env = process.env): boolean {
  if (turnedOff(env)) return false;
  return optedIn(env);
}
