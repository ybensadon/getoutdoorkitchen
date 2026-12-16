// The homepage, header and footer link to live recipe pages even while those pages are noindex.
// Cities, the calculator, guide next-steps and the 404 page keep the indexability gate.
// Recipe pages stay out of the sitemap until a person reviews them.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { RECIPE_METHODS } from "../src/lib/site.ts";
import { computeLinkGate, isLinkable, isNavLinked } from "../src/lib/link-gate.ts";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

const METHOD_PAGES = [
  "/recipes/method/wood-fire-oven",
  "/recipes/method/charcoal-grill",
  "/recipes/method/smoker",
  "/recipes/method/asado-parrilla",
  "/recipes/method/shawarma-spit",
  "/recipes/method/kamado",
  "/recipes/method/griddle-plancha",
];

const RECIPE_PAGES = [
  "/recipes/wood-fired-margherita",
  "/recipes/salt-and-pepper-brisket",
  "/recipes/tira-de-asado-chimichurri",
  "/recipes/chicken-shawarma-spit",
];

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
}

test("homepage links to the 7 method pages and 4 recipe pages", () => {
  const src = read("src/app/page.tsx");
  const data = JSON.parse(read("src/content/recipes.json"));
  assert.equal(RECIPE_METHODS.length, 7);
  assert.deepEqual(
    RECIPE_METHODS.map((m) => "/recipes/method/" + m.slug),
    METHOD_PAGES,
  );
  assert.match(src, /RECIPE_METHODS\.map\(\(m, i\) => \(/);
  assert.match(src, /<Link key=\{m\.slug\} className=\{"method" \+ \(i === 0 \? " on" : ""\)\} href=\{methodPath\(m\)\}>/);
  assert.doesNotMatch(src, /isMethodIndexable/);
  assert.doesNotMatch(src, /<div key=\{m\.slug\}/);

  for (const href of RECIPE_PAGES) {
    const slug = href.slice("/recipes/".length);
    const r = data.recipes.find((x) => x.slug === slug);
    assert.ok(r, slug);
    assert.equal(r.reviewedBy, null, slug);
    assert.equal(r.reviewedAt, null, slug);
    assert.match(src, new RegExp('slug: "' + slug + '"'));
  }
  for (const r of data.recipes) assert.equal(r.reviewedBy, null, r.slug);
  assert.match(src, /<Link key=\{r\.slug\} className="rcard zoom" href=\{recipePath\(r\)\}>/);
  assert.doesNotMatch(src, /isRecipeIndexable/);
  assert.doesNotMatch(src, /<div key=\{r\.slug\} className="rcard zoom">/);
  assert.doesNotMatch(src, /Coming soon|Placeholder/);

  assert.match(src, /href: "\/recipes"[\s\S]*title: "Fire recipes"/);
  assert.match(src, /PILLAR_CARDS\.filter\(\(c\) => isNavLinked\(gate, c\.href\)\)/);
  assert.match(src, /<Link className="link" href="\/recipes">All recipes <Arrow \/><\/Link>/);
  assert.match(src, /<Link className="btn btn-clay" href="\/recipes">Find a recipe<\/Link>/);
  assert.match(src, /gate\.calculator && <Link className="mini-link" href=\{exampleHref\}>Price your own kitchen/);
  assert.match(src, /gate\.calculator && <Link className="mini-link" href="\/cost-calculator">Open the calculator/);
  assert.match(src, /gate\.calculator && <Link className="btn btn-line-light" href="\/cost-calculator">Build my kitchen/);
});

test("header and footer link to recipes; other indexable pages still gate them", () => {
  const footer = read("src/components/Footer.tsx");
  assert.match(footer, /RECIPE_METHODS\.slice\(0, 4\)\.map\(\(m\): \[string, string\] => \[m\.short, methodPath\(m\)\]\)/);
  assert.match(footer, /recipes\.push\(\["All methods", "\/recipes"\]\)/);
  assert.doesNotMatch(footer, /isMethodIndexable/);
  assert.doesNotMatch(footer, /gate\.recipes/);
  assert.deepEqual(
    RECIPE_METHODS.slice(0, 4).map((m) => "/recipes/method/" + m.slug),
    ["/recipes/method/wood-fire-oven", "/recipes/method/charcoal-grill", "/recipes/method/smoker", "/recipes/method/asado-parrilla"],
  );

  const layout = read("src/app/layout.tsx");
  assert.equal((layout.match(/PILLARS\.filter\(\(p\) => isNavLinked\(gate, p\.href\)\)/g) || []).length, 2);

  const none = computeLinkGate({ indexableCities: 0, recipesHubIndexable: false });
  assert.equal(isLinkable(none, "/contractors"), false);
  assert.equal(isLinkable(none, "/recipes"), false);
  assert.equal(isLinkable(none, "/cost-calculator"), true);
  assert.equal(isNavLinked(none, "/recipes"), true);
  assert.equal(isNavLinked(none, "/contractors"), false);
  assert.equal(isNavLinked(none, "/cost-calculator"), true);
  assert.equal(isNavLinked(computeLinkGate({ indexableCities: 2, recipesHubIndexable: false }), "/contractors"), true);

  // Recipe routes are themselves noindex until a recipe is reviewed, so links among them are allowed.
  // The homepage, footer and pillar data link to /recipes on purpose. Everywhere else, a /recipes or
  // /ideas string has to sit behind the indexability gate. Path builders in src/lib are not links.
  const allowed = new Set(["src/app/page.tsx", "src/components/Footer.tsx", "src/lib/site.ts"]);
  const gated = {
    "src/app/guides/[slug]/page.tsx": /gate\.recipes \? \[[\s\S]*href: "\/recipes"/,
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
    if (found.some((h) => h.includes("/ideas"))) hits.push(rel + ": " + [...new Set(found)].join(", "));
    else if (allowed.has(rel)) continue;
    else if (!gated[rel] || !gated[rel].test(src)) hits.push(rel + ": " + [...new Set(found)].join(", "));
  }
  assert.deepEqual(hits, [], hits.join("\n"));
  assert.match(read("src/app/not-found.tsx"), /PILLARS\.filter\(\(p\) => isLinkable\(gate, p\.href\)\)/);
  assert.match(read("src/app/sitemap.ts"), /RECIPES\.filter\(isRecipeIndexable\)/);
  assert.match(read("src/app/recipes/[slug]/page.tsx"), /index: isRecipeIndexable\(r\)/);
  assert.match(read("src/app/recipes/method/[method]/page.tsx"), /index: isMethodIndexable\(m\.slug\)/);
  assert.match(read("src/app/recipes/page.tsx"), /index: isRecipesHubIndexable\(\)/);
  assert.doesNotMatch(read("src/content/recipes.json"), /"reviewedBy": "[^"]/);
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
