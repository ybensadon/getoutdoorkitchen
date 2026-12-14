// Related cities, builder blocks and wage lines from the Dec 14 linking brief.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cityEligibility } from "../src/lib/indexing.ts";
import { haversineKm } from "../src/lib/geo.ts";
import { CENSUS_DIVISION, relatedCityMap, relatedFor } from "../src/lib/related-cities.ts";
import { builderCitiesForGuide } from "../src/content/guide-links.ts";
import { laborSentence, wageCell, wageTableRows } from "../src/lib/labor-facts.ts";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const cities = JSON.parse(read("src/content/cities.json")).cities;
const prices = JSON.parse(read("src/content/prices.json"));

test("related cities: 3 to 7 each, reciprocal, none self, same formula as haversineKm", () => {
  const map = relatedCityMap(cities);
  assert.equal(map.size, cities.length);
  for (const city of cities) {
    const list = map.get(city.slug);
    assert.ok(list, city.slug);
    assert.ok(list.length >= 3 && list.length <= 7, city.slug + " has " + list.length);
    assert.equal(list.some((c) => c.slug === city.slug), false, city.slug);
    for (const other of list) {
      const back = map.get(other.slug);
      assert.ok(back.some((c) => c.slug === city.slug), city.slug + " -> " + other.slug);
    }
  }
  const boston = cities.find((c) => c.slug === "boston-ma");
  const outside = map.get("boston-ma").filter((c) => CENSUS_DIVISION[c.state] !== CENSUS_DIVISION[boston.state]);
  const nearest = cities
    .filter((c) => c.slug !== boston.slug && CENSUS_DIVISION[c.state] !== CENSUS_DIVISION[boston.state])
    .sort((a, b) => haversineKm(boston.lat, boston.lng, a.lat, a.lng) - haversineKm(boston.lat, boston.lng, b.lat, b.lng) || a.slug.localeCompare(b.slug))[0];
  assert.equal(outside.length, 1);
  assert.equal(outside[0].slug, nearest.slug);
});

test("removing one city leaves every other city with at least 2 related cities", () => {
  for (const drop of cities) {
    const rest = cities.filter((c) => c.slug !== drop.slug);
    const map = relatedCityMap(rest);
    for (const list of map.values()) assert.ok(list.length >= 2, drop.slug);
  }
});

test("link blocks skip cities that are not indexable", () => {
  const rows = [
    { slug: "two-tx", name: "Two", state: "TX", lat: 29.7, lng: -95.3, n: 2, fresh: true },
    { slug: "four-tx", name: "Four", state: "TX", lat: 29.8, lng: -95.4, n: 4, fresh: true },
    { slug: "three-tx", name: "Three", state: "TX", lat: 29.5, lng: -98.5, n: 3, fresh: true },
    { slug: "stale-tx", name: "Stale", state: "TX", lat: 30.1, lng: -95.5, n: 5, fresh: false },
    { slug: "houston-tx", name: "Houston", state: "TX", lat: 29.78, lng: -95.38, n: 5, fresh: true },
    { slug: "dallas-tx", name: "Dallas", state: "TX", lat: 32.79, lng: -96.76, n: 6, fresh: true },
    { slug: "austin-tx", name: "Austin", state: "TX", lat: 30.3, lng: -97.75, n: 5, fresh: true },
    { slug: "nashville-tn", name: "Nashville", state: "TN", lat: 36.17, lng: -86.78, n: 5, fresh: true },
  ];
  const gated = rows.map((r) => ({ ...r, disposition: cityEligibility({ verifiedContractors: r.n, dataFresh: r.fresh, hidden: false }).disposition }));
  assert.equal(gated.find((r) => r.slug === "two-tx").disposition, "not_rendered");
  assert.equal(gated.find((r) => r.slug === "three-tx").disposition, "noindex");
  assert.equal(gated.find((r) => r.slug === "four-tx").disposition, "noindex");
  assert.equal(gated.find((r) => r.slug === "stale-tx").disposition, "noindex");
  const open = gated.filter((r) => r.disposition === "index");
  assert.deepEqual(open.map((r) => r.slug).sort(), ["austin-tx", "dallas-tx", "houston-tx", "nashville-tn"]);
  const closed = ["two-tx", "three-tx", "four-tx", "stale-tx"];
  for (const list of relatedCityMap(open).values()) {
    for (const c of list) assert.equal(closed.includes(c.slug), false, c.slug);
  }
  const outbound = relatedFor(gated.find((r) => r.slug === "four-tx"), open);
  for (const c of outbound) assert.equal(open.some((o) => o.slug === c.slug), true);
  for (const list of relatedCityMap(open).values()) assert.equal(list.some((c) => c.slug === "four-tx"), false);
  const picked = builderCitiesForGuide("planning-your-outdoor-kitchen-layout", open);
  assert.deepEqual(picked.map((c) => c.slug), ["nashville-tn"]);
  assert.equal(picked.some((c) => closed.includes(c.slug)), false);
  const withoutNashville = open.filter((c) => c.slug !== "nashville-tn");
  assert.deepEqual(builderCitiesForGuide("planning-your-outdoor-kitchen-layout", withoutNashville), []);
  const rowsOnly = wageTableRows(prices, open);
  assert.equal(rowsOnly.some((r) => closed.includes(r.slug)), false);
  assert.equal(rowsOnly.some((r) => r.slug === "nashville-tn"), true);
});

test("labor lines use the price file, including the city-labor-facts rows", () => {
  const csv = read("tests/fixtures/city-labor-facts.csv").trim().split("\n").slice(1);
  assert.equal(csv.length, 68);
  const slugs = new Set(csv.map((line) => line.split(",")[0]));
  for (const slug of slugs) {
    const entry = prices.wages.cities[slug];
    assert.ok(entry, slug);
    const sentence = laborSentence(prices, slug, "X");
    assert.ok(sentence.includes(entry.msaTitle), slug);
    assert.ok(sentence.includes(prices.wages.release), slug);
    assert.ok(sentence.includes(entry.wages.electrician.median.toFixed(2)), slug);
    assert.ok(sentence.includes(entry.wages.brickmason.median.toFixed(2)), slug);
  }
  for (const slug of Object.keys(prices.wages.cities)) {
    const entry = prices.wages.cities[slug];
    const sentence = laborSentence(prices, slug, "Kansas");
    assert.ok(sentence.includes(entry.wages.electrician.median.toFixed(2)), slug);
    assert.ok(sentence.includes(entry.wages.brickmason.median.toFixed(2)), slug);
  }
  const nashvilleWages = prices.wages.cities["nashville-tn"].wages;
  const nashville = laborSentence(prices, "nashville-tn", "Tennessee");
  assert.match(nashville, new RegExp("\\$" + nashvilleWages.electrician.median.toFixed(2) + " for electricians"));
  assert.match(nashville, new RegExp("\\$" + nashvilleWages.brickmason.median.toFixed(2) + " for brickmasons and blockmasons"));
  assert.doesNotMatch(nashville, /state figure/);
  const orleansWages = prices.wages.cities["new-orleans-la"].wages;
  const orleans = laborSentence(prices, "new-orleans-la", "Louisiana");
  assert.equal(orleansWages.electrician.level, "metro");
  assert.equal(orleansWages.brickmason.level, "state");
  assert.match(orleans, new RegExp("\\$" + orleansWages.brickmason.median.toFixed(2) + ", Louisiana \\(state figure, because BLS does not publish this occupation for the metro\\)"));
  const anchorage = prices.wages.cities["anchorage-ak"];
  assert.equal(anchorage.wages.brickmason.level, "national");
  assert.match(laborSentence(prices, "anchorage-ak", "Alaska"), /national figure/);
  assert.equal(wageCell(anchorage.wages.brickmason), "$" + anchorage.wages.brickmason.median.toFixed(2) + " (national)");
  assert.equal(wageCell(orleansWages.brickmason), "$" + orleansWages.brickmason.median.toFixed(2) + " (state)");
  assert.equal(wageCell(nashvilleWages.electrician), "$" + nashvilleWages.electrician.median.toFixed(2));
  assert.equal(laborSentence(prices, "not-a-city", "Texas"), null);
});
