// App-level country blocking: CN/IN refused, US and private IPs allowed, health and the off switch exempt.
// Decision helpers live in src/lib/geo-block.ts (self-contained, like the other modules tests import).
import { test, before } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import { clientIp } from "../src/lib/geo.ts";
import {
  GEO_BLOCK_BODY, GEO_BLOCK_HEADERS, blockedCountries, cfCountry, geoBlockEnabled, isBlockedCountry,
  isHealthPath, isPrivateOrReservedIp, shouldBlockRequest,
} from "../src/lib/geo-block.ts";
import {
  CRAWLER_DNS_CACHE_MAX, CrawlerDnsCache, bundledCrawlerPrefixCount, forwardDnsConfirmsIp,
  isAllowedCrawlerHostname, isListedSearchCrawlerIp, verifyCrawlerByDns,
} from "../src/lib/crawler-verify.ts";
import { parseCrawlerIpList } from "../scripts/refresh-crawler-ips.mjs";
import { MmdbReader } from "../src/lib/mmdb.ts";

const COUNTRY_MMDB = process.env.DBIP_COUNTRY_MMDB_PATH || new URL("../data/geo/dbip-country-lite.mmdb", import.meta.url).pathname;
const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");

function ensureCountryDb() {
  if (fs.existsSync(COUNTRY_MMDB) && fs.statSync(COUNTRY_MMDB).size > 1_000_000) return;
  const r = spawnSync(process.execPath, ["scripts/fetch-dbip.mjs"], {
    cwd: new URL("..", import.meta.url).pathname,
    env: { ...process.env, DBIP_COUNTRY_ONLY: "1" },
    stdio: "inherit",
  });
  if (r.status !== 0 || !fs.existsSync(COUNTRY_MMDB)) {
    throw new Error("DB-IP Country Lite is required for geo-block tests (npm run fetch:dbip-country)");
  }
}

let reader;
before(() => {
  ensureCountryDb();
  reader = new MmdbReader(COUNTRY_MMDB);
});

const hdr = (h) => (name) => {
  const want = name.toLowerCase();
  for (const [k, v] of Object.entries(h)) if (k.toLowerCase() === want) return v;
  return null;
};

function lookupCountry(ip) {
  const rec = reader.get(ip);
  const code = rec?.country?.iso_code;
  return typeof code === "string" ? code.toUpperCase() : null;
}

function decideCountry(headers, pathname = "/", env = {}) {
  const get = hdr(headers);
  return shouldBlockRequest({
    enabled: geoBlockEnabled(env),
    pathname,
    ip: clientIp(get),
    cfCountryHeader: get("cf-ipcountry"),
    lookupCountry,
    blocked: blockedCountries(env),
  });
}

/** Country block, then listed crawler IPs. Live reverse DNS is not used here. */
function decide(headers, pathname = "/", env = {}) {
  if (!decideCountry(headers, pathname, env)) return false;
  const ip = clientIp(hdr(headers));
  if (ip && isListedSearchCrawlerIp(ip)) return false;
  return true;
}

function blockedResponse(headers, pathname = "/", env = {}) {
  if (!decide(headers, pathname, env)) return null;
  return { status: 403, headers: GEO_BLOCK_HEADERS, body: GEO_BLOCK_BODY };
}

test("helpers: default blocked list, CF-IPCountry validation, private IPs, health path", () => {
  assert.equal(geoBlockEnabled({}), true);
  assert.equal(geoBlockEnabled({ GEO_BLOCK_ENABLED: "1" }), true);
  assert.equal(geoBlockEnabled({ GEO_BLOCK_ENABLED: "0" }), false);
  assert.deepEqual([...blockedCountries({})].sort(), ["CN", "IN"]);
  assert.equal(cfCountry("cn"), "CN");
  assert.equal(cfCountry("US"), "US");
  assert.equal(cfCountry("XX"), null);
  assert.equal(cfCountry("T1"), null);
  assert.equal(cfCountry("USA"), null);
  assert.equal(isBlockedCountry("CN"), true);
  assert.equal(isBlockedCountry("IN"), true);
  assert.equal(isBlockedCountry("US"), false);
  assert.equal(isBlockedCountry(null), false);
  for (const ip of ["127.0.0.1", "::1", "10.0.0.1", "192.168.1.9", "172.16.0.1", "169.254.1.1"]) {
    assert.equal(isPrivateOrReservedIp(ip), true, ip);
  }
  assert.equal(isPrivateOrReservedIp("8.8.8.8"), false);
  assert.equal(isPrivateOrReservedIp("223.5.5.5"), false);
  assert.equal(isHealthPath("/api/health"), true);
  assert.equal(isHealthPath("/"), false);
});

test("Country Lite resolves the sample CN, IN and US addresses", () => {
  assert.equal(reader.metadata.database_type, "DBIP-Country-Lite");
  assert.equal(lookupCountry("223.5.5.5"), "CN");
  assert.equal(lookupCountry("49.36.0.1"), "IN");
  assert.equal(lookupCountry("8.8.8.8"), "US");
});

test("known CN IP via CF-Connecting-IP returns 403 with Cache-Control: no-store", () => {
  const res = blockedResponse({ "cf-connecting-ip": "223.5.5.5" });
  assert.ok(res);
  assert.equal(res.status, 403);
  assert.equal(res.headers["Cache-Control"], "no-store");
  assert.equal(res.headers["X-Robots-Tag"], "noindex");
  assert.equal(res.body, "Access restricted in your region.");
});

test("known IN IP via CF-Connecting-IP returns 403", () => {
  const res = blockedResponse({ "cf-connecting-ip": "49.36.0.1" });
  assert.ok(res);
  assert.equal(res.status, 403);
  assert.equal(res.headers["Cache-Control"], "no-store");
});

test("known US IP is allowed through", () => {
  assert.equal(blockedResponse({ "cf-connecting-ip": "8.8.8.8" }), null);
  assert.equal(blockedResponse({ "x-forwarded-for": "8.8.8.8, 10.0.0.1" }), null);
});

test("loopback and private IPs are allowed", () => {
  for (const ip of ["127.0.0.1", "::1", "10.1.2.3", "192.168.0.20"]) {
    assert.equal(blockedResponse({ "cf-connecting-ip": ip }), null, ip);
  }
});

test("/api/health is allowed even with a CN or IN CF-Connecting-IP", () => {
  assert.equal(blockedResponse({ "cf-connecting-ip": "223.5.5.5" }, "/api/health"), null);
  assert.equal(blockedResponse({ "cf-connecting-ip": "49.36.0.1" }, "/api/health"), null);
});

test("GEO_BLOCK_ENABLED=0 bypasses blocking", () => {
  assert.equal(blockedResponse({ "cf-connecting-ip": "223.5.5.5" }, "/", { GEO_BLOCK_ENABLED: "0" }), null);
  assert.equal(blockedResponse({ "cf-connecting-ip": "49.36.0.1" }, "/", { GEO_BLOCK_ENABLED: "0" }), null);
});

test("unparseable IP and a missing country fail open; spoofable User-Agent is never an exemption", () => {
  assert.equal(blockedResponse({ "cf-connecting-ip": "not-an-ip" }), null);
  assert.equal(blockedResponse({}), null);
  assert.equal(blockedResponse({ "cf-connecting-ip": "223.5.5.5", "user-agent": "Googlebot/2.1" })?.status, 403);
  assert.equal(blockedResponse({ "cf-connecting-ip": "49.36.0.1", "user-agent": "Mozilla/5.0 (compatible; bingbot/2.0)" })?.status, 403);
  assert.equal(shouldBlockRequest({
    enabled: true, pathname: "/", ip: "8.8.8.8", cfCountryHeader: null,
    lookupCountry: () => { throw new Error("db missing"); },
  }), false);
  assert.doesNotMatch(read("src/lib/geo-block.server.ts"), /user-agent/i);
  assert.doesNotMatch(read("src/lib/crawler-verify.ts"), /user-agent/i);
  assert.doesNotMatch(read("src/lib/crawler-verify.server.ts"), /user-agent/i);
  assert.doesNotMatch(read("src/proxy.ts"), /user-agent/i);
});

test("bundled official Google and Bing ranges include the IN/CN crawler prefixes", () => {
  const google = JSON.parse(read("src/data/crawlers/googlebot.json"));
  const bing = JSON.parse(read("src/data/crawlers/bingbot.json"));
  parseCrawlerIpList(google, "googlebot");
  parseCrawlerIpList(bing, "bingbot");
  assert.ok(google.prefixes.some((p) => p.ipv4Prefix === "34.100.182.96/28"));
  assert.ok(google.prefixes.some((p) => p.ipv6Prefix));
  assert.ok(bing.prefixes.some((p) => p.ipv4Prefix === "139.217.52.0/28"));
  assert.ok(bing.prefixes.some((p) => p.ipv4Prefix === "52.130.224.112/28"));
  assert.ok(bing.prefixes.some((p) => p.ipv4Prefix === "20.43.120.16/28"));
  assert.ok(bundledCrawlerPrefixCount() >= google.prefixes.length + bing.prefixes.length);
  assert.match(read("scripts/refresh-crawler-ips.mjs"), /developers\.google\.com\/static\/search\/apis\/ipranges\/googlebot\.json/);
  assert.match(read("scripts/refresh-crawler-ips.mjs"), /www\.bing\.com\/toolbox\/bingbot\.json/);
  assert.doesNotMatch(read("package.json"), /refresh:crawler-ips.*build|build.*refresh:crawler-ips/);
  assert.doesNotMatch(read("src/lib/crawler-verify.ts"), /fetch\(/);
  assert.doesNotMatch(read("src/lib/crawler-verify.server.ts"), /fetch\(/);
});

test("listed Google and Bing IPs in IN/CN are allowed; ordinary CN/IN IPs stay blocked", () => {
  assert.equal(lookupCountry("34.100.182.96"), "IN");
  assert.equal(lookupCountry("139.217.52.1"), "CN");
  assert.equal(lookupCountry("52.130.224.113"), "CN");
  assert.equal(lookupCountry("20.43.120.17"), "IN");
  for (const ip of ["34.100.182.96", "34.100.182.111", "139.217.52.1", "52.130.224.113", "20.43.120.17"]) {
    assert.equal(isListedSearchCrawlerIp(ip), true, ip);
    assert.equal(blockedResponse({ "cf-connecting-ip": ip }), null, ip);
    assert.equal(blockedResponse({ "cf-connecting-ip": ip, "user-agent": "Mozilla/5.0" }), null, ip);
  }
  assert.equal(blockedResponse({ "cf-connecting-ip": "223.5.5.5" })?.status, 403);
  assert.equal(blockedResponse({ "cf-connecting-ip": "49.36.0.1" })?.status, 403);
  assert.equal(isListedSearchCrawlerIp("34.100.182.95"), false);
  assert.equal(isListedSearchCrawlerIp("34.100.182.112"), false);
  assert.equal(isListedSearchCrawlerIp("139.217.52.16"), false);
});

test("IPv6: listed Google crawler range is allowed in a blocked country; ordinary CN/IN IPv6 stays blocked", () => {
  assert.equal(isListedSearchCrawlerIp("2001:4860:4801:10::1"), true);
  assert.equal(isListedSearchCrawlerIp("2001:4860:4801:10:ffff::abcd"), true);
  assert.equal(blockedResponse({ "cf-connecting-ip": "2001:4860:4801:10::1", "cf-ipcountry": "IN" }), null);
  assert.equal(blockedResponse({ "cf-connecting-ip": "2001:4860:4801:10::1", "cf-ipcountry": "CN" }), null);
  assert.equal(lookupCountry("2400:3200::1"), "CN");
  assert.equal(lookupCountry("2405:200:800::1"), "IN");
  assert.equal(blockedResponse({ "cf-connecting-ip": "2400:3200::1" })?.status, 403);
  assert.equal(blockedResponse({ "cf-connecting-ip": "2405:200:800::1" })?.status, 403);
  assert.equal(blockedResponse({ "cf-connecting-ip": "2400:3200::1", "user-agent": "Googlebot/2.1" })?.status, 403);
  assert.equal(isListedSearchCrawlerIp("2001:4860:4801:ffff::1"), false);
});

test("reverse-DNS hostnames: googlebot.com, google.com and search.msn.com only", () => {
  assert.equal(isAllowedCrawlerHostname("crawl-66-249-64-1.googlebot.com"), true);
  assert.equal(isAllowedCrawlerHostname("rate-limited-proxy-66-249-64-1.google.com"), true);
  assert.equal(isAllowedCrawlerHostname("msnbot-157-55-39-1.search.msn.com"), true);
  assert.equal(isAllowedCrawlerHostname("GOOGLEBOT.COM."), true);
  assert.equal(isAllowedCrawlerHostname("geo-crawl-1.googleusercontent.com"), false);
  assert.equal(isAllowedCrawlerHostname("googleusercontent.com"), false);
  assert.equal(isAllowedCrawlerHostname("evilgoogle.com"), false);
  assert.equal(isAllowedCrawlerHostname("notgooglebot.com"), false);
  assert.equal(isAllowedCrawlerHostname("search.msn.com.evil.test"), false);
  assert.equal(forwardDnsConfirmsIp("66.249.64.1", ["66.249.64.1"]), true);
  assert.equal(forwardDnsConfirmsIp("66.249.64.1", ["8.8.8.8"]), false);
});

test("forward-confirmed reverse DNS can allow an unlisted crawler and never uses User-Agent", async () => {
  const dnsOk = {
    reverse: async () => ["crawl-203-0-113-10.googlebot.com"],
    lookup: async () => ["203.0.113.10"],
  };
  const dnsCloud = {
    reverse: async () => ["1.2.3.4.bc.googleusercontent.com"],
    lookup: async () => ["203.0.113.10"],
  };
  const dnsMismatch = {
    reverse: async () => ["crawl-203-0-113-10.googlebot.com"],
    lookup: async () => ["198.51.100.1"],
  };
  const dnsBing = {
    reverse: async () => ["msnbot-203-0-113-10.search.msn.com"],
    lookup: async () => ["203.0.113.10"],
  };
  assert.equal(await verifyCrawlerByDns("203.0.113.10", dnsOk), true);
  assert.equal(await verifyCrawlerByDns("203.0.113.10", dnsBing), true);
  assert.equal(await verifyCrawlerByDns("203.0.113.10", dnsCloud), false);
  assert.equal(await verifyCrawlerByDns("203.0.113.10", dnsMismatch), false);
  assert.equal(isListedSearchCrawlerIp("203.0.113.10"), false);
  assert.equal(isListedSearchCrawlerIp("34.100.182.96"), true);
});

test("rDNS cache is bounded", () => {
  const cache = new CrawlerDnsCache();
  for (let i = 0; i < CRAWLER_DNS_CACHE_MAX + 20; i++) {
    const ip = i < 256 ? "198.51.100." + i : "192.0.2." + (i - 256);
    cache.set(ip, i % 2 === 0, 10_000 + i);
  }
  assert.ok(cache.size <= CRAWLER_DNS_CACHE_MAX);
  assert.equal(cache.get("198.51.100.0", 10_000), null);
  assert.equal(cache.get("192.0.2.19", 10_000 + CRAWLER_DNS_CACHE_MAX + 19), false);
});

test("proxy enforces the block before the canonical redirect and still excludes the health check", () => {
  const src = read("src/proxy.ts");
  assert.match(src, /geoBlockResponse\(request\)/);
  assert.ok(src.indexOf("geoBlockResponse(request)") < src.indexOf("canonicalRedirect("), "geo block must run before the onrender/www redirect");
  assert.match(src, /api\/health/);
  assert.match(src, /getoutdoorkitchen\.onrender\.com|Render hostname/);
  assert.match(read("src/lib/geo-block.server.ts"), /lookupCountry/);
  assert.match(read("src/lib/geo-block.server.ts"), /dbip-country-lite\.mmdb/);
  assert.match(read("src/lib/geo-block.server.ts"), /isVerifiedSearchCrawler/);
  assert.match(read("src/proxy.ts"), /await geoBlockResponse\(request\)/);
  assert.match(read("render.yaml"), /healthCheckPath: \/api\/health/);
  assert.match(read("render.yaml"), /BLOCKED_COUNTRIES/);
  assert.match(read("src/lib/geo.server.ts"), /iso_code/);
  assert.match(read("scripts/fetch-dbip.mjs"), /dbip-country-lite|kind: \"country\"/);
});
