import sitemap from "@/app/sitemap";
import { shouldAutoPing, submitIndexNow, type SitemapStamp } from "@/lib/indexnow";
import {
  dbIndexNowParts,
  syncIndexNow,
  waitUntilIndexNowKeyLive,
  withCalculatorStamp,
  type IndexNowDb,
  singleConnectionUrl,
  type SyncIndexNowResult,
} from "@/lib/indexnow-sync";

async function loadSitemapStamps(prisma: IndexNowDb): Promise<SitemapStamp[]> {
  const entries = await sitemap();
  const stamps: SitemapStamp[] = entries.map((e) => ({
    url: e.url,
    lastModified: e.lastModified instanceof Date ? e.lastModified.toISOString() : e.lastModified ? String(e.lastModified) : "",
  }));
  return withCalculatorStamp(stamps, await dbIndexNowParts(prisma).priceCheckedAt());
}

/** Called from instrumentation on server start. Never throws into the request path. */
export async function runIndexNowOnStartup(): Promise<SyncIndexNowResult | void> {
  if (!shouldAutoPing()) return;
  if (!process.env.DATABASE_URL) {
    console.info("[indexnow] no database; skipping startup sync");
    return;
  }
  let prisma: IndexNowDb | null = null;
  try {
    const { PrismaClient } = await import("@prisma/client");
    prisma = new PrismaClient({ datasources: { db: { url: singleConnectionUrl(process.env.DATABASE_URL) } } }) as unknown as IndexNowDb;
    const parts = dbIndexNowParts(prisma);
    return await syncIndexNow({
      loadSitemap: () => loadSitemapStamps(prisma as IndexNowDb),
      loadSnapshot: parts.loadSnapshot,
      saveSnapshot: parts.saveSnapshot,
      tryLock: parts.tryLock,
      unlock: parts.unlock,
      submit: (urls) => submitIndexNow(urls),
      waitUntilKeyLive: () => waitUntilIndexNowKeyLive(),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error(`[indexnow] startup sync failed: ${message}`);
  } finally {
    await (prisma as unknown as { $disconnect?: () => Promise<void> } | null)?.$disconnect?.().catch(() => {});
  }
}
