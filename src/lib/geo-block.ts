/**
 * Country blocking helpers (pure functions, no I/O). Self-contained so tests can load this file directly.
 * The proxy uses these with a local DB-IP lookup (src/lib/geo-block.server.ts). Nothing here logs an IP.
 */

export const GEO_BLOCK_BODY = "Access restricted in your region.";
export const GEO_BLOCK_HEADERS = {
  "Cache-Control": "no-store",
  "Content-Type": "text/plain; charset=utf-8",
  "X-Robots-Tag": "noindex",
} as const;

const ISO2 = /^[A-Z]{2}$/;

type EnvLike = Record<string, string | undefined>;

/** Blocking is on unless GEO_BLOCK_ENABLED is "0". Default (unset) is on. */
export function geoBlockEnabled(env: EnvLike = process.env): boolean {
  return env.GEO_BLOCK_ENABLED !== "0";
}

/** ISO country codes to refuse. Default CN,IN. Empty tokens are dropped. */
export function blockedCountries(env: EnvLike = process.env): Set<string> {
  const raw = env.BLOCKED_COUNTRIES ?? "CN,IN";
  const out = new Set<string>();
  for (const part of raw.split(",")) {
    const code = part.trim().toUpperCase();
    if (ISO2.test(code)) out.add(code);
  }
  return out;
}

/**
 * Cloudflare's CF-IPCountry when it is a real 2-letter ISO code. XX (unknown) and T1 (Tor) are ignored so the
 * local DB-IP lookup can run instead.
 */
export function cfCountry(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const code = raw.trim().toUpperCase();
  if (!ISO2.test(code) || code === "XX" || code === "T1") return null;
  return code;
}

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

function ipBytes(ip: string): number[] | null {
  return parseIpv4(ip) ?? parseIpv6(ip);
}

/**
 * Loopback, private, link-local and other reserved addresses. These are never country-blocked: local
 * development, Render's health checker and internal hops must keep working. Unparseable input is not treated
 * as private (the caller fails open separately).
 */
export function isPrivateOrReservedIp(ip: string): boolean {
  const bytes = ipBytes(ip);
  if (!bytes) return false;
  if (bytes.length === 4) {
    const [a, b] = bytes;
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }
  if (bytes.every((x) => x === 0)) return true;
  if (bytes.slice(0, 15).every((x) => x === 0) && bytes[15] === 1) return true;
  if ((bytes[0] & 0xfe) === 0xfc) return true;
  if (bytes[0] === 0xfe && (bytes[1] & 0xc0) === 0x80) return true;
  if (bytes[0] === 0xff) return true;
  return false;
}

/** True when this ISO country is on the blocked list. Unknown or empty country fails open. */
export function isBlockedCountry(country: string | null | undefined, blocked: Set<string> = blockedCountries()): boolean {
  if (!country) return false;
  return blocked.has(country.toUpperCase());
}

export function isHealthPath(pathname: string): boolean {
  return pathname === "/api/health" || pathname === "/api/health/";
}

export type GeoBlockDecisionInput = {
  enabled: boolean;
  pathname: string;
  ip: string | null;
  cfCountryHeader: string | null;
  lookupCountry: (ip: string) => string | null;
  blocked?: Set<string>;
};

/**
 * Whether this request should be refused. Fail open when the IP cannot be parsed or the country is unknown.
 * Private IPs and /api/health are always allowed. The request is identified by IP only. Genuine Googlebot and Bingbot
 * are exempted later, by IP, in geoBlockResponse (src/lib/geo-block.server.ts) and only after this returns true.
 */
export function shouldBlockRequest(input: GeoBlockDecisionInput): boolean {
  if (!input.enabled) return false;
  if (isHealthPath(input.pathname)) return false;
  if (input.ip && isPrivateOrReservedIp(input.ip)) return false;
  const fromHeader = cfCountry(input.cfCountryHeader);
  let country = fromHeader;
  if (!country) {
    if (!input.ip) return false;
    try {
      country = input.lookupCountry(input.ip);
    } catch {
      return false;
    }
  }
  return isBlockedCountry(country, input.blocked ?? blockedCountries());
}
