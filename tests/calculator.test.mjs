import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const cat = JSON.parse(readFileSync(new URL("../src/content/calculator.json", import.meta.url), "utf8"));
const recipes = JSON.parse(readFileSync(new URL("../src/content/recipes.json", import.meta.url), "utf8"));
const icons = readFileSync(new URL("../src/lib/icons.ts", import.meta.url), "utf8");

test("81 items in 9 rows, unique ids, icons exist", () => {
  assert.equal(cat.rows.length, 9);
  assert.deepEqual(cat.rows.map((r) => r.items.length), [14, 7, 6, 8, 9, 10, 7, 12, 8]);
  const ids = cat.rows.flatMap((r) => r.items.map((i) => i.id));
  assert.equal(ids.length, 81);
  assert.equal(new Set(ids).size, 81);
  for (const ic of new Set([...cat.rows.map((r) => r.icon), ...cat.rows.flatMap((r) => r.items.map((i) => i.icon))])) assert.ok(icons.includes('"' + ic + '":'), ic);
  for (const d of cat.defaults.items) assert.ok(ids.includes(d), d);
});

test("no prices in the catalog", () => {
  assert.ok(!/\$\d/.test(JSON.stringify(cat)));
  for (const i of cat.rows.flatMap((r) => r.items)) {
    const keys = Object.keys(i).sort();
    assert.ok(keys.includes("icon") && keys.includes("id") && keys.includes("name") && keys.includes("subtitle"));
    assert.ok(keys.every((k) => ["icon", "id", "name", "short", "subtitle"].includes(k)), keys.join(","));
  }
});

test("every recipe's 'what you need' item exists in the calculator", () => {
  const ids = new Set(cat.rows.flatMap((r) => r.items.map((i) => i.id)));
  for (const r of recipes.recipes) for (const n of r.needs) assert.ok(ids.has(n.appliance), r.slug + " -> " + n.appliance);
});
