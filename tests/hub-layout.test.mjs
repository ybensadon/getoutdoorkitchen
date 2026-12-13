// Contractors hub and footer layout: short city links spread across the 12-column footer, the near-you
// fallback is in the server HTML inside a reserved box, and a queued city does not repeat its place line.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("footer city links are short and the columns fill the 12-column row", () => {
  const src = read("src/components/Footer.tsx");
  assert.match(src, /c\.name \+ ", " \+ c\.state/);
  assert.doesNotMatch(src, /Outdoor kitchen builders in /);
  assert.match(src, /title: "About"/);
  assert.match(src, /return \[3, 3, 2\]/);
  const css = read("src/app/globals.css");
  assert.match(css, /\.ftr \.brandcol\{grid-column:span 4\}/);
  assert.match(css, /\.ftr \.cols\{[^}]*grid-template-columns:repeat\(8,1fr\)/);
  assert.match(css, /\.ftr \.span-2\{grid-column:span 2\}/);
  assert.match(css, /\.ftr \.span-3\{grid-column:span 3\}/);
});

test("near-you fallback is server-rendered in a reserved box and a failed lookup does not open the city list", () => {
  const src = read("src/components/NearYou.tsx");
  assert.match(src, /className=\{"ny-reserve"/);
  assert.match(src, /Find outdoor kitchen builders in your city/);
  assert.match(src, /<CityDirectory /);
  assert.match(src, /fetch\("\/api\/nearby"/);
  // The failure path keeps the fallback. It does not open the list (that moves the sections below).
  const failure = src.slice(src.indexOf(".catch("), src.indexOf(".catch(") + 180);
  assert.doesNotMatch(failure, /openCityList/);
  assert.match(read("src/components/near-you.css"), /\.ny-reserve\{[^}]*min-height:/);
  assert.match(read("src/components/CityDirectory.tsx"), /type="search"/);
  assert.match(read("src/components/CityDirectory.tsx"), /cdir-preview/);
  assert.doesNotMatch(read("src/components/CityDirectory.tsx"), /<details[^>]*\bopen\b/);
});

test("a queued city keeps the note and puts the location actions under it, without a Near line", () => {
  const src = read("src/components/NearYou.tsx");
  const queued = src.slice(src.indexOf("queued ? ("), src.indexOf(": ("));
  assert.match(queued, /ny-queued/);
  assert.match(queued, /\{actions\}/);
  assert.doesNotMatch(queued, /Near \{where\}/);
  assert.match(src, /Near \{where\}, based on your approximate location/);
});

test("desktop near-you rows stretch to the primary card", () => {
  const css = read("src/components/near-you.css");
  assert.match(css, /@media \(min-width:761px\)\{\s*\.ny-rows\{display:flex;flex-direction:column;height:100%/);
  assert.match(css, /\.ny-rows>li\{flex:1 1 0/);
});
