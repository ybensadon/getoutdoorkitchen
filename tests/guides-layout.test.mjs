import { test } from "node:test";
import assert from "node:assert/strict";
import { guideCardLayout, renderableGuides } from "../src/content/guides.ts";

test("the four published guides share a 2 by 2 grid", () => {
  const n = renderableGuides().length;
  assert.equal(n, 4);
  const layout = guideCardLayout(n);
  assert.equal(layout.className, "g g2");
  assert.equal(layout.cols, 2);
  assert.notEqual(n % layout.cols, 1);
});

test("guide card columns do not leave a single card on the last row", () => {
  for (const n of [2, 3, 4, 5, 6, 7, 8]) {
    const { cols } = guideCardLayout(n);
    assert.notEqual(n % cols, 1, `${n} cards in ${cols} columns`);
  }
});
