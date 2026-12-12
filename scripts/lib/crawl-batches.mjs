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
 * Returns { checked, batches, stoppedEarly }.
 */
export async function crawlInBatches(items, { batchSize = 250, concurrency = 8, crawlOne, saveOne, mapLimit, resetCaches = () => {}, collect = () => {}, shouldStop = () => false, onBatch = async () => {} }) {
  let checked = 0;
  let batches = 0;
  let stoppedEarly = null;
  for (let start = 0; start < items.length; start += batchSize) {
    const why = shouldStop();
    if (why) {
      stoppedEarly = typeof why === "string" ? why : "stop requested";
      break;
    }
    const batch = items.slice(start, start + batchSize);
    await mapLimit(batch, concurrency, async (item) => {
      const result = await crawlOne(item);
      await saveOne(item, result);
    });
    checked += batch.length;
    batches++;
    resetCaches();
    collect();
    await onBatch({ checked, batches, total: items.length });
  }
  return { checked, batches, stoppedEarly };
}
