import { test } from "node:test";
import assert from "node:assert/strict";
import { canonicalRedirect } from "../src/lib/canonical-host.ts";

const SITE = "https://www.getoutdoorkitchen.com";
const r = (host, proto, pathname = "/", search = "") => canonicalRedirect({ host, proto, pathname, search }, SITE);

test("http on the www host goes to https://www with the same path and query", () => {
  assert.equal(r("www.getoutdoorkitchen.com", "http"), "https://www.getoutdoorkitchen.com/");
  assert.equal(r("www.getoutdoorkitchen.com", "http", "/guides/planning-your-outdoor-kitchen-layout", "?a=1&b=2"), "https://www.getoutdoorkitchen.com/guides/planning-your-outdoor-kitchen-layout?a=1&b=2");
});

test("http and https on the bare host both go to https://www in one hop", () => {
  assert.equal(r("getoutdoorkitchen.com", "http", "/recipes"), "https://www.getoutdoorkitchen.com/recipes");
  assert.equal(r("getoutdoorkitchen.com", "https", "/recipes", "?x=1"), "https://www.getoutdoorkitchen.com/recipes?x=1");
  assert.equal(r("getoutdoorkitchen.com", null, "/"), "https://www.getoutdoorkitchen.com/");
});

test("https on the www host is left alone, as is a request with no forwarded protocol", () => {
  assert.equal(r("www.getoutdoorkitchen.com", "https"), null);
  assert.equal(r("www.getoutdoorkitchen.com", null), null);
});

test("host matching ignores case, ports, trailing dots and comma lists", () => {
  assert.equal(r("GetOutdoorKitchen.com:443", "https", "/x"), "https://www.getoutdoorkitchen.com/x");
  assert.equal(r("getoutdoorkitchen.com.", "http", "/x"), "https://www.getoutdoorkitchen.com/x");
  assert.equal(r("www.getoutdoorkitchen.com", "http, https", "/x"), "https://www.getoutdoorkitchen.com/x");
  assert.equal(r("www.getoutdoorkitchen.com", "https,http", "/x"), null);
});

test("other hosts are never redirected: onrender.com address, localhost, lookalikes", () => {
  assert.equal(r("getoutdoorkitchen.onrender.com", "http"), null);
  assert.equal(r("localhost:3000", "http"), null);
  assert.equal(r("127.0.0.1:3000", "http"), null);
  assert.equal(r("evil-getoutdoorkitchen.com", "http"), null);
  assert.equal(r("www.getoutdoorkitchen.com.evil.test", "http"), null);
  assert.equal(r(null, "http"), null);
});

test("the rule is off when the configured site URL is not https (local dev)", () => {
  assert.equal(canonicalRedirect({ host: "localhost:3000", proto: "http", pathname: "/", search: "" }, "http://localhost:3000"), null);
  assert.equal(canonicalRedirect({ host: "www.getoutdoorkitchen.com", proto: "http", pathname: "/", search: "" }, "not a url"), null);
});
