import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseUnsplash, parsePixabay, parsePexels, enabledProviders, searchProvider, scrub, downloadPixabay } from "../scripts/lib/photo-providers.mjs";
import { runPhotos, photoSlots } from "../scripts/ingest/photos.mjs";

const fx = (n) => JSON.parse(readFileSync(new URL("./fixtures/" + n + ".json", import.meta.url), "utf8"));
const FAKE = { UNSPLASH_ACCESS_KEY: "test-unsplash", PIXABAY_API_KEY: "test-pixabay" }; // fixtures only, not real keys

test("Unsplash rows: hotlink raw URL, download_location kept, UTM credit links, premium skipped", () => {
  const rows = parseUnsplash(fx("unsplash-search"));
  assert.equal(rows.length, 1);
  assert.equal(rows[0].url, "https://images.unsplash.com/photo-1?ixid=x");
  assert.equal(rows[0].downloadLocation, "https://api.unsplash.com/photos/abc123/download?ixid=x");
  assert.match(rows[0].photographerUrl, /^https:\/\/unsplash\.com\/@anaex\?utm_source=getoutdoorkitchen&utm_medium=referral$/);
  assert.match(rows[0].sourceUrl, /utm_source=getoutdoorkitchen/);
  assert.equal(rows[0].licenseText, "Unsplash License");
});

test("Pixabay rows carry the Content License and the contributor page", () => {
  const [r] = parsePixabay(fx("pixabay-search"));
  assert.equal(r.sourceId, "195893");
  assert.equal(r.photographerUrl, "https://pixabay.com/users/pixuser-42/");
  assert.equal(r.licenseText, "Pixabay Content License");
  assert.deepEqual(r.tags, ["pizza", "oven", "fire"]);
});

test("Pexels is optional and parses when used", () => {
  assert.equal(parsePexels(fx("pexels-search"))[0].photographer, "Pex Person");
  assert.deepEqual(enabledProviders({}), []);
  assert.deepEqual(enabledProviders({ ...FAKE }), ["unsplash", "pixabay"]);
});

test("Unsplash key goes in the Authorization header, never the URL; scrub hides query keys", async () => {
  let seen;
  const fetchImpl = async (url, opts) => {
    seen = { url, opts };
    return new Response(JSON.stringify(fx("unsplash-search")), { status: 200 });
  };
  await searchProvider("unsplash", "pizza oven", { env: FAKE, fetchImpl });
  assert.ok(!seen.url.includes("test-unsplash"));
  assert.equal(seen.opts.headers.Authorization, "Client-ID test-unsplash");
  assert.equal(scrub("failed https://pixabay.com/api/?key=abc123&q=x"), "failed https://pixabay.com/api/?key=***&q=x");
});

test("Pixabay download fetches a fresh URL by id and returns image bytes", async () => {
  const fetchImpl = async (url) => {
    if (url.startsWith("https://pixabay.com/api/")) return new Response(JSON.stringify(fx("pixabay-search")), { status: 200 });
    return new Response(new Uint8Array([0xff, 0xd8, 0xff]), { status: 200, headers: { "content-type": "image/jpeg" } });
  };
  const a = await downloadPixabay("195893", { env: FAKE, fetchImpl });
  assert.equal(a.mime, "image/jpeg");
  assert.equal(a.bytes.length, 3);
  assert.equal(a.width, 1280);
});

// Minimal in-memory stand-in for the Prisma calls the job makes.
function fakePrisma() {
  const photos = [];
  const searches = [];
  const assets = [];
  const runs = [];
  const match = (p, where = {}) =>
    Object.entries(where).every(([k, v]) => {
      if (v && typeof v === "object" && "not" in v) return p[k] != null;
      return p[k] === v;
    });
  return {
    photos, searches, assets,
    ingestRun: {
      updateMany: async () => ({ count: 0 }),
      create: async ({ data }) => (runs.push({ id: "r" + runs.length, ...data }), runs.at(-1)),
      update: async ({ data }) => Object.assign(runs.at(-1), data),
    },
    photo: {
      count: async ({ where }) => photos.filter((p) => match(p, where)).length,
      findMany: async ({ where }) => photos.filter((p) => match(p, where)).map((p) => ({ ...p, asset: assets.find((a) => a.photoId === p.id) || null })),
      upsert: async ({ where, create, update }) => {
        const ex = photos.find((p) => p.source === where.source_sourceId.source && p.sourceId === where.source_sourceId.sourceId);
        if (ex) return Object.assign(ex, update);
        const row = { id: "p" + photos.length, approvedAt: null, rejectedAt: null, downloadTrackedAt: null, ...create };
        photos.push(row);
        return row;
      },
      update: async ({ where, data }) => Object.assign(photos.find((p) => p.id === where.id), data),
    },
    photoSearch: {
      findUnique: async ({ where }) => searches.find((s) => s.source === where.source_query.source && s.query === where.source_query.query) || null,
      upsert: async ({ where, update, create }) => {
        const ex = searches.find((s) => s.source === where.source_query.source && s.query === where.source_query.query);
        if (ex) return Object.assign(ex, update);
        searches.push({ ...create, searchedAt: new Date() });
      },
    },
    photoAsset: { create: async ({ data }) => assets.push(data) },
  };
}

test("photos job with no keys makes no requests and finishes", async () => {
  const prisma = fakePrisma();
  let calls = 0;
  await runPhotos({ prisma, env: {}, fetchImpl: async () => (calls++, new Response("{}")), log: () => {} });
  assert.equal(calls, 0);
  assert.equal(prisma.photos.length, 0);
});

test("photos job: stores candidates, caches searches, auto-approves one licensed photo per slot and meets provider terms in the same run", async () => {
  const prisma = fakePrisma();
  const urls = [];
  const fetchImpl = async (url) => {
    urls.push(url);
    if (url.startsWith("https://api.unsplash.com/search")) return new Response(JSON.stringify(fx("unsplash-search")));
    if (url.startsWith("https://pixabay.com/api/")) return new Response(JSON.stringify(fx("pixabay-search")));
    if (url.startsWith("https://api.unsplash.com/photos/")) return new Response("{}");
    return new Response(new Uint8Array([1, 2, 3]), { headers: { "content-type": "image/jpeg" } });
  };
  const env = { ...FAKE, PHOTO_MAX_SEARCHES: "2" };
  await runPhotos({ prisma, env, fetchImpl, log: () => {} });
  // Fixtures return the same photo for every query, so one row per provider (re-pointed by upsert).
  assert.equal(prisma.photos.length, 2);
  assert.equal(prisma.searches.length, 4); // 2 searches per provider, the per-run cap
  // Both candidates sit in one slot: exactly one is approved by rule (Unsplash first), with no human step.
  const [unsplash, pixabay] = ["unsplash", "pixabay"].map((s) => prisma.photos.find((p) => p.source === s));
  assert.ok(unsplash.approvedAt && unsplash.approvedBy === "auto");
  assert.equal(pixabay.approvedAt, null);
  assert.equal(unsplash.alt, "pizza in a wood fired oven");
  // ...and the Unsplash download endpoint is fired in the same run, so the photo is live right away.
  assert.ok(unsplash.downloadTrackedAt);
  assert.ok(urls.some((u) => u.includes("/photos/abc123/download")));
  // An admin hides it: it is never approved again, and the next candidate takes the slot.
  Object.assign(unsplash, { approvedAt: null, rejectedAt: new Date(), approvedBy: "admin" });
  await runPhotos({ prisma, env, fetchImpl, log: () => {} });
  assert.equal(unsplash.approvedAt, null);
  assert.ok(pixabay.approvedAt && pixabay.approvedBy === "auto");
  assert.equal(prisma.assets.length, 1);
  assert.ok(photoSlots().length >= 16 + 7);
});
