// Visitor location: IP header parsing, the DB-IP reader, nearest-city selection and the city-queue upsert.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {
  clientIp, placeFromRecord, citySlug, nearestCities, nearestLiveCities, isCovered, inUsBounds, stateCode,
  QueueLimiter, recordCityRequest, COVERED_KM, MAX_PENDING_REQUESTS, aboutMiles, nearbyPayload,
} from "../src/lib/geo.ts";
import { parseIp, MmdbReader } from "../src/lib/mmdb.ts";
import { candidateMonths } from "../scripts/fetch-dbip.mjs";

const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const cities = JSON.parse(read("src/content/cities.json")).cities;
const city = (slug) => cities.find((c) => c.slug === slug);
const hdr = (h) => (name) => h[name] ?? null;

test("clientIp: CF-Connecting-IP first, then True-Client-IP, then the first X-Forwarded-For hop", () => {
  assert.equal(clientIp(hdr({ "cf-connecting-ip": "24.27.0.1", "x-forwarded-for": "8.8.8.8, 10.0.0.1" })), "24.27.0.1");
  assert.equal(clientIp(hdr({ "true-client-ip": "24.27.0.1", "x-forwarded-for": "8.8.8.8, 10.0.0.1" })), "24.27.0.1");
  assert.equal(clientIp(hdr({ "cf-connecting-ip": "not an ip", "true-client-ip": "24.27.0.1", "x-forwarded-for": "8.8.8.8" })), "24.27.0.1");
  assert.equal(clientIp(hdr({ "x-forwarded-for": "24.27.0.1, 172.70.1.2, 10.0.0.1" })), "24.27.0.1");
  assert.equal(clientIp(hdr({ "x-forwarded-for": " 2600:1700:abc::1 , 10.0.0.1" })), "2600:1700:abc::1");
  assert.equal(clientIp(hdr({ "x-forwarded-for": "24.27.0.1:51234" })), "24.27.0.1");
  assert.equal(clientIp(hdr({ "x-forwarded-for": "[2600:1700::1]:443" })), "2600:1700::1");
  // A malformed CF header falls back to X-Forwarded-For.
  assert.equal(clientIp(hdr({ "cf-connecting-ip": "not an ip", "x-forwarded-for": "24.27.0.1" })), "24.27.0.1");
  assert.equal(clientIp(hdr({ "x-forwarded-for": "999.1.1.1" })), null);
  assert.equal(clientIp(hdr({ "x-forwarded-for": "<script>" })), null);
  assert.equal(clientIp(hdr({})), null);
});

test("parseIp: IPv4, IPv6 and IPv4-mapped IPv6", () => {
  assert.deepEqual(parseIp("24.27.0.1"), [24, 27, 0, 1]);
  assert.deepEqual(parseIp("::ffff:24.27.0.1"), [24, 27, 0, 1]);
  assert.equal(parseIp("2001:db8::1").length, 16);
  assert.deepEqual(parseIp("2001:db8::1").slice(0, 4), [0x20, 0x01, 0x0d, 0xb8]);
  assert.equal(parseIp("2001:db8::1")[15], 1);
  for (const bad of ["", "1.2.3", "256.1.1.1", "1::2::3", "gggg::1", "1.2.3.4.5"]) assert.equal(parseIp(bad), null, bad);
});

const dallasRecord = {
  city: { names: { en: "Dallas" } },
  country: { iso_code: "US" },
  location: { latitude: 32.7767, longitude: -96.797 },
  subdivisions: [{ names: { en: "Texas" } }],
};

test("placeFromRecord keeps only real US cities from DB-IP", () => {
  assert.deepEqual(placeFromRecord(dallasRecord), { city: "Dallas", state: "TX", lat: 32.7767, lng: -96.797 });
  assert.equal(placeFromRecord({ ...dallasRecord, country: { iso_code: "CA" } }), null);
  assert.equal(placeFromRecord({ ...dallasRecord, city: { names: { en: "<b>x</b>" } } }), null);
  assert.equal(placeFromRecord({ ...dallasRecord, city: undefined }), null);
  assert.equal(placeFromRecord({ ...dallasRecord, subdivisions: [{ names: { en: "Ontario" } }] }), null);
  assert.equal(placeFromRecord({ ...dallasRecord, location: {} }), null);
  assert.equal(placeFromRecord(null), null);
  assert.equal(stateCode("District of Columbia"), "DC");
  assert.equal(stateCode("Wyoming"), "WY");
});

test("citySlug matches the cities.json slug shape", () => {
  assert.equal(citySlug("St. Louis", "MO"), "st-louis-mo");
  assert.equal(citySlug("Salt Lake City", "UT"), "salt-lake-city-ut");
  assert.equal(citySlug("Coeur d'Alene", "ID"), "coeur-dalene-id");
  assert.equal(citySlug("Winston-Salem", "NC"), "winston-salem-nc");
  assert.equal(citySlug("Cañon City", "CO"), "canon-city-co");
  for (const c of cities) assert.equal(citySlug(c.name, c.state), c.slug, c.name);
});

test("nearest cities: Dallas first, then Fort Worth, then the next closest", () => {
  const dallas = { lat: 32.7767, lng: -96.797 };
  const near = nearestCities(dallas, cities, 4);
  assert.deepEqual(near.map((c) => c.slug), ["dallas-tx", "fort-worth-tx", "austin-tx", "oklahoma-city-ok"]);
  assert.ok(near[0].miles < 10 && near[1].miles > 20 && near[1].miles < 40, JSON.stringify(near.map((c) => c.miles)));
  // Only live (indexable) cities are offered.
  const statuses = cities.map((c) => ({ ...c, disposition: c.slug === "fort-worth-tx" ? "noindex" : "index" }));
  const five = nearestCities(dallas, cities, 5).map((c) => c.slug).filter((s) => s !== "fort-worth-tx");
  assert.deepEqual(nearestLiveCities(dallas, statuses).map((c) => c.slug), five);
  assert.equal(five[0], "dallas-tx");
  assert.deepEqual(nearestLiveCities(dallas, []), []);
});

test("coverage: within about 25 miles of a city center", () => {
  assert.equal(COVERED_KM, 40);
  const plano = { lat: 33.0198, lng: -96.6989 }; // about 18 mi from Dallas
  const lubbock = { lat: 33.5779, lng: -101.8552 };
  assert.equal(isCovered(plano, [city("dallas-tx")]), true);
  assert.equal(isCovered(lubbock, cities), false);
  assert.equal(inUsBounds(32.78, -96.8), true);
  assert.equal(inUsBounds(61.2, -149.9), true); // Anchorage
  assert.equal(inUsBounds(51.5, -0.12), false); // London
  assert.equal(inUsBounds(NaN, -96), false);
});

/** In-memory stand-in for prisma.cityRequest. */
function fakeQueue() {
  const rows = new Map();
  const calls = [];
  return {
    rows,
    calls,
    cityRequest: {
      async findUnique({ where }) { calls.push("findUnique"); const r = rows.get(where.key); return r ? { id: r.id, status: r.status } : null; },
      async update({ where, data }) {
        calls.push("update");
        const r = rows.get(where.key);
        r.requestCount += data.requestCount.increment;
        r.lastRequestedAt = data.lastRequestedAt;
      },
      async create({ data }) {
        calls.push("create");
        if (rows.has(data.key)) throw Object.assign(new Error("unique"), { code: "P2002" });
        rows.set(data.key, { id: "r" + rows.size, ...data });
      },
      async count({ where }) { calls.push("count"); return [...rows.values()].filter((r) => r.status === where.status).length; },
    },
  };
}

const lubbock = { city: "Lubbock", state: "TX", lat: 33.5779, lng: -101.8552 };

test("queue upsert: creates once, then counts; deduped on the city slug; rate-limited", async () => {
  const q = fakeQueue();
  const limiter = new QueueLimiter({ cityWindowMs: 3_600_000 });
  const t0 = new Date("2026-12-12T10:00:00Z");
  assert.equal(await recordCityRequest(q, lubbock, { known: cities, limiter, now: t0 }), "queued");
  const row = q.rows.get("lubbock-tx");
  assert.deepEqual({ city: row.city, state: row.state, requestCount: row.requestCount, status: row.status }, { city: "Lubbock", state: "TX", requestCount: 1, status: "pending" });
  assert.equal(row.firstRequestedAt, t0);
  // Same city within the window: no database call at all.
  const before = q.calls.length;
  assert.equal(await recordCityRequest(q, lubbock, { known: cities, limiter, now: new Date(t0.getTime() + 60_000) }), "rate_limited");
  assert.equal(q.calls.length, before);
  // After the window: counted on the same row.
  const t1 = new Date(t0.getTime() + 2 * 3_600_000);
  assert.equal(await recordCityRequest(q, { ...lubbock, lat: 33.58 }, { known: cities, limiter, now: t1 }), "counted");
  assert.equal(q.rows.size, 1);
  assert.equal(row.requestCount, 2);
  assert.equal(row.lastRequestedAt, t1);
  // Nothing but the city is stored.
  assert.deepEqual(Object.keys(row).sort(), ["city", "firstRequestedAt", "id", "key", "lastRequestedAt", "lat", "lng", "requestCount", "state", "status"]);
});

test("queue upsert: covered cities are never written; a concurrent create is counted; the queue has a cap", async () => {
  const q = fakeQueue();
  const limiter = new QueueLimiter();
  const plano = { city: "Plano", state: "TX", lat: 33.0198, lng: -96.6989 };
  assert.equal(await recordCityRequest(q, plano, { known: cities, limiter }), "covered");
  assert.equal(q.calls.length, 0);
  // Another instance created the row between our read and our create.
  q.cityRequest.findUnique = async () => null;
  q.rows.set("lubbock-tx", { id: "x", key: "lubbock-tx", requestCount: 1, status: "pending" });
  assert.equal(await recordCityRequest(q, lubbock, { known: cities, limiter }), "counted");
  assert.equal(q.rows.get("lubbock-tx").requestCount, 2);
  const full = fakeQueue();
  full.cityRequest.count = async () => MAX_PENDING_REQUESTS;
  assert.equal(await recordCityRequest(full, { city: "Amarillo", state: "TX", lat: 35.222, lng: -101.8313 }, { known: cities, limiter }), "queue_full");
  assert.equal(full.rows.size, 0);
});

test("queue limiter: global cap per minute and bounded memory", () => {
  const l = new QueueLimiter({ maxPerMinute: 3, maxKeys: 10 });
  const t = 1_000_000;
  assert.deepEqual(["a", "b", "c", "d"].map((k) => l.allow(k, t)), [true, true, true, false]);
  assert.equal(l.allow("d", t + 61_000), true);
  for (let i = 0; i < 100; i++) l.allow("k" + i, t + 120_000 + i * 61_000);
  assert.ok(l["perCity"].size <= 10);
});

test("DB-IP download tries this month, then last month", () => {
  assert.deepEqual(candidateMonths(new Date("2026-12-12T00:00:00Z")), ["2026-12", "2026-11"]);
  assert.deepEqual(candidateMonths(new Date("2027-01-01T05:00:00Z")), ["2027-01", "2026-12"]);
});

const MMDB = process.env.DBIP_TEST_MMDB || new URL("../data/geo/dbip-city-lite.mmdb", import.meta.url).pathname;
test("DB-IP reader: Dallas IP resolves to Dallas, TX; outside the US gives no place", { skip: !fs.existsSync(MMDB) && "no DB-IP file (npm run fetch:dbip)" }, () => {
  const r = new MmdbReader(MMDB);
  try {
    assert.equal(r.metadata.database_type, "DBIP-City-Lite");
    assert.equal(placeFromRecord(r.get("24.27.0.1"))?.city, "Dallas");
    assert.equal(placeFromRecord(r.get("::ffff:24.27.0.1"))?.state, "TX");
    assert.equal(placeFromRecord(r.get("1.1.1.1")), null); // Australia
    assert.equal(r.get("10.0.0.1"), null); // private
    assert.equal(r.get("nonsense"), null);
  } finally {
    r.close();
  }
});

test("distances read 'about N mi', rounded to 5, and are left out under 10 mi", () => {
  assert.equal(aboutMiles(2), null);
  assert.equal(aboutMiles(9.6), null);
  assert.equal(aboutMiles(10), 10);
  assert.equal(aboutMiles(23), 25);
  assert.equal(aboutMiles(288), 290);
});

test("/api/nearby payload: nearest city card plus three rows, real builder counts, queued and far notes", () => {
  const statuses = cities.map((c) => ({ ...c, disposition: "index", verified: 7 }));
  const dallas = { lat: 32.7767, lng: -96.797 };
  const p = nearbyPayload(dallas, statuses, { place: { city: "Dallas", state: "TX" } });
  assert.equal(p.status, "ok");
  assert.deepEqual(p.nearest, { name: "Dallas", state: "TX", path: "/contractors/dallas-tx", builders: 7, about: null, live: true });
  assert.deepEqual(p.others.map((c) => c.name), ["Fort Worth", "Austin", "Oklahoma City"]);
  assert.equal(p.others[0].about, 30);
  assert.equal(p.uncovered, false);
  assert.equal(p.far, false);
  // A noindex city can be offered here (it has a page), a 404 city cannot.
  const mixed = statuses.map((c) => (c.slug === "dallas-tx" ? { ...c, disposition: "noindex", verified: 4 } : c.slug === "fort-worth-tx" ? { ...c, disposition: "not_rendered" } : c));
  const q = nearbyPayload(dallas, mixed);
  assert.equal(q.nearest.live, false);
  assert.equal(q.nearest.builders, 4);
  assert.ok(!q.others.some((c) => c.name === "Fort Worth"));
  assert.equal(q.place, null);
  // A visitor in a city we don't cover: uncovered, on the list only if the queue took it; over 150 mi is "far".
  const boise = { lat: 43.615, lng: -116.2023 };
  const live = statuses.filter((c) => c.slug !== "boise-id");
  const b = nearbyPayload(boise, live, { place: { city: "Boise", state: "ID" }, onList: true });
  assert.equal(b.uncovered, true);
  assert.equal(b.onList, true);
  assert.equal(b.nearest.name, "Spokane");
  assert.equal(b.far, true);
  assert.equal(nearbyPayload(boise, live, { place: { city: "Boise", state: "ID" }, onList: false }).onList, false);
  // Coordinates from "Use my location" never claim a queued city.
  assert.equal(nearbyPayload(boise, live).uncovered, false);
  assert.equal(nearbyPayload(null, statuses, { status: "non_us" }).status, "non_us");
  assert.equal(nearbyPayload(dallas, []).status, "none");
  // Nothing about the visitor's own position is returned.
  assert.doesNotMatch(JSON.stringify(p), /32\.77|-96\.79/);
});

test("hub and home HTML is the same for everyone; the per-visitor part is GET /api/nearby (private, no-store)", () => {
  for (const p of ["src/app/contractors/page.tsx", "src/app/page.tsx"]) {
    const src = read(p);
    assert.match(src, /<NearYou/, p);
    assert.doesNotMatch(src, /next\/headers|visitorLocation|use cache/, p);
  }
  const api = read("src/app/api/nearby/route.ts");
  assert.match(api, /"Cache-Control": "private, no-store"/);
  assert.match(api, /queueCityIfUncovered/);
  assert.match(read("src/components/NearYou.tsx"), /fetch\("\/api\/nearby"/);
  assert.match(read("src/components/NearYou.tsx"), /aria-live="polite"/);
  // The IP is never logged.
  assert.doesNotMatch(read("src/lib/geo.server.ts"), /console\.(log|error|warn)\([^)]*\bip\b/);
  assert.match(read("src/components/Footer.tsx"), /Location data by <a href="https:\/\/db-ip\.com"/);
  // Full city list: native <details>, collapsed by default, real links grouped by state; live cities only.
  const dir = read("src/components/CityDirectory.tsx");
  assert.match(dir, /<details id="all-cities"/);
  assert.doesNotMatch(dir, /<details[^>]*\bopen\b/);
  assert.match(dir, /<Link href=\{c\.path\}>\{c\.name\}<\/Link>/);
  assert.match(read("src/app/contractors/page.tsx"), /for \(const c of live\)/);
  // Words the UI must not use.
  for (const f of ["src/components/NearYou.tsx", "src/components/CityDirectory.tsx"]) {
    const ui = read(f).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
    assert.doesNotMatch(ui, />[^<{]*\b(IP|detected|tracking)\b/i, f);
  }
});
