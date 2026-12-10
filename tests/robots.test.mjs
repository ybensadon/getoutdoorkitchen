import { test } from "node:test";
import assert from "node:assert/strict";
import { parseRobots, isAllowed, crawlDelayFor } from "../scripts/lib/robots.mjs";

const UA = "getoutdoorkitchenbot";

test("robots: specific group beats *, longest match wins, Allow wins ties", () => {
  const g = parseRobots("User-agent: *\nDisallow: /\n\nUser-agent: GetOutdoorKitchenBot\nDisallow: /private\nAllow: /private/ok\nCrawl-delay: 3\n");
  assert.equal(isAllowed(g, UA, "/"), true);
  assert.equal(isAllowed(g, UA, "/private/x"), false);
  assert.equal(isAllowed(g, UA, "/private/ok/page"), true);
  assert.equal(crawlDelayFor(g, UA), 3);
  assert.equal(isAllowed(g, "otherbot", "/"), false);
});

test("robots: wildcards and end anchors", () => {
  const g = parseRobots("User-agent: *\nDisallow: /*.pdf$\nDisallow: /search*\n");
  assert.equal(isAllowed(g, UA, "/file.pdf"), false);
  assert.equal(isAllowed(g, UA, "/file.pdf?x=1"), true);
  assert.equal(isAllowed(g, UA, "/searching"), false);
  assert.equal(isAllowed(g, UA, "/services"), true);
});

test("robots: empty file or empty Disallow allows everything", () => {
  assert.equal(isAllowed(parseRobots(""), UA, "/x"), true);
  assert.equal(isAllowed(parseRobots("User-agent: *\nDisallow:\n"), UA, "/x"), true);
});
