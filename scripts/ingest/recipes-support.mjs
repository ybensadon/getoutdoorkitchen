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
