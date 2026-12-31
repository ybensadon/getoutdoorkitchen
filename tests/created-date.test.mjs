// Visible Created dates under the H1, matching JSON-LD datePublished. No visible Updated line.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
registerHooks({
  resolve(specifier, context, nextResolve) {
    if ((specifier.startsWith("./") || specifier.startsWith("../")) && !/\.[a-z]+$/i.test(specifier) && context.parentURL?.startsWith("file:")) {
      const candidate = new URL(specifier + ".ts", context.parentURL);
      if (fs.existsSync(candidate)) return nextResolve(candidate.href, context);
    }
    return nextResolve(specifier, context);
  },
});

const { formatCreatedDate, isIsoDay } = await import("../src/lib/created-date.ts");
const { PAGE_PUBLISHED, CITY_PAGE_PUBLISHED, PAGE_UPDATED } = await import("../src/content/page-dates.ts");
const { renderableGuides } = await import("../src/content/guides.ts");
const { publishedDesigns } = await import("../src/content/designs.ts");
const { webPageJsonLd } = await import("../src/lib/seo.ts");

const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");

const INDEXABLE_TEMPLATES = [
  "src/app/page.tsx",
  "src/app/guides/page.tsx",
  "src/app/guides/[slug]/page.tsx",
  "src/app/designs/page.tsx",
  "src/app/designs/[slug]/page.tsx",
  "src/app/about/page.tsx",
  "src/app/cost-calculator/page.tsx",
  "src/app/contractors/page.tsx",
  "src/app/contractors/[slug]/page.tsx",
  "src/app/contractors/how-we-choose/page.tsx",
  "src/app/privacy/page.tsx",
  "src/app/photo-credits/page.tsx",
];

const NO_DATE_TEMPLATES = [
  "src/app/recipes/page.tsx",
  "src/app/recipes/[slug]/page.tsx",
  "src/app/recipes/method/[method]/page.tsx",
  "src/app/not-found.tsx",
  "src/app/ideas/page.tsx",
];

test("formatCreatedDate uses Month D, YYYY from a stored day, never a clock date", () => {
  assert.equal(formatCreatedDate("2026-12-09"), "December 9, 2026");
  assert.equal(formatCreatedDate("2026-12-31"), "December 31, 2026");
  assert.equal(formatCreatedDate("soon"), "");
  assert.equal(isIsoDay("2026-12-09"), true);
  assert.equal(isIsoDay("2026-12-09T00:00:00Z"), false);
});

test("CreatedDate renders Created plus a time element and never Updated", () => {
  const src = read("src/components/CreatedDate.tsx");
  assert.match(src, /Created <time dateTime=\{date\}>\{label\}<\/time>/);
  assert.doesNotMatch(src, /Updated/);
});

test("static PAGE_PUBLISHED dates are real YYYY-MM-DD values, not PAGE_UPDATED lastmods", () => {
  for (const [path, date] of Object.entries(PAGE_PUBLISHED)) {
    assert.match(date, /^\d{4}-\d{2}-\d{2}$/, path);
    assert.notEqual(date, PAGE_UPDATED[path], path + " published date must stay the first-publish day");
  }
  assert.equal(PAGE_PUBLISHED["/"], "2026-12-09");
  assert.equal(PAGE_PUBLISHED["/guides"], "2026-12-09");
  assert.equal(PAGE_PUBLISHED["/designs"], "2026-12-22");
  assert.equal(CITY_PAGE_PUBLISHED, "2026-12-09");
});

test("every renderable guide keeps its existing publishedAt and every design has a git-derived publishedAt", () => {
  for (const g of renderableGuides()) {
    assert.match(g.publishedAt, /^\d{4}-\d{2}-\d{2}$/, g.slug);
  }
  assert.equal(renderableGuides().find((g) => g.slug === "planning-your-outdoor-kitchen-layout").publishedAt, "2026-12-09");
  assert.equal(renderableGuides().find((g) => g.slug === "u-shaped-outdoor-kitchen-dimensions").publishedAt, "2026-12-24");
  const designs = publishedDesigns();
  assert.equal(designs.length, 30);
  for (const d of designs) {
    assert.match(d.publishedAt, /^\d{4}-\d{2}-\d{2}$/, d.slug);
    assert.ok(d.publishedAt <= d.updatedAt, d.slug);
  }
  assert.equal(designs.find((d) => d.slug === "wood-fired-pizza-oven-patio").publishedAt, "2026-12-22");
  assert.equal(designs.find((d) => d.slug === "outdoor-kitchen-island-with-seating").publishedAt, "2026-12-27");
  assert.equal(designs.find((d) => d.slug === "corner-outdoor-kitchen").publishedAt, "2026-12-31");
});

test("indexable templates put CreatedDate under the H1 and do not show Updated", () => {
  for (const file of INDEXABLE_TEMPLATES) {
    const src = read(file);
    if (file === "src/app/page.tsx") assert.match(src, /createdDate=\{indexable \? PAGE_PUBLISHED\["\/"\] : null\}/, file);
    else assert.match(src, /CreatedDate/, file);
    assert.doesNotMatch(src, /Updated/, file);
    assert.doesNotMatch(src, /· Updated/, file);
  }
  const designer = read("src/components/Designer.tsx");
  assert.match(designer, /createdDate \? <CreatedDate date=\{createdDate\} \/> : null/);
  const guide = read("src/app/guides/[slug]/page.tsx");
  assert.match(guide, /<h1 className="h1" style=\{\{ marginTop: 14 \}\}>\{body\.h1\}<\/h1>\s*<CreatedDate date=\{g\.publishedAt\} \/>/);
  assert.doesNotMatch(guide, /<small>Updated<\/small>/);
  assert.match(guide, /datePublished: g\.publishedAt|g\.publishedAt \? \{ datePublished: g\.publishedAt \}/);
  assert.match(guide, /dateModified: g\.updated/);
  const design = read("src/app/designs/[slug]/page.tsx");
  assert.match(design, /datePublished: d\.publishedAt/);
  assert.match(design, /dateModified: d\.updatedAt/);
});

test("noindex and user-generated templates do not render CreatedDate", () => {
  for (const file of NO_DATE_TEMPLATES) {
    const src = read(file);
    assert.doesNotMatch(src, /CreatedDate/, file);
    assert.doesNotMatch(src, /Created </, file);
  }
  const home = read("src/app/page.tsx");
  assert.match(home, /createdDate=\{indexable \? PAGE_PUBLISHED\["\/"\] : null\}/);
  const hub = read("src/app/designs/page.tsx");
  assert.match(hub, /indexable \? <CreatedDate date=\{PAGE_PUBLISHED\["\/designs"\]\} \/> : null/);
  const city = read("src/app/contractors/[slug]/page.tsx");
  assert.match(city, /p\.eligibility\.indexable \? <CreatedDate date=\{CITY_PAGE_PUBLISHED\} \/> : null/);
});

test("webPageJsonLd adds datePublished and leaves dateModified out unless given", () => {
  const ld = webPageJsonLd({ siteUrl: "https://www.getoutdoorkitchen.com", path: "/about", name: "About", datePublished: "2026-12-09" });
  assert.equal(ld.datePublished, "2026-12-09");
  assert.equal("dateModified" in ld, false);
  const withMod = webPageJsonLd({ siteUrl: "https://www.getoutdoorkitchen.com", path: "/designs/x", name: "X", datePublished: "2026-12-22", dateModified: "2026-12-28" });
  assert.equal(withMod.dateModified, "2026-12-28");
});
