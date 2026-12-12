// Bounded-memory website crawl: sites are processed in fixed-size batches. Each site's result is written to
// the database as soon as it is checked and nothing about it is kept; between batches the per-host caches
// are dropped and the heap is collected, so memory stays flat however many sites a run covers.
import v8 from "node:v8";

/** True when the heap is close to its cap (so the crawl should stop cleanly instead of being killed). */
export function heapNearLimit(ratio = 0.8) {
  const s = v8.getHeapStatistics();
  return s.used_heap_size > s.heap_size_limit * ratio;
}

/**
 * Crawl `items` in batches.
 * - crawlOne(item) -> result; saveOne(item, result) writes it (both per site, inside the batch).
 * - resetCaches() / collect() run after every batch; onBatch(stats) after that (checkpoint, periodic refresh).
 * - shouldStop() is asked before each batch (heap guard, time limit); the crawl then ends cleanly.
 * - skipItem(item) is asked when a batch is filled (after the previous batch was saved), so a site can be dropped
 *   because its cities already have enough builders; skipped sites are not counted as checked.
 * - maxChecked caps the sites actually fetched in this run.
 * Returns { checked, batches, skipped, remaining, stoppedEarly }; remaining = sites after the cursor that are
 * still worth checking (not skipped), i.e. what a later run would continue with.
 */
export async function crawlInBatches(items, { batchSize = 250, concurrency = 8, crawlOne, saveOne, mapLimit, resetCaches = () => {}, collect = () => {}, shouldStop = () => false, onBatch = async () => {}, skipItem = () => false, maxChecked = Infinity }) {
  let checked = 0;
  let batches = 0;
  let skipped = 0;
  let stoppedEarly = null;
  let i = 0;
  while (i < items.length && checked < maxChecked) {
    const why = shouldStop();
    if (why) {
      stoppedEarly = typeof why === "string" ? why : "stop requested";
      break;
    }
    const batch = [];
    const room = Math.min(batchSize, maxChecked - checked);
    while (i < items.length && batch.length < room) {
      const it = items[i++];
      if (skipItem(it)) skipped++;
      else batch.push(it);
    }
    if (!batch.length) break;
    await mapLimit(batch, concurrency, async (item) => {
      const result = await crawlOne(item);
      await saveOne(item, result);
    });
    checked += batch.length;
    batches++;
    resetCaches();
    collect();
    await onBatch({ checked, batches, total: items.length, skipped });
  }
  let remaining = 0;
  for (let j = i; j < items.length; j++) if (!skipItem(items[j])) remaining++;
  return { checked, batches, skipped, remaining, stoppedEarly };
}
