import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { canonicalRedirect, isHealthCheckPath, requestHost } from "../src/lib/canonical-host.ts";
import { GET as healthGet } from "../src/app/api/health/route.ts";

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
  assert.equal(r("www.getoutdoorkitchen.com", "https", "/guides/planning-your-outdoor-kitchen-layout", "?a=1"), null);
});

test("host matching ignores case, ports, trailing dots and comma lists", () => {
  assert.equal(r("GetOutdoorKitchen.com:443", "https", "/x"), "https://www.getoutdoorkitchen.com/x");
  assert.equal(r("getoutdoorkitchen.com.", "http", "/x"), "https://www.getoutdoorkitchen.com/x");
  assert.equal(r("www.getoutdoorkitchen.com", "http, https", "/x"), "https://www.getoutdoorkitchen.com/x");
  assert.equal(r("www.getoutdoorkitchen.com", "https,http", "/x"), null);
  assert.equal(requestHost("GetOutdoorKitchen.onrender.com:443"), "getoutdoorkitchen.onrender.com");
  assert.equal(requestHost("getoutdoorkitchen.onrender.com, www.getoutdoorkitchen.com"), "getoutdoorkitchen.onrender.com");
});

test("the Render hostname 301s to https://www with the same path and query", () => {
  assert.equal(r("getoutdoorkitchen.onrender.com", "https", "/"), "https://www.getoutdoorkitchen.com/");
  assert.equal(r("getoutdoorkitchen.onrender.com", "http", "/guides/planning-your-outdoor-kitchen-layout", "?a=1&b=2"), "https://www.getoutdoorkitchen.com/guides/planning-your-outdoor-kitchen-layout?a=1&b=2");
  assert.equal(r("GetOutdoorKitchen.onrender.com:443", "https", "/recipes", "?x=1"), "https://www.getoutdoorkitchen.com/recipes?x=1");
  assert.equal(r("getoutdoorkitchen.onrender.com.", "http", "/contractors"), "https://www.getoutdoorkitchen.com/contractors");
  assert.equal(r("getoutdoorkitchen.onrender.com, example.test", null, "/about", "?ref=1"), "https://www.getoutdoorkitchen.com/about?ref=1");
});

test("the health check path is never redirected, including on the Render hostname", () => {
  assert.equal(isHealthCheckPath("/api/health"), true);
  assert.equal(isHealthCheckPath("/api/health/"), true);
  assert.equal(isHealthCheckPath("/"), false);
  assert.equal(r("getoutdoorkitchen.onrender.com", "https", "/api/health"), null);
  assert.equal(r("getoutdoorkitchen.onrender.com", "http", "/api/health", "?probe=1"), null);
  assert.equal(r("www.getoutdoorkitchen.com", "http", "/api/health"), null);
  assert.equal(r("localhost:3000", "http", "/api/health"), null);
});

test("the health check endpoint returns 200", async () => {
  const res = healthGet();
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
});

test("proxy still reads x-forwarded-host then Host, and still excludes the health check from its matcher", () => {
  const proxy = readFileSync(new URL("../src/proxy.ts", import.meta.url), "utf8");
  assert.match(proxy, /x-forwarded-host/);
  assert.match(proxy, /headers\.get\("host"\)/);
  assert.match(proxy, /api\/health/);
  const renderYaml = readFileSync(new URL("../render.yaml", import.meta.url), "utf8");
  assert.match(renderYaml, /healthCheckPath:\s*\/api\/health/);
});

test("other hosts are never redirected: localhost, loopback, lookalikes, preview URLs", () => {
  assert.equal(r("localhost:3000", "http"), null);
  assert.equal(r("127.0.0.1:3000", "http"), null);
  assert.equal(r("127.0.0.1", "http", "/guides"), null);
  assert.equal(r("evil-getoutdoorkitchen.com", "http"), null);
  assert.equal(r("www.getoutdoorkitchen.com.evil.test", "http"), null);
  assert.equal(r("getoutdoorkitchen-pr-12.onrender.com", "https", "/"), null);
  assert.equal(r("other-app.onrender.com", "https", "/"), null);
  assert.equal(r(null, "http"), null);
});

test("the rule is off when the configured site URL is not https (local dev)", () => {
  assert.equal(canonicalRedirect({ host: "localhost:3000", proto: "http", pathname: "/", search: "" }, "http://localhost:3000"), null);
  assert.equal(canonicalRedirect({ host: "www.getoutdoorkitchen.com", proto: "http", pathname: "/", search: "" }, "not a url"), null);
  assert.equal(canonicalRedirect({ host: "getoutdoorkitchen.onrender.com", proto: "https", pathname: "/", search: "" }, "http://localhost:3000"), null);
});
