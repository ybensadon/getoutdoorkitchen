import { test } from "node:test";
import assert from "node:assert/strict";
import { scan, scanText } from "../scripts/check-placeholders.mjs";

test("the app source has no mock placeholders, dead # links or unapproved ranking claims", () => {
  const hits = scan();
  assert.deepEqual(hits, [], hits.map((h) => h.file + ":" + h.line + " " + h.rule).join("\n"));
});

test("the check flags each kind of mock string (fixtures built in the test, not in app files)", () => {
  const bad = [
    '<div data-' + 'placeholder="map">',
    "Sample " + "Contractor A",
    "(512) 555" + "-0142",
    "Example " + "listing",
    "Map " + "placeholder",
    "Illustration " + "placeholder",
    "Design " + "mock. Listings are examples",
    '<a href="' + '#">Save</a>',
    "No pay" + "-to-rank",
    "Order is never " + "for sale",
    "Earned, not " + "bought",
  ];
  for (const line of bad) assert.equal(scanText("x.tsx", line).length >= 1, true, line);
  assert.deepEqual(scanText("x.tsx", '<a href="#steps">Jump</a> How we pick builders'), []);
});
