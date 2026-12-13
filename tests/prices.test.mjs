import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { entryProblems, mergePrices, toPriceTable, checkedLabel, staleIds, wagesFor } from "../src/lib/price-data.ts";
import { estimate, blockCount, usd } from "../src/lib/estimate.ts";
import { rangeOf, recompute, extractPagePrices, shopifyJsonUrl, shopifyPrices, closest, acceptPrice, nextOewsUrl, mergeSnapshot } from "../scripts/prices/refresh-lib.mjs";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const prices = JSON.parse(read("src/content/prices.json"));
const cat = JSON.parse(read("src/content/calculator.json"));
const cities = JSON.parse(read("src/content/cities.json")).cities;
const ids = cat.rows.flatMap((r) => r.items.map((i) => i.id));
const names = Object.fromEntries(cat.rows.flatMap((r) => r.items.map((i) => [i.id, i.name])));
const utilityIds = cat.rows[cat.rows.length - 1].items.map((i) => i.id);
const DATE = /^\d{4}-\d{2}-\d{2}$/;

test("price file: every entry has low/high, unit, source name, https source URL, checked date and 3+ products", () => {
  for (const [id, e] of [...Object.entries(prices.items), ...Object.entries(prices.materials)]) {
    assert.deepEqual(entryProblems(e), [], id);
    for (const s of e.samples) {
      assert.match(s.url, /^https:\/\//, id);
      assert.match(s.checkedAt, DATE, id);
      assert.ok(s.retailer && s.title, id);
    }
  }
});

test("price file: ranges follow the documented rule from the products listed", () => {
  for (const [id, e] of [...Object.entries(prices.items), ...Object.entries(prices.materials)]) {
    const r = rangeOf(e.samples.map((s) => s.price / (e.divisor || 1)));
    assert.ok(Math.abs(r.low - e.low) < 0.01 && Math.abs(r.high - e.high) < 0.01, id + " " + JSON.stringify([r, e.low, e.high]));
    assert.ok(e.method.startsWith(r.method), id);
  }
});

test("price file: no BBQGuys, no affiliate or tracking parameters, no query strings on product links", () => {
  const text = JSON.stringify(prices);
  assert.doesNotMatch(text, /bbqguys/i);
  for (const e of [...Object.values(prices.items), ...Object.values(prices.materials)])
    for (const s of e.samples) {
      assert.doesNotMatch(s.url, /[?#]/, s.url);
      assert.doesNotMatch(s.url, /affiliate|\btag=|utm_|srsltid|clickid/i, s.url);
    }
});

test("price file: every calculator item is priced, listed as 'get a quote' with a reason, or a utility priced from units", () => {
  const unitPriced = new Set(["gas-line", "electrical-gfci", "plumbing-and-drain", "water-line-hose-bib"]);
  for (const id of ids) assert.ok(prices.items[id] || prices.unpriced[id] || unitPriced.has(id), id);
  for (const id of Object.keys(prices.items)) assert.ok(ids.includes(id), "unknown item " + id);
  for (const [id, why] of Object.entries(prices.unpriced)) assert.ok(ids.includes(id) && why.length > 10, id);
});

test("wages: every GOK city has BLS wages for all four trades, metro first, with the level recorded", () => {
  for (const c of cities) {
    const w = prices.wages.cities[c.slug];
    assert.ok(w, c.slug);
    for (const o of ["brickmason", "electrician", "plumber", "laborer"]) {
      const s = w.wages[o];
      assert.ok(s.p25 > 0 && s.p25 <= s.median && s.median <= s.p75, c.slug + " " + o);
      assert.ok(["metro", "state", "national"].includes(s.level), c.slug + " " + o);
    }
  }
  assert.match(prices.wages.sourceUrl, /^https:\/\/www\.bls\.gov\//);
  assert.equal(wagesFor(prices, "nowhere-xx").brickmason.level, "national");
  assert.equal(wagesFor(prices, null, "TX").electrician.level, "state");
});

test("labor: dollar figures only for lines with a cited source; the rest are named as quote-only", () => {
  for (const k of ["masonry", "electrical"]) {
    assert.match(prices.labor[k].sourceUrl, /^https:\/\//);
    assert.match(prices.labor[k].checkedAt, DATE);
  }
  for (const k of ["gas-line", "plumbing-and-drain", "countertopInstall", "permits"]) assert.ok(prices.labor.quoteOnly[k]);
});

const table = toPriceTable(prices);
const plan = { ...cat.defaults, city: "austin-tx" };

test("range math: total is the sum of the priced lines and low <= high everywhere", () => {
  const e = estimate(table, plan, utilityIds, names);
  let low = 0, high = 0;
  for (const l of e.lines) if (l.range) {
    assert.ok(l.range.low <= l.range.high, l.key);
    low += l.range.low;
    high += l.range.high;
  }
  assert.ok(Math.abs(e.total.low - low) < 1e-6 && Math.abs(e.total.high - high) < 1e-6);
  assert.equal(e.lines.find((l) => l.key === "permits").range, null);
});

test("range math: items without a price are never estimated, they are listed as 'get a quote'", () => {
  const unpricedId = Object.keys(prices.unpriced)[0];
  const a = estimate(table, { ...plan, items: ["built-in-gas-grill"] }, utilityIds, names);
  const b = estimate(table, { ...plan, items: ["built-in-gas-grill", unpricedId] }, utilityIds, names);
  assert.deepEqual(a.lines.find((l) => l.key === "appliances").range, b.lines.find((l) => l.key === "appliances").range);
  assert.ok(b.lines.find((l) => l.key === "appliances").quote.includes(names[unpricedId]));
  const g = prices.items["built-in-gas-grill"];
  assert.deepEqual(a.lines.find((l) => l.key === "appliances").range, { low: g.low, high: g.high });
});

test("range math: block core, countertop per sq ft and the GFCI circuit use the file's numbers", () => {
  assert.equal(blockCount(14, 2.5, 4), Math.ceil(4 * (2 * 10.5 + 2 * 1.875)));
  const e = estimate(table, { ...plan, ft: 14, top: "butcher-block", base: "brick", cover: "open", items: [], dist: "close" }, utilityIds, names);
  const cmu = prices.materials["cmu-block"];
  assert.deepEqual(e.lines.find((l) => l.key === "structure").range, { low: cmu.low * e.blocks, high: cmu.high * e.blocks });
  const bb = prices.materials["butcher-block"];
  const top = e.lines.find((l) => l.key === "countertops").range;
  assert.ok(Math.abs(top.low - bb.low * 35) < 1e-6 && Math.abs(top.high - bb.high * 35) < 1e-6);
  // a countertop with no sourced price shows no figure
  const p = estimate(table, { ...plan, top: "granite" }, utilityIds, names);
  assert.equal(p.lines.find((l) => l.key === "countertops").range, null);
  // mason labor: blocks / units-per-day * 8 h * wage (25th to 75th percentile)
  const w = prices.wages.cities["austin-tx"].wages.brickmason;
  const lab = e.lines.find((l) => l.key === "labor").range;
  assert.ok(Math.abs(lab.low - (e.blocks / 190) * 8 * w.p25) < 1e-6);
  assert.ok(Math.abs(lab.high - (e.blocks / 135) * 8 * w.p75) < 1e-6);
  // GFCI circuit: cable per ft over the distance plus the outlet
  const u = estimate(table, { ...plan, items: ["electrical-gfci"], dist: "medium" }, utilityIds, names).lines.find((l) => l.key === "utilities").range;
  const c = prices.materials["uf-cable"], o = prices.materials["gfci"];
  assert.ok(Math.abs(u.low - (c.low * 15 + o.low)) < 1e-6 && Math.abs(u.high - (c.high * 40 + o.high)) < 1e-6);
  // gas line has no sourced hours or price: quote only
  const gas = estimate(table, { ...plan, items: ["gas-line"] }, utilityIds, names).lines.find((l) => l.key === "utilities");
  assert.equal(gas.range, null);
  assert.deepEqual(gas.quote, [names["gas-line"]]);
});

test("money is rounded for display", () => {
  assert.equal(usd(1234), "$1,230");
  assert.equal(usd(12345), "$12,300");
  assert.equal(usd(456.4), "$456");
  assert.equal(usd(2.236), "$2.24");
});

test("fallback: an empty or broken database row gives the file; a newer valid row wins entry by entry", () => {
  assert.equal(mergePrices(null, prices).from, "file");
  assert.equal(mergePrices(undefined, prices).prices, prices);
  assert.equal(mergePrices({ junk: true }, prices).from, "file");
  const db = structuredClone(prices);
  const id = "built-in-gas-grill";
  db.items[id] = { ...db.items[id], low: 1, high: 2, checkedAt: "2099-01-01", samples: db.items[id].samples.map((s) => ({ ...s, checkedAt: "2099-01-01" })) };
  db.items["kamado"] = { ...db.items["kamado"], sourceUrl: "not a url" }; // invalid -> file entry
  const m = mergePrices(db, prices);
  assert.equal(m.from, "mixed");
  assert.equal(m.prices.items[id].low, 1);
  assert.equal(m.prices.items.kamado.sourceUrl, prices.items.kamado.sourceUrl);
  // same rule in the refresh job
  assert.equal(mergeSnapshot(db, prices).items[id].low, 1);
  assert.deepEqual(mergeSnapshot(null, prices).items, prices.items);
});

test("checked label and staleness", () => {
  assert.equal(checkedLabel(prices), "Dec 2026");
  assert.deepEqual(staleIds(prices, new Date("2027-01-01")), []);
  assert.ok(staleIds(prices, new Date("2027-06-01")).length > 0);
});

test("refresh helpers: page price parsing, Shopify JSON, closest variant, jump guard, stale flag, OEWS check", () => {
  const html = '<script type="application/ld+json">{"@context":"https://schema.org","@type":"Product","offers":{"@type":"Offer","price":"1,299.00"}}<\/script><meta property="product:price:amount" content="1299">';
  assert.deepEqual(extractPagePrices(html), [1299, 1299]);
  assert.deepEqual(extractPagePrices('<script type="application/ld+json">[{"@type":"Product","offers":{"@type":"AggregateOffer","lowPrice":40,"highPrice":90}}]<\/script>'), [40]);
  assert.deepEqual(extractPagePrices("<p>$12</p>"), []);
  assert.equal(shopifyJsonUrl("https://ooni.com/products/koda-2-pro"), "https://ooni.com/products/koda-2-pro.json");
  assert.equal(shopifyJsonUrl("https://www.homedepot.com/p/x/123"), null);
  assert.deepEqual(shopifyPrices({ product: { variants: [{ price: "499.00" }, { price: "599.00" }] } }), [499, 599]);
  assert.equal(closest([499, 599], 580), 599);
  assert.equal(acceptPrice(100, 150), true);
  assert.equal(acceptPrice(100, 170), false);
  const e = { ...prices.items["kamado"], samples: prices.items["kamado"].samples.map((s, i) => ({ ...s, checkedAt: i ? "2026-12-12" : "2026-01-01" })) };
  const r = recompute(e, new Date("2026-12-12"));
  assert.equal(r.checkedAt, "2026-01-01");
  assert.equal(r.stale, true);
  assert.equal(nextOewsUrl("May 2025"), "https://www.bls.gov/oes/special-requests/oesm26ma.zip");
});

test("calculator UI has no placeholder text left and says it is a planning range, not a quote", () => {
  const ui = read("src/components/Calculator.tsx") + read("src/app/cost-calculator/page.tsx");
  assert.doesNotMatch(ui, /Placeholder|\$ —|Prices not sourced yet|Not priced yet|no cited prices/);
  assert.match(ui, /not a quote/);
  assert.match(ui, /Prices checked/);
  assert.doesNotMatch(ui, /\bverified\b|hand-checked|guaranteed/i);
});
