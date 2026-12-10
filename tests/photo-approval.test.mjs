import { test } from "node:test";
import assert from "node:assert/strict";
import { photoDecision, autoApprovePhotos, altFor, MIN_WIDTH } from "../scripts/lib/photo-approval.mjs";

const good = (o = {}) => ({
  id: "p1", source: "unsplash", sourceId: "a", slot: "recipe:x", query: "wood fired oven pizza", fetchedAt: new Date("2026-12-10"),
  url: "https://images.unsplash.com/photo-1", licenseText: "Unsplash License", licenseUrl: "https://unsplash.com/license",
  photographer: "Ana Example", photographerUrl: "https://unsplash.com/@ana?utm_source=getoutdoorkitchen", sourceUrl: "https://unsplash.com/photos/a?utm_source=getoutdoorkitchen",
  width: 4000, height: 2667, alt: null, approvedAt: null, rejectedAt: null, ...o,
});

test("a licensed source with license, credit, links and size is approved", () => {
  assert.deepEqual(photoDecision(good()), { ok: true, reasons: [] });
  assert.equal(photoDecision(good({ source: "pixabay", licenseText: "Pixabay Content License", licenseUrl: "https://pixabay.com/service/license-summary/", photographerUrl: "https://pixabay.com/users/u-1/", sourceUrl: "https://pixabay.com/photos/x-1/" })).ok, true);
  assert.equal(photoDecision(good({ source: "pexels", licenseText: "Pexels License", licenseUrl: "https://www.pexels.com/license/", photographerUrl: "https://www.pexels.com/@p", sourceUrl: "https://www.pexels.com/photo/1/" })).ok, true);
});

test("anything missing a license or a credit is rejected", () => {
  const bad = [
    good({ licenseText: "" }),
    good({ licenseText: "Some other license" }),
    good({ licenseUrl: null }),
    good({ licenseUrl: "https://evil.example/license" }),
    good({ photographer: "" }),
    good({ photographer: "Unknown" }), // the placeholder stored when Unsplash returns no name
    good({ source: "pixabay", licenseText: "Pixabay Content License", licenseUrl: "https://pixabay.com/service/license-summary/", photographer: "Pixabay contributor", photographerUrl: "https://pixabay.com/users/u-1/", sourceUrl: "https://pixabay.com/photos/x-1/" }),
    good({ photographerUrl: "https://unsplash.com/" }), // bare provider home is not a credit link
    good({ photographerUrl: null }),
    good({ sourceUrl: "http://unsplash.com/photos/a" }),
    good({ sourceUrl: "https://elsewhere.example/photos/a" }),
    good({ url: "" }),
    good({ width: MIN_WIDTH - 1 }),
    good({ source: "own" }),
  ];
  for (const p of bad) assert.equal(photoDecision(p).ok, false, JSON.stringify(p));
});

test("alt text is the provider's description, else the search that found it, never invented", () => {
  assert.equal(altFor(good({ alt: "Pizza in an oven" })), "Pizza in an oven");
  assert.equal(altFor(good()), "Wood fired oven pizza");
  assert.equal(altFor(good({ query: null })), null);
});

function fake(rows) {
  const match = (p, w = {}) => Object.entries(w).every(([k, v]) => (v && typeof v === "object" && "not" in v ? p[k] != null : p[k] === v));
  return {
    rows,
    photo: {
      findMany: async ({ where }) => rows.filter((p) => match(p, where)),
      count: async ({ where }) => rows.filter((p) => match(p, where)).length,
      update: async ({ where, data }) => Object.assign(rows.find((p) => p.id === where.id), data),
    },
  };
}

test("auto-approve: one per slot, rejects bad candidates, leaves approved and admin-hidden photos alone", async () => {
  const rows = [
    good({ id: "a", slot: "s1", sourceId: "a" }),
    good({ id: "b", slot: "s1", sourceId: "b" }), // second good candidate for the same slot: not approved
    good({ id: "c", slot: "s2", sourceId: "c", photographer: "Unknown" }), // no credit -> rejected
    good({ id: "d", slot: "s3", sourceId: "d", approvedAt: new Date("2026-12-01"), approvedBy: "someone" }), // already approved
    good({ id: "e", slot: "s3", sourceId: "e" }), // slot already has one
    good({ id: "f", slot: "s4", sourceId: "f", rejectedAt: new Date(), approvedBy: "admin" }), // admin-hidden
    good({ id: "g", slot: "s5", sourceId: "g", licenseText: "" }), // no license -> rejected
  ];
  const db = fake(rows);
  const counts = await autoApprovePhotos(db);
  const by = Object.fromEntries(rows.map((r) => [r.id, r]));
  assert.ok(by.a.approvedAt && by.a.approvedBy === "auto" && by.a.alt === "Wood fired oven pizza");
  assert.equal(by.b.approvedAt, null);
  assert.equal(by.b.rejectedAt, null);
  assert.ok(by.c.rejectedAt && /missing photographer credit/.test(by.c.reviewNote));
  assert.ok(by.g.rejectedAt && /license/.test(by.g.reviewNote));
  assert.equal(by.d.approvedBy, "someone");
  assert.equal(by.e.approvedAt, null);
  assert.equal(by.f.approvedAt, null);
  assert.deepEqual(counts, { approved: 1, rejected: 2, slots_filled: 1 });
  // Idempotent: a second pass changes nothing.
  assert.deepEqual(await autoApprovePhotos(db), { approved: 0, rejected: 0, slots_filled: 0 });
  // Hiding the approved photo lets the next good candidate take the slot.
  Object.assign(by.a, { approvedAt: null, rejectedAt: new Date(), approvedBy: "admin" });
  assert.deepEqual(await autoApprovePhotos(db), { approved: 1, rejected: 0, slots_filled: 1 });
  assert.ok(by.b.approvedAt);
});
