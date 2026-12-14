// Indexable pages may not link to a noindex URL. The homepage recipe cards and the calculator
// preview are the cases that used to break that rule.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const FEATURED = ["wood-fired-margherita", "salt-and-pepper-brisket", "tira-de-asado-chimichurri", "chicken-shawarma-spit"];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}

test("homepage recipe cards link only when the recipe is indexable", () => {
  const src = read("src/app/page.tsx");
  const data = JSON.parse(read("src/content/recipes.json"));
  for (const slug of FEATURED) {
    const r = data.recipes.find((x) => x.slug === slug);
    assert.ok(r, slug);
    assert.equal(r.reviewedBy, null, slug);
    assert.equal(r.reviewedAt, null, slug);
    assert.match(src, new RegExp("slug: \"" + slug + "\""));
    assert.doesNotMatch(src, new RegExp("href=[\"'`]\\/recipes\\/" + slug));
  }
  assert.match(src, /isRecipeIndexable\(r\) \? \(/);
  assert.match(src, /<Link key=\{r\.slug\} className="rcard zoom" href=\{recipePath\(r\)\}>/);
  assert.match(src, /<div key=\{r\.slug\} className="rcard zoom">/);
  assert.doesNotMatch(src, /Coming soon|Placeholder/);
  assert.match(src, /gate\.calculator && <Link className="mini-link" href=\{exampleHref\}>Price your own kitchen/);
  assert.match(src, /gate\.calculator && <Link className="mini-link" href="\/cost-calculator">Open the calculator/);
});

test("no indexable page source links to a noindex recipe, method, or /ideas URL", () => {
  // Recipe routes are themselves noindex until a recipe is reviewed, so links among them are allowed.
  // Path builders in src/lib are not links. These rendered files may mention /recipes only behind a gate.
  const gated = {
    "src/app/page.tsx": /isLinkable\(gate, c\.href\)[\s\S]*isRecipeIndexable\(r\)[\s\S]*gate\.recipes &&/,
    "src/components/Footer.tsx": /isMethodIndexable\(m\.slug\)[\s\S]*if \(gate\.recipes\)/,
    "src/app/guides/[slug]/page.tsx": /gate\.recipes \? \[[\s\S]*href: "\/recipes"/,
    "src/lib/site.ts": /href: "\/recipes"/,
  };
  const skipDir = path.join(root, "src/app/recipes") + path.sep;
  const rendered = ["src/app", "src/components", "src/content", "src/lib/site.ts"].map((p) => path.join(root, p));
  const hits = [];
  for (const file of walk(path.join(root, "src"))) {
    if (!rendered.some((dir) => file === dir || file.startsWith(dir + path.sep))) continue;
    if (file.startsWith(skipDir) || file.endsWith(path.join("src", "components", "RecipeCard.tsx"))) continue;
    const rel = path.relative(root, file);
    const src = fs.readFileSync(file, "utf8");
    const found = src.match(/["'`]\/(?:recipes(?:\/[^"'`]*)?|ideas(?:\/[^"'`]*)?)["'`]/g);
    if (!found) continue;
    if (!gated[rel] || !gated[rel].test(src)) hits.push(rel + ": " + [...new Set(found)].join(", "));
  }
  assert.deepEqual(hits, [], hits.join("\n"));
  // The pillar list is data. Both surfaces that render it filter with the link gate.
  assert.match(read("src/app/page.tsx"), /PILLAR_CARDS\.filter\(\(c\) => isLinkable\(gate, c\.href\)\)/);
  assert.match(read("src/app/layout.tsx"), /PILLARS\.filter\(\(p\) => isLinkable\(gate, p\.href\)\)/);
});

test("guide, city and calculator blocks do not list a noindex city or an ungated recipe", () => {
  const guide = read("src/app/guides/[slug]/page.tsx");
  assert.match(guide, /indexableCityStatuses\(\)/);
  assert.match(guide, /showCalculator=\{gate\.calculator\}/);
  assert.match(guide, /href="\/guides">All guides/);
  assert.match(read("src/app/cost-calculator/page.tsx"), /indexableCityStatuses\(\)/);
  assert.match(read("src/app/cost-calculator/page.tsx"), /wageTableRows\(prices, await indexableCityStatuses\(\)\)/);
  assert.match(read("src/app/cost-calculator/page.tsx"), /<Suspense fallback=\{null\}>/);
  assert.match(read("src/app/contractors/[slug]/page.tsx"), /indexableCityStatuses\(\)/);
  assert.match(read("src/app/contractors/[slug]/page.tsx"), /gate\.calculator &&/);
  assert.match(read("src/components/FindBuilder.tsx"), /cities\.length === 0\) return null/);
  assert.match(read("src/components/FindBuilder.tsx"), /getRenderableGuide\(slug\)/);
  assert.match(read("src/components/PlanCards.tsx"), /renderableGuides\(\)/);
  assert.match(read("src/components/PlanCards.tsx"), /showCalculator && \(!city \|\| hasWages\)/);
  assert.doesNotMatch(read("src/components/FindBuilder.tsx"), /\/recipes/);
  assert.doesNotMatch(read("src/components/PlanCards.tsx"), /\/recipes/);
  assert.doesNotMatch(read("src/lib/related-cities.ts"), /\/recipes/);
  assert.match(read("src/app/page.tsx"), /Outdoor kitchen builders by city/);
});
