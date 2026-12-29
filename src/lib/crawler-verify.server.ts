import { Resolver } from "node:dns/promises";
import {
  CrawlerDnsCache,
  isListedSearchCrawlerIp,
  verifyCrawlerByDns,
  type CrawlerDnsFns,
} from "./crawler-verify";

/**
 * Runtime crawler check for requests that the country block would otherwise refuse.
 *
 * Listed IPs are a cheap in-memory prefix match against the bundled official ranges. Reverse DNS is only a
 * fallback for addresses outside those lists: short timeout, bounded LRU, Node.js resolver (proxy is Node).
 * The request is identified by IP only.
 */

export const CRAWLER_DNS_TIMEOUT_MS = 400;

const g = globalThis as unknown as { __gokCrawlerDnsCache?: CrawlerDnsCache };
const cache: CrawlerDnsCache = (g.__gokCrawlerDnsCache ??= new CrawlerDnsCache());

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("dns timeout")), ms);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      },
    );
  });
}

function nodeDns(timeoutMs: number): CrawlerDnsFns {
  const resolver = new Resolver();
  return {
    reverse: (ip) => withTimeout(resolver.reverse(ip), timeoutMs),
    lookup: async (hostname) => {
      const [v4, v6] = await Promise.all([
        withTimeout(resolver.resolve4(hostname).catch(() => [] as string[]), timeoutMs),
        withTimeout(resolver.resolve6(hostname).catch(() => [] as string[]), timeoutMs),
      ]);
      return [...v4, ...v6];
    },
  };
}

const defaultDns = nodeDns(CRAWLER_DNS_TIMEOUT_MS);

/**
 * True for a genuine Googlebot or Bingbot IP. Listed ranges win immediately. Otherwise forward-confirmed
 * reverse DNS may allow a crawler whose address is not yet in the bundled files. Fail closed on DNS errors.
 */
export async function isVerifiedSearchCrawler(
  ip: string,
  opts: { dns?: CrawlerDnsFns; now?: number; timeoutMs?: number } = {},
): Promise<boolean> {
  if (isListedSearchCrawlerIp(ip)) return true;
  const now = opts.now ?? Date.now();
  const cached = cache.get(ip, now);
  if (cached !== null) return cached;
  const dns = opts.dns ?? (opts.timeoutMs ? nodeDns(opts.timeoutMs) : defaultDns);
  let ok = false;
  try {
    ok = await verifyCrawlerByDns(ip, dns);
  } catch {
    ok = false;
  }
  cache.set(ip, ok, now);
  return ok;
}
