import { test } from "node:test";
import assert from "node:assert/strict";
import { cityWriteup, WRITEUP_DISCLOSURE } from "../src/lib/city-writeup.ts";
import { RULES, scanText } from "../scripts/check-placeholders.mjs";

const base = {
  city: "Austin", stateName: "Texas", builders: 7, dedicatedPages: 3,
  places: [{ name: "Austin", count: 4 }, { name: "Round Rock", count: 2 }, { name: "Cedar Park", count: 1 }],
  nearestMiles: 3, withinTenMiles: 4, withinTwentyFiveMiles: 7,
  licenseMatches: [], noStateLicense: 7, lastChecked: "Dec 8, 2026", release: "2026-11-18.0", minToIndex: 5,
};
const text = (i) => cityWriteup(i).paragraphs.join("\n");

test("the write-up is built from the city's real data and carries a positive automatic-generation note", () => {
  const out = cityWriteup(base);
  assert.equal(out.disclosure, WRITEUP_DISCLOSURE);
  assert.match(out.disclosure, /generated automatically/);
  const t = out.paragraphs.join("\n");
  assert.match(t, /7 builders around Austin, Texas/);
  assert.match(t, /3 of them have pages of their own/);
  assert.match(t, /Austin \(4\), Round Rock \(2\) and Cedar Park/);
  assert.match(t, /closest is about 3 miles/);
  assert.match(t, /Texas has no statewide general contractor license/);
  assert.match(t, /last checked on Dec 8, 2026/);
  assert.match(t, /release 2026-11-18\.0/);
});

test("the text varies with the data", () => {
  const short = text({ ...base, builders: 3, dedicatedPages: 0, withinTenMiles: 0, withinTwentyFiveMiles: 2, noStateLicense: 0, licenseMatches: [{ board: "California CSLB", count: 2 }], stateName: "California" });
  assert.match(short, /short list/);
  assert.match(short, /mentions on their site pages/);
  assert.match(short, /expect some travel/);
  assert.match(short, /matched an active license record \(California CSLB: 2\)/);
  assert.match(short, /The others have no license match yet/);
  assert.notEqual(short, text(base));
  assert.match(text({ ...base, dedicatedPages: 7 }), /every one has a page of its own/);
  assert.match(text({ ...base, noStateLicense: 0, licenseMatches: [] }), /did not match a state license record/);
});

test("it never invents ratings, costs, tests, hand-written or human-tested claims, and passes the placeholder rules", () => {
  for (const i of [base, { ...base, builders: 3, dedicatedPages: 0, licenseMatches: [{ board: "Florida DBPR", count: 3 }], noStateLicense: 0 }]) {
    const out = cityWriteup(i);
    const all = [...out.paragraphs, out.disclosure].join("\n");
    assert.ok(!/\$|\bstars?\b|\brated\b|\bbest\b|\baward|top-rated|cheapest|human-tested|hand-written|handwritten|tested by|climate|weather|season/i.test(all), all);
    assert.deepEqual(scanText("writeup", all, RULES), []);
    // Every number in the text comes from the input.
    const allowed = new Set(["10", "25", "2026", "11", "18", "0", "8", "90"]);
    const inputNums = new Set(JSON.stringify(i).match(/\d+/g));
    for (const n of all.match(/\d+/g) || []) assert.ok(allowed.has(n) || inputNums.has(n), "unexpected number " + n);
  }
});
