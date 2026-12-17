// IndexNow: public key file, URL canonicalization, sitemap diff, submit payload, and gating.
// Every network call is mocked: these tests never contact api.indexnow.org or the live site.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { spawnSync } from "node:child_process";
// src/lib/indexnow-sync.ts imports "./indexnow" without an extension (like the rest of src/), which plain node
// cannot resolve, so register a resolve hook and then import the modules.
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
const {
  INDEXNOW_BASE_URL,
  INDEXNOW_ENDPOINT,
  INDEXNOW_FILE_KEY,
  canonicalIndexNowUrl,
  canonicalizeUrlList,
  diffIndexNowUrls,
  indexNowKeyLocation,
  indexNowSeedUrls,
  parseSitemapXml,
  shouldAutoPing,
  shouldRunFromCron,
  submitIndexNow,
} = await import("../src/lib/indexnow.ts");
const { syncIndexNow, withCalculatorStamp } = await import("../src/lib/indexnow-sync.ts");

const read = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const U = (p) => (p === "/" ? INDEXNOW_BASE_URL : INDEXNOW_BASE_URL + p);

function mockFetch(handler) {
  const calls = [];
  const fn = async (url, init) => {
    calls.push({ url: String(url), init });
    return handler(String(url), init);
  };
  return { fn, calls };
}
const reply = (status, body = "") => ({ ok: status >= 200 && status < 300, status, text: async () => body });

test("key file: public/<key>.txt exists, is 32 hex chars, and contains exactly the key", () => {
  assert.match(INDEXNOW_FILE_KEY, /^[a-f0-9]{32}$/);
  const body = read(`public/${INDEXNOW_FILE_KEY}.txt`);
  assert.equal(body.trim(), INDEXNOW_FILE_KEY);
  assert.equal(indexNowKeyLocation(), `${INDEXNOW_BASE_URL}/${INDEXNOW_FILE_KEY}.txt`);
});

test("canonical URLs: www host, bare domain and localhost accepted, others rejected, home without slash", () => {
  assert.equal(canonicalIndexNowUrl("/"), INDEXNOW_BASE_URL);
  assert.equal(canonicalIndexNowUrl("https://www.getoutdoorkitchen.com/"), INDEXNOW_BASE_URL);
  assert.equal(canonicalIndexNowUrl("https://getoutdoorkitchen.com/cost-calculator/"), U("/cost-calculator"));
  assert.equal(canonicalIndexNowUrl("http://localhost:3000/guides"), U("/guides"));
  assert.equal(canonicalIndexNowUrl("cost-calculator"), U("/cost-calculator"));
  assert.equal(canonicalIndexNowUrl("https://www.tripassembler.com/x"), null);
  assert.equal(canonicalIndexNowUrl(""), null);
  assert.deepEqual(canonicalizeUrlList(["/a", "/a/", "https://example.org/a", "/b"]), [U("/a"), U("/b")]);
});

test("sitemap XML parser reads loc and lastmod and decodes entities", () => {
  const xml = `<?xml version="1.0"?><urlset><url><loc>https://www.getoutdoorkitchen.com</loc><lastmod>2026-12-10T00:00:00.000Z</lastmod></url><url><loc>https://www.getoutdoorkitchen.com/contractors/a&amp;b</loc></url></urlset>`;
  assert.deepEqual(parseSitemapXml(xml), [
    { url: "https://www.getoutdoorkitchen.com", lastModified: "2026-12-10T00:00:00.000Z" },
    { url: "https://www.getoutdoorkitchen.com/contractors/a&b", lastModified: "" },
  ]);
});

test("diff: first run pings only seed URLs that are in the sitemap; later runs ping new, changed and removed", () => {
  const current = [
    { url: U("/"), lastModified: "1" },
    { url: U("/cost-calculator"), lastModified: "1" },
    { url: U("/contractors/austin-tx"), lastModified: "1" },
  ];
  const first = diffIndexNowUrls(current, null, [...indexNowSeedUrls(), U("/recipes")]);
  assert.equal(first.firstRun, true);
  assert.deepEqual(first.toPing, [U("/"), U("/cost-calculator")]);
  assert.equal(Object.keys(first.snapshot).length, 3);

  const prev = { [U("/")]: "1", [U("/cost-calculator")]: "1", [U("/contractors/old-tx")]: "1" };
  const next = diffIndexNowUrls(
    [
      { url: U("/"), lastModified: "1" },
      { url: U("/cost-calculator"), lastModified: "2" },
      { url: U("/contractors/austin-tx"), lastModified: "1" },
    ],
    prev,
  );
  assert.equal(next.firstRun, false);
  assert.deepEqual(next.toPing.sort(), [U("/contractors/austin-tx"), U("/contractors/old-tx"), U("/cost-calculator")].sort());
  const same = diffIndexNowUrls(current, first.snapshot);
  assert.deepEqual(same.toPing, []);
});

test("calculator stamp uses the newer price check date and leaves other URLs alone", () => {
  const entries = [
    { url: U("/cost-calculator"), lastModified: "2026-12-12T00:00:00.000Z" },
    { url: U("/about"), lastModified: "2026-12-10T00:00:00.000Z" },
  ];
  assert.equal(withCalculatorStamp(entries, new Date("2027-01-10T00:00:00Z"))[0].lastModified, "2027-01-10T00:00:00.000Z");
  assert.equal(withCalculatorStamp(entries, new Date("2027-01-10T00:00:00Z"))[1].lastModified, "2026-12-10T00:00:00.000Z");
  assert.equal(withCalculatorStamp(entries, new Date("2026-12-01T00:00:00Z"))[0].lastModified, "2026-12-12T00:00:00.000Z");
  assert.deepEqual(withCalculatorStamp(entries, null), entries);
});

test("submit payload: POST JSON with host, key, keyLocation and canonical urlList (mocked fetch)", async () => {
  const { fn, calls } = mockFetch(() => reply(200));
  const res = await submitIndexNow(["/cost-calculator", "https://www.getoutdoorkitchen.com/contractors/austin-tx", "https://evil.example/x", "/cost-calculator"], { fetch: fn });
  assert.equal(res.ok, true);
  assert.equal(res.submitted, 2);
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, INDEXNOW_ENDPOINT);
  assert.equal(calls[0].init.method, "POST");
  assert.match(calls[0].init.headers["content-type"], /application\/json/);
  assert.deepEqual(JSON.parse(calls[0].init.body), {
    host: "www.getoutdoorkitchen.com",
    key: INDEXNOW_FILE_KEY,
    keyLocation: `${INDEXNOW_BASE_URL}/${INDEXNOW_FILE_KEY}.txt`,
    urlList: [U("/cost-calculator"), U("/contractors/austin-tx")],
  });
});

test("submit: 202 is accepted, errors and network failures are returned and never thrown, empty list sends nothing", async () => {
  assert.equal((await submitIndexNow(["/a"], { fetch: mockFetch(() => reply(202)).fn })).ok, true);
  const bad = await submitIndexNow(["/a"], { fetch: mockFetch(() => reply(403, "key not valid")).fn });
  assert.equal(bad.ok, false);
  assert.equal(bad.status, 403);
  const boom = await submitIndexNow(["/a"], { fetch: async () => { throw new Error("offline"); } });
  assert.equal(boom.ok, false);
  assert.equal(boom.error, "offline");
  const none = mockFetch(() => reply(200));
  const empty = await submitIndexNow(["https://example.org/"], { fetch: none.fn });
  assert.equal(empty.submitted, 0);
  assert.equal(none.calls.length, 0);
});

test("gating: web start pings only on Render in production; off switches win", () => {
  const prod = { NODE_ENV: "production", NEXT_RUNTIME: "nodejs" };
  assert.equal(shouldAutoPing({ ...prod, RENDER: "true" }), true);
  assert.equal(shouldAutoPing(prod), false, "local next start");
  assert.equal(shouldAutoPing({ ...prod, RENDER: "true", INDEXNOW_DISABLE: "1" }), false);
  assert.equal(shouldAutoPing({ ...prod, RENDER: "true", INDEXNOW_ENABLED: "0" }), false);
  assert.equal(shouldAutoPing({ ...prod, RENDER: "true", NEXT_PHASE: "phase-production-build" }), false);
  assert.equal(shouldAutoPing({ ...prod, RENDER: "true", NEXT_RUNTIME: "edge" }), false);
  assert.equal(shouldAutoPing({ NODE_ENV: "test", RENDER: "true" }), false);
  assert.equal(shouldAutoPing({ NODE_ENV: "development", INDEXNOW_AUTO: "1" }), false);
  assert.equal(shouldAutoPing({ ...prod, INDEXNOW_AUTO: "1" }), true);
});

test("gating: cron jobs and CLI ping only on Render or explicit opt-in; off switches win", () => {
  assert.equal(shouldRunFromCron({}), false, "local run");
  assert.equal(shouldRunFromCron({ NODE_ENV: "test" }), false);
  assert.equal(shouldRunFromCron({ RENDER: "true" }), true);
  assert.equal(shouldRunFromCron({ RENDER: "true", INDEXNOW_DISABLE: "1" }), false);
  assert.equal(shouldRunFromCron({ RENDER: "true", INDEXNOW_ENABLED: "0" }), false);
  assert.equal(shouldRunFromCron({ INDEXNOW_ENABLED: "1" }), true);
  assert.equal(shouldRunFromCron({ INDEXNOW_AUTO: "1", INDEXNOW_ENABLED: "off" }), false);
});

function fakeRuntime(overrides = {}) {
  const state = { saved: null, submitted: [], unlocked: 0 };
  const rt = {
    loadSitemap: async () => [
      { url: U("/"), lastModified: "1" },
      { url: U("/cost-calculator"), lastModified: "1" },
      { url: U("/contractors/austin-tx"), lastModified: "1" },
    ],
    loadSnapshot: async () => null,
    saveSnapshot: async (s) => { state.saved = s; },
    tryLock: async () => true,
    unlock: async () => { state.unlocked++; },
    submit: async (urls) => { state.submitted.push(urls); return { ok: true, submitted: urls.length, urlList: urls }; },
    waitUntilKeyLive: async () => true,
    log: () => {},
    ...overrides,
  };
  return { rt, state };
}

test("sync: first run submits the seed list and stores the snapshot", async () => {
  const { rt, state } = fakeRuntime();
  const res = await syncIndexNow(rt);
  assert.equal(res.firstRun, true);
  assert.deepEqual(state.submitted, [[U("/"), U("/cost-calculator")]]);
  assert.equal(Object.keys(state.saved).length, 3);
  assert.equal(state.unlocked, 1);
});

test("sync: first run waits for the key file; if not live, nothing is sent or stored", async () => {
  const { rt, state } = fakeRuntime({ waitUntilKeyLive: async () => false });
  const res = await syncIndexNow(rt);
  assert.equal(res.skipped, "key-not-live");
  assert.equal(state.submitted.length, 0);
  assert.equal(state.saved, null);
});

test("sync: unchanged sitemap sends nothing; changed URLs are sent; failed submit keeps the old snapshot", async () => {
  const snap = { [U("/")]: "1", [U("/cost-calculator")]: "1", [U("/contractors/austin-tx")]: "1" };
  let { rt, state } = fakeRuntime({ loadSnapshot: async () => snap });
  await syncIndexNow(rt);
  assert.equal(state.submitted.length, 0);

  ({ rt, state } = fakeRuntime({ loadSnapshot: async () => ({ ...snap, [U("/cost-calculator")]: "0" }) }));
  await syncIndexNow(rt);
  assert.deepEqual(state.submitted, [[U("/cost-calculator")]]);
  assert.deepEqual(state.saved, snap);

  ({ rt, state } = fakeRuntime({
    loadSnapshot: async () => ({ ...snap, [U("/cost-calculator")]: "0" }),
    submit: async () => ({ ok: false, submitted: 0, urlList: [] }),
  }));
  const res = await syncIndexNow(rt);
  assert.equal(res.submitOk, false);
  assert.equal(state.saved, null);
});

test("sync: empty sitemap or a held lock skips without sending", async () => {
  let { rt, state } = fakeRuntime({ loadSitemap: async () => [], loadSnapshot: async () => ({ [U("/")]: "1" }) });
  assert.equal((await syncIndexNow(rt)).skipped, "empty-sitemap");
  assert.equal(state.submitted.length, 0);
  ({ rt, state } = fakeRuntime({ tryLock: async () => false }));
  assert.equal((await syncIndexNow(rt)).skipped, "lock");
  assert.equal(state.submitted.length, 0);
  assert.equal(state.unlocked, 0);
});

test("cron hooks: contractors, licenses and recipes-support run the sync after the job", () => {
  for (const f of ["scripts/ingest/contractors.mjs", "scripts/ingest/licenses.mjs", "scripts/ingest/recipes-support.mjs"]) {
    assert.match(read(f), /runIndexNowAfterJob\(/, f);
  }
  assert.match(read("src/instrumentation.ts"), /runIndexNowOnStartup/);
});

test("CLI: dry-run prints canonical URLs and sends nothing; a real run stays off outside Render", () => {
  const env = { ...process.env, INDEXNOW_DISABLE: "1" };
  delete env.RENDER;
  const dry = spawnSync(process.execPath, ["scripts/indexnow-sync.mjs", "--dry-run", "/cost-calculator", "https://example.org/x"], { env, encoding: "utf8", cwd: new URL("..", import.meta.url) });
  assert.equal(dry.status, 0, dry.stderr);
  assert.match(dry.stdout, /https:\/\/www\.getoutdoorkitchen\.com\/cost-calculator/);
  assert.match(dry.stdout, /nothing submitted/);
  assert.doesNotMatch(dry.stdout, /example\.org/);
  const real = spawnSync(process.execPath, ["scripts/indexnow-sync.mjs", "/cost-calculator"], { env: { ...process.env, RENDER: "", INDEXNOW_AUTO: "", INDEXNOW_ENABLED: "" }, encoding: "utf8", cwd: new URL("..", import.meta.url) });
  assert.equal(real.status, 1);
  assert.match(real.stderr, /off/);
  const gated = spawnSync(process.execPath, ["scripts/indexnow-sync.mjs"], { env: { ...process.env, RENDER: "", INDEXNOW_AUTO: "", INDEXNOW_ENABLED: "", DATABASE_URL: "" }, encoding: "utf8", cwd: new URL("..", import.meta.url) });
  assert.equal(gated.status, 0);
  assert.match(gated.stdout, /off/);
});
