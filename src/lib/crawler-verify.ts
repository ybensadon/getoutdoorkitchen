/**
 * Search-crawler IP checks (pure functions, no I/O). Prefixes come from the bundled official lists in
 * src/data/crawlers/, refreshed by scripts/refresh-crawler-ips.mjs. The request is identified by IP only.
 *
 * googleusercontent.com is not an allowed reverse-DNS suffix: ordinary Google Cloud customers get those names.
 */

import googlebotList from "../data/crawlers/googlebot.json" with { type: "json" };
import bingbotList from "../data/crawlers/bingbot.json" with { type: "json" };

export const CRAWLER_DNS_SUFFIXES = ["googlebot.com", "google.com", "search.msn.com"] as const;

type PrefixList = { prefixes?: Array<{ ipv4Prefix?: string; ipv6Prefix?: string }> };

type CompiledNet = { bytes: Uint8Array; bits: number };

function parseIpv4(ip: string): number[] | null {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip);
  if (!m) return null;
  const b = m.slice(1).map(Number);
  return b.every((x) => x <= 255) ? b : null;
}

function parseIpv6(ip: string): number[] | null {
  let s = ip.replace(/%.*$/, "");
  if (!/^[0-9a-fA-F:.]+$/.test(s) || !s.includes(":")) return null;
  let tail: number[] = [];
  const lastColon = s.lastIndexOf(":");
  if (s.slice(lastColon + 1).includes(".")) {
    const t = parseIpv4(s.slice(lastColon + 1));
    if (!t) return null;
    tail = t;
    s = s.slice(0, lastColon + 1) + "0:0";
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const groups = (h: string) => (h === "" ? [] : h.split(":"));
  const head = groups(halves[0]);
  const rest = halves.length === 2 ? groups(halves[1]) : [];
  const fill = 8 - head.length - rest.length;
  if (halves.length === 1 ? head.length !== 8 : fill < 1) return null;
  const all = [...head, ...Array(halves.length === 2 ? fill : 0).fill("0"), ...rest];
  const bytes: number[] = [];
  for (const g of all) {
    if (!/^[0-9a-fA-F]{1,4}$/.test(g)) return null;
    const n = parseInt(g, 16);
    bytes.push(n >> 8, n & 255);
  }
  if (tail.length) bytes.splice(12, 4, ...tail);
  if (bytes.slice(0, 10).every((b) => b === 0) && bytes[10] === 255 && bytes[11] === 255) return bytes.slice(12);
  return bytes;
}

/** IPv4 or IPv6 bytes. IPv4-mapped IPv6 becomes IPv4 so it can match IPv4 prefixes. */
export function crawlerIpBytes(ip: string): Uint8Array | null {
  const bytes = parseIpv4(ip) ?? parseIpv6(ip);
  return bytes ? Uint8Array.from(bytes) : null;
}

function parseCidr(cidr: string): CompiledNet | null {
  const slash = cidr.lastIndexOf("/");
  if (slash < 1) return null;
  const bytes = crawlerIpBytes(cidr.slice(0, slash));
  const bits = Number(cidr.slice(slash + 1));
  if (!bytes || !Number.isInteger(bits) || bits < 0) return null;
  const max = bytes.length * 8;
  if (bits > max) return null;
  return { bytes, bits };
}

function compileLists(lists: PrefixList[]): CompiledNet[] {
  const nets: CompiledNet[] = [];
  for (const list of lists) {
    for (const row of list.prefixes ?? []) {
      const cidr = row.ipv4Prefix || row.ipv6Prefix;
      if (!cidr) continue;
      const net = parseCidr(cidr);
      if (net) nets.push(net);
    }
  }
  return nets;
}

const BUNDLED_NETS = compileLists([googlebotList as PrefixList, bingbotList as PrefixList]);

function ipInNet(ip: Uint8Array, net: CompiledNet): boolean {
  if (ip.length !== net.bytes.length) return false;
  const full = net.bits >> 3;
  const rem = net.bits & 7;
  for (let i = 0; i < full; i++) if (ip[i] !== net.bytes[i]) return false;
  if (rem === 0) return true;
  const mask = (0xff << (8 - rem)) & 0xff;
  return (ip[full] & mask) === (net.bytes[full] & mask);
}

/** True when the address is inside a bundled Googlebot or Bingbot prefix. */
export function isListedSearchCrawlerIp(ip: string, nets: CompiledNet[] = BUNDLED_NETS): boolean {
  const bytes = crawlerIpBytes(ip);
  if (!bytes) return false;
  for (const net of nets) if (ipInNet(bytes, net)) return true;
  return false;
}

export function bundledCrawlerPrefixCount(): number {
  return BUNDLED_NETS.length;
}

function normalizeHostname(raw: string): string {
  return raw.trim().toLowerCase().replace(/\.$/, "");
}

/**
 * Reverse-DNS names that may identify Googlebot or Bingbot. Matches the suffix itself or a subdomain.
 * googleusercontent.com is rejected even if a caller asks for a google.com suffix check.
 */
export function isAllowedCrawlerHostname(hostname: string): boolean {
  const host = normalizeHostname(hostname);
  if (!host || host.includes("..") || host.startsWith(".") || host.includes("googleusercontent.com")) return false;
  for (const suffix of CRAWLER_DNS_SUFFIXES) {
    if (host === suffix || host.endsWith("." + suffix)) return true;
  }
  return false;
}

export const CRAWLER_DNS_CACHE_MAX = 256;
const POSITIVE_TTL_MS = 60 * 60 * 1000;
const NEGATIVE_TTL_MS = 10 * 60 * 1000;

type CacheEntry = { ok: boolean; expires: number };

/** Tiny LRU for reverse-DNS answers. Size stays at or below maxEntries. */
export class CrawlerDnsCache {
  private readonly map = new Map<string, CacheEntry>();
  readonly maxEntries: number;

  constructor(maxEntries = CRAWLER_DNS_CACHE_MAX) {
    this.maxEntries = maxEntries;
  }

  get size() {
    return this.map.size;
  }

  get(ip: string, now: number): boolean | null {
    const hit = this.map.get(ip);
    if (!hit) return null;
    if (hit.expires <= now) {
      this.map.delete(ip);
      return null;
    }
    this.map.delete(ip);
    this.map.set(ip, hit);
    return hit.ok;
  }

  set(ip: string, ok: boolean, now: number) {
    this.map.delete(ip);
    this.map.set(ip, { ok, expires: now + (ok ? POSITIVE_TTL_MS : NEGATIVE_TTL_MS) });
    while (this.map.size > this.maxEntries) {
      const oldest = this.map.keys().next().value;
      if (oldest === undefined) break;
      this.map.delete(oldest);
    }
  }

  clear() {
    this.map.clear();
  }
}

/** True when any forward address equals the original IP (IPv4-mapped forms compare equal). */
export function forwardDnsConfirmsIp(ip: string, addresses: readonly string[]): boolean {
  const want = crawlerIpBytes(ip);
  if (!want) return false;
  for (const addr of addresses) {
    const got = crawlerIpBytes(addr);
    if (got && got.length === want.length && got.every((b, i) => b === want[i])) return true;
  }
  return false;
}

export type CrawlerDnsFns = {
  reverse: (ip: string) => Promise<string[]>;
  lookup: (hostname: string) => Promise<string[]>;
};

/**
 * Forward-confirmed reverse DNS. Accepts only googlebot.com, google.com and search.msn.com names whose
 * forward lookup returns the same IP. Timeouts and lookup failures are a negative result.
 */
export async function verifyCrawlerByDns(ip: string, dns: CrawlerDnsFns): Promise<boolean> {
  if (!crawlerIpBytes(ip)) return false;
  let hosts: string[];
  try {
    hosts = await dns.reverse(ip);
  } catch {
    return false;
  }
  for (const host of hosts) {
    if (!isAllowedCrawlerHostname(host)) continue;
    try {
      const addrs = await dns.lookup(normalizeHostname(host));
      if (forwardDnsConfirmsIp(ip, addrs)) return true;
    } catch {
      continue;
    }
  }
  return false;
}
