import { runStub } from "./_stub.mjs";
import { runPriceRefresh } from "../prices/refresh.mjs";
// Phase 3: supporting recipe data (nutrition, ingredient parsing). Recipe text stays original.
runStub("recipes-support", ["DATABASE_URL"]);

// Calculator prices ride on this weekly cron: the refresh itself runs only when the last one is 28+ days old.
try {
  await runPriceRefresh();
} catch (err) {
  console.error("[prices] refresh failed:", String(err?.message || err));
  process.exitCode = 1;
}

// Tell IndexNow if the monthly price refresh changed the calculator (or anything else in the sitemap).
// Off outside Render; never fails the job.
try {
  const { runIndexNowAfterJob } = await import("../indexnow-sync.mjs");
  await runIndexNowAfterJob("recipes-support");
} catch (err) {
  console.error("[indexnow] recipes-support: " + (err?.message || err));
}
