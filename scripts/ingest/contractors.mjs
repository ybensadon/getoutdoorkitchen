// Cron: gok-ingest-contractors (monthly). Entry point only; the job itself is contractors-job.mjs.
//
// Why a launcher: the job must fit a 512 MB Render cron. Node's default young generation grows to tens of
// MB of dead objects plus a lot of committed (but empty) heap while the job parses places and writes
// Postgres, so the job runs in a child process with a small, fixed heap (and one malloc arena). This file
// imports nothing heavy, so it stays around 40 MB while it waits. It forwards SIGTERM/SIGINT and exits
// with the child's status (137 if the child was killed, e.g. out of memory).
// Set GOK_INGEST_CHILD=1 to run the job directly in this process (what the child does).
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const JOB = fileURLToPath(new URL("./contractors-job.mjs", import.meta.url));

// After the job, tell IndexNow about new, changed or removed indexable pages (scripts/indexnow-sync.mjs).
// Runs in this launcher, after the memory-capped child has exited. Off outside Render; never fails the job.
async function indexNow() {
  try {
    const { runIndexNowAfterJob } = await import("../indexnow-sync.mjs");
    await runIndexNowAfterJob("contractors");
  } catch (e) {
    console.error("[indexnow] contractors: " + (e?.message || e));
  }
}

if (process.env.GOK_INGEST_CHILD === "1") {
  await import("./contractors-job.mjs");
} else {
  const heapMb = process.env.INGEST_HEAP_MB || "160";
  const child = spawn(process.execPath, ["--max-old-space-size=" + heapMb, "--max-semi-space-size=2", JOB], {
    stdio: "inherit",
    env: { ...process.env, GOK_INGEST_CHILD: "1", MALLOC_ARENA_MAX: process.env.MALLOC_ARENA_MAX || "2" },
  });
  for (const sig of ["SIGTERM", "SIGINT"]) process.on(sig, () => child.kill(sig));
  child.on("error", (e) => {
    console.error("[ingest:contractors] could not start the job: " + e.message);
    process.exit(1);
  });
  child.on("exit", async (code, signal) => {
    if (signal) console.error("[ingest:contractors] job process ended by " + signal);
    await indexNow();
    process.exit(code ?? 137);
  });
}
