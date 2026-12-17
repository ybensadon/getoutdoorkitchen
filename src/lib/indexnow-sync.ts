import {
  canonicalizeUrlList,
  diffIndexNowUrls,
  INDEXNOW_BASE_URL,
  INDEXNOW_FILE_KEY,
  indexNowKeyLocation,
  type IndexNowResult,
  type SitemapStamp,
} from "./indexnow";

/**
 * Session advisory-lock id (signed int8), shared by the web start and the cron jobs so two syncs never overlap.
 * One bigint parameter, cast in SQL, matches the pg_try_advisory_lock(bigint) overload.
 */
export const INDEXNOW_LOCK_KEY = BigInt("872198331205");
export const INDEXNOW_SNAPSHOT_ID = "current";

export type IndexNowRuntime = {
  loadSitemap: () => Promise<SitemapStamp[]>;
  loadSnapshot: () => Promise<Record<string, string> | null>;
  saveSnapshot: (snapshot: Record<string, string>) => Promise<void>;
  tryLock: () => Promise<boolean>;
  unlock: () => Promise<void>;
  submit: (urls: string[]) => Promise<IndexNowResult>;
  waitUntilKeyLive: () => Promise<boolean>;
  log?: (message: string) => void;
};

export type SyncIndexNowResult = {
  pinged: string[];
  firstRun: boolean;
  skipped?: string;
  submitOk?: boolean;
};

/** Minimal Prisma surface used here, so the web app and the cron jobs can each pass their own client. */
export type IndexNowDb = {
  $queryRaw: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>;
  $executeRaw: (strings: TemplateStringsArray, ...values: unknown[]) => Promise<unknown>;
  indexNowSnapshot: {
    findUnique: (args: { where: { id: string } }) => Promise<{ urlsJson: string } | null>;
  };
  priceSnapshot?: {
    findUnique: (args: { where: { id: string } }) => Promise<{ checkedAt: Date | string } | null>;
  };
};

export function snapshotsDiffer(previous: Record<string, string> | null, next: Record<string, string>): boolean {
  if (!previous) return true;
  const prevKeys = Object.keys(previous);
  const nextKeys = Object.keys(next);
  if (prevKeys.length !== nextKeys.length) return true;
  return nextKeys.some((key) => previous[key] !== next[key]);
}

function lockFailureDetail(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  if (!err || typeof err !== "object" || !("code" in err)) return message;
  const code = (err as { code?: unknown }).code;
  if (typeof code !== "string" || code.length === 0 || message.includes(code)) return message;
  return `${message} (${code})`;
}

export async function syncIndexNow(runtime: IndexNowRuntime): Promise<SyncIndexNowResult> {
  const log = runtime.log ?? ((message: string) => console.info(`[indexnow] ${message}`));
  let locked: boolean;
  try {
    locked = await runtime.tryLock();
  } catch (err) {
    console.error(
      `[indexnow] advisory lock query failed; skipping this run with no ping and no snapshot write: ${lockFailureDetail(err)}`,
    );
    return { pinged: [], firstRun: false, skipped: "lock-error" };
  }
  if (!locked) {
    log("another process holds the advisory lock; skipping");
    return { pinged: [], firstRun: false, skipped: "lock" };
  }
  try {
    const previous = await runtime.loadSnapshot();
    const firstRun = previous == null;
    if (firstRun) {
      const live = await runtime.waitUntilKeyLive();
      if (!live) {
        log("first run: public key file is not live yet; leaving the snapshot empty so a later run can retry the seed list");
        return { pinged: [], firstRun: true, skipped: "key-not-live" };
      }
    }
    const current = await runtime.loadSitemap();
    if (current.length === 0) {
      // An empty sitemap means the database read failed or the site is not ready; never treat it as every page removed.
      log("sitemap was empty; skipping this run");
      return { pinged: [], firstRun, skipped: "empty-sitemap" };
    }
    const diff = diffIndexNowUrls(current, previous);
    if (diff.toPing.length === 0) {
      log(firstRun ? "first run: seed list was empty" : "no sitemap changes since the last snapshot");
      if (firstRun || snapshotsDiffer(previous, diff.snapshot)) {
        await runtime.saveSnapshot(diff.snapshot);
      }
      return { pinged: [], firstRun, submitOk: true };
    }
    log(firstRun ? `first run: pinging ${diff.toPing.length} seed URL(s)` : `pinging ${diff.toPing.length} changed URL(s)`);
    const result = await runtime.submit(diff.toPing);
    if (!result.ok) {
      log("submit failed; snapshot was not updated, so the next run can retry");
      return { pinged: diff.toPing, firstRun, submitOk: false };
    }
    await runtime.saveSnapshot(diff.snapshot);
    return { pinged: canonicalizeUrlList(diff.toPing), firstRun, submitOk: true };
  } finally {
    await runtime.unlock();
  }
}

export async function waitUntilIndexNowKeyLive(options: {
  fetch?: typeof fetch;
  attempts?: number;
  delayMs?: number;
  sleep?: (ms: number) => Promise<void>;
  timeoutMs?: number;
} = {}): Promise<boolean> {
  const fetchFn = options.fetch ?? globalThis.fetch;
  const key = INDEXNOW_FILE_KEY;
  const location = indexNowKeyLocation(key);
  const attempts = options.attempts ?? 30;
  const delayMs = options.delayMs ?? 10_000;
  const timeoutMs = options.timeoutMs ?? 5_000;
  const sleep = options.sleep ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  if (typeof fetchFn !== "function") return false;
  for (let i = 0; i < attempts; i++) {
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      try {
        const response = await fetchFn(location, {
          method: "GET",
          headers: { accept: "text/plain" },
          signal: controller.signal,
          cache: "no-store",
        });
        if (response.ok) {
          const body = (await response.text()).trim();
          if (body === key) return true;
        }
      } finally {
        clearTimeout(timer);
      }
    } catch {
      // The new deploy may not be on the public host yet.
    }
    if (i < attempts - 1) await sleep(delayMs);
  }
  console.error(`[indexnow] public key file was not reachable at ${location} after ${attempts} attempt(s)`);
  return false;
}

/**
 * The calculator's sitemap lastmod is the fixed content date in src/content/page-dates.ts, but the monthly price
 * refresh (PriceSnapshot) updates the prices shown on the page. Stamp it with the newer of the two so a price
 * refresh counts as an update for IndexNow. The public sitemap itself is unchanged.
 */
export function withCalculatorStamp(entries: SitemapStamp[], priceCheckedAt: Date | string | null | undefined): SitemapStamp[] {
  if (!priceCheckedAt) return entries;
  const t = priceCheckedAt instanceof Date ? priceCheckedAt : new Date(String(priceCheckedAt));
  if (Number.isNaN(t.getTime())) return entries;
  const stamp = t.toISOString();
  const calc = `${INDEXNOW_BASE_URL}/cost-calculator`;
  return entries.map((e) => (e.url === calc && stamp > e.lastModified ? { ...e, lastModified: stamp } : e));
}

async function priceCheckedAt(prisma: IndexNowDb): Promise<Date | string | null> {
  if (!prisma.priceSnapshot) return null;
  try {
    const row = await prisma.priceSnapshot.findUnique({ where: { id: "current" } });
    return row?.checkedAt ?? null;
  } catch {
    return null;
  }
}

/** Database-backed parts of the runtime (snapshot, lock), shared by the web start and the cron jobs. */
export function dbIndexNowParts(prisma: IndexNowDb) {
  return {
    loadSnapshot: async (): Promise<Record<string, string> | null> => {
      const row = await prisma.indexNowSnapshot.findUnique({ where: { id: INDEXNOW_SNAPSHOT_ID } });
      if (!row) return null;
      try {
        const parsed = JSON.parse(row.urlsJson) as unknown;
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return null;
        return parsed as Record<string, string>;
      } catch {
        console.error("[indexnow] stored snapshot was not valid JSON; treating this as a first run");
        return null;
      }
    },
    saveSnapshot: async (snapshot: Record<string, string>): Promise<void> => {
      const urlsJson = JSON.stringify(snapshot);
      await prisma.$executeRaw`
        INSERT INTO "IndexNowSnapshot" ("id", "urlsJson", "updatedAt")
        VALUES (${INDEXNOW_SNAPSHOT_ID}, ${urlsJson}, NOW())
        ON CONFLICT ("id") DO UPDATE SET "urlsJson" = EXCLUDED."urlsJson", "updatedAt" = NOW()
      `;
    },
    tryLock: async (): Promise<boolean> => {
      const rows = (await prisma.$queryRaw`
        SELECT pg_try_advisory_lock(${INDEXNOW_LOCK_KEY}::bigint) AS acquired
      `) as Array<{ acquired: boolean }>;
      return rows?.[0]?.acquired === true;
    },
    unlock: async (): Promise<void> => {
      try {
        await prisma.$queryRaw`SELECT pg_advisory_unlock(${INDEXNOW_LOCK_KEY}::bigint)`;
      } catch (err) {
        console.error("[indexnow] could not release advisory lock", err);
      }
    },
    priceCheckedAt: () => priceCheckedAt(prisma),
  };
}

/**
 * A Postgres session advisory lock belongs to one connection. Prisma runs queries on a pool, so the lock and the
 * unlock could land on different connections and leave the lock held. Give the sync its own client limited to one
 * connection, so lock, snapshot reads/writes and unlock all use the same session.
 */
export function singleConnectionUrl(url: string): string {
  const cleaned = url.replace(/([?&])connection_limit=[^&]*&?/g, "$1").replace(/[?&]$/, "");
  return cleaned + (cleaned.includes("?") ? "&" : "?") + "connection_limit=1";
}
