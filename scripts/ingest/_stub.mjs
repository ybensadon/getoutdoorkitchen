// Shared helper for ingest job stubs. Phase 1: no external API calls are made.
// Each job only reports which env vars it will need (names only, never values).

export function runStub(job, requiredEnv) {
  const missing = requiredEnv.filter((k) => !process.env[k]);
  console.log(`[ingest:${job}] stub run at ${new Date().toISOString()}`);
  console.log(`[ingest:${job}] env configured: ${requiredEnv.length - missing.length}/${requiredEnv.length}${missing.length ? ` (missing: ${missing.join(", ")})` : ""}`);
  console.log(`[ingest:${job}] not implemented yet (Phase ${job === "contractors" || job === "licenses" ? 4 : job === "photos" ? 2 : 3}); exiting without changes.`);
}
