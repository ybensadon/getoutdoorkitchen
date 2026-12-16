// A deploy must never wipe the city pages from the sitemap, the contractors hub, the home page or the
// header/footer. The build has no database, so anything prerendered at build time sees an empty city list.
// These tests pin the fix: the city list is not a "use cache" entry, a missing database or a failed read is
// never stored, and the pages that show the list render it per request (await connection()).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");

test("city list is not stored by the Next.js cache (no \"use cache\")", () => {
  const src = read("src/lib/contractors.ts");
  const fn = src.slice(src.indexOf("export async function cityStatuses"));
  const body = fn.slice(0, fn.indexOf("\n}\n"));
  assert.doesNotMatch(body, /use cache/);
  assert.doesNotMatch(src, /cacheLife|cacheTag/);
});

test("city list: no database (build time) returns empty without storing it, and a failed read keeps the last good list", async () => {
  const src = read("src/lib/contractors.ts");
  // build / no DATABASE_URL path returns before anything is stored
  assert.match(src, /if \(!prisma\) return \[\];/);
  // failures fall back to the last good value and do not overwrite it
  assert.match(src, /return hit \? hit\.value : \[\];/);
  // only a successful read is stored
  const stores = src.match(/g\.__gokCityStatuses = /g) || [];
  assert.equal(stores.length, 1);
  assert.match(src, /CITY_STATUS_TTL_MS/);
});

test("sitemap is generated per request, not prerendered at build time", () => {
  const src = read("src/app/sitemap.ts");
  assert.match(src, /await connection\(\)/);
  assert.ok(src.indexOf("await connection()") < src.indexOf("indexableCityStatuses()"), "connection() before reading the city list");
});

test("contractors hub body and metadata are rendered per request", () => {
  const src = read("src/app/contractors/page.tsx");
  assert.equal((src.match(/await connection\(\)/g) || []).length, 2, "generateMetadata and the page body");
  assert.match(src, /<Suspense/);
});

test("home page city links are rendered per request", () => {
  const src = read("src/app/page.tsx");
  assert.match(src, /await connection\(\)/);
  assert.match(src, /<Suspense/);
});

test("header and footer links are rendered per request", () => {
  const src = read("src/app/layout.tsx");
  assert.equal((src.match(/await connection\(\)/g) || []).length, 3, "header, footer, and analytics");
  assert.match(src, /<Suspense/);
});

test("city list cache clock does not read Date.now() (throws during prerender/revalidation)", () => {
  const src = read("src/lib/contractors.ts");
  const fn = src.slice(src.indexOf("export async function cityStatuses"));
  const body = fn.slice(0, fn.indexOf("\n}\n")).replace(/^\s*\/\/.*$/gm, "");
  assert.doesNotMatch(body, /Date\.now\(/);
  assert.match(body, /performance\.now\(\)/);
});
