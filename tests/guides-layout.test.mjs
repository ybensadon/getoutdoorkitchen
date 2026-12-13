import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { GUIDES, guideCardLayout, renderableGuides } from "../src/content/guides.ts";

const PUBLISHED = [
  "planning-your-outdoor-kitchen-layout",
  "outdoor-kitchen-countertop-materials",
  "outdoor-kitchen-on-a-deck",
  "outdoor-kitchen-counter-height-and-depth",
];

test("the four published guides share a 2 by 2 grid", () => {
  const guides = renderableGuides();
  assert.deepEqual(guides.map((g) => g.slug), PUBLISHED);
  for (const g of guides) assert.equal(g.published, true);
  const layout = guideCardLayout(guides.length);
  assert.equal(layout.className, "g g2");
  assert.equal(layout.cols, 2);
  assert.notEqual(guides.length % layout.cols, 1);
});

test("unpublished guides are never renderable", () => {
  const hidden = GUIDES.filter((g) => !g.published).map((g) => g.slug);
  assert.deepEqual(hidden, ["gas-electric-and-water-outside", "outdoor-kitchen-permits", "choosing-an-outdoor-kitchen-builder"]);
  const shown = new Set(renderableGuides().map((g) => g.slug));
  for (const slug of hidden) assert.equal(shown.has(slug), false);
});

test("guide card columns do not leave a single card on the last row", () => {
  for (const n of [2, 3, 4, 5, 6, 7, 8]) {
    const { cols } = guideCardLayout(n);
    assert.notEqual(n % cols, 1, `${n} cards in ${cols} columns`);
  }
});

test("the homepage guide grid is built from published guides, not a single hardcoded card", () => {
  const src = readFileSync(new URL("../src/app/page.tsx", import.meta.url), "utf8");
  assert.match(src, /renderableGuides\(\)/);
  assert.match(src, /guideCardLayout\(guides\.length\)/);
  assert.match(src, /if \(!g\.published \|\| !body\) return null/);
  assert.match(src, /href="\/guides">All guides/);
  assert.match(src, /href="\/contractors\/how-we-choose">How we choose builders/);
  assert.doesNotMatch(src, /gas-electric-and-water-outside|outdoor-kitchen-permits|choosing-an-outdoor-kitchen-builder/);
  assert.doesNotMatch(src, /All outdoor kitchen guides|Coming soon/);
});
