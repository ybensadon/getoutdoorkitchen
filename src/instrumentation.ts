/**
 * Runs once when a Node.js server instance starts. The IndexNow sync is fire-and-forget so it does not
 * delay listen or the Render health check (same setup as BuildItCost).
 *
 * Render has no post-deploy hook, so a production boot on Render diffs the sitemap against the snapshot in
 * the IndexNowSnapshot table and submits only new, changed or removed URLs. A first run with no snapshot
 * pings only a small seed list, and only once https://www.getoutdoorkitchen.com/<key>.txt serves the key.
 * Pages changed by the cron jobs between deploys are picked up by scripts/indexnow-sync.mjs after those jobs.
 * Off unless on Render in production; INDEXNOW_DISABLE=1 (or INDEXNOW_ENABLED=0) turns it off.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "edge") return;
  if (process.env.NODE_ENV !== "production") return;
  if (process.env.NEXT_PHASE === "phase-production-build") return;
  if (process.env.INDEXNOW_DISABLE === "1") return;
  void import("./lib/indexnow-startup")
    .then((mod) => mod.runIndexNowOnStartup())
    .catch((err) => {
      console.error("[indexnow] startup hook failed", err);
    });
}
