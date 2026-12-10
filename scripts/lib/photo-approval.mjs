// Automatic photo approval (owner decision, Dec 10, 2026: no manual approval step).
//
// A candidate photo is approved by rule, never by a person:
//   - it comes from a licensed source we use (Unsplash, Pixabay or Pexels);
//   - it records that source's license (name and license URL on the provider's own domain);
//   - it has complete attribution: a real photographer name (not the placeholder we store when the
//     provider returns none), a link to the photographer's profile and a link to the photo page, both
//     on the provider's domain and not just its home page;
//   - it has a usable image URL and is at least MIN_WIDTH pixels wide.
// Anything missing a license or a credit is rejected (Photo.rejectedAt + reviewNote "auto: ...") and
// never shown. A photo an admin rejected or hid is never approved again. One approved photo per slot.

export const MIN_WIDTH = 1000;
export const AUTO_APPROVER = "auto";

const PROVIDERS = {
  unsplash: { license: "Unsplash License", host: "unsplash.com" },
  pixabay: { license: "Pixabay Content License", host: "pixabay.com" },
  pexels: { license: "Pexels License", host: "pexels.com" },
};
const PLACEHOLDER_CREDITS = new Set(["", "unknown", "pixabay contributor", "pexels photographer"]);
// Order used to break ties between providers for a slot; search order within a provider is kept.
const PROVIDER_ORDER = ["unsplash", "pixabay", "pexels"];

function hostOk(url, host, { deep = false } = {}) {
  try {
    const u = new URL(url);
    if (u.protocol !== "https:") return false;
    if (!(u.hostname === host || u.hostname.endsWith("." + host))) return false;
    return deep ? u.pathname.replace(/\/+$/, "").length > 0 : true;
  } catch {
    return false;
  }
}

/** { ok, reasons } for one Photo row. Pure. */
export function photoDecision(p) {
  const reasons = [];
  const prov = PROVIDERS[p.source];
  if (!prov) return { ok: false, reasons: ["not from a licensed source we use"] };
  if (String(p.licenseText || "").trim() !== prov.license) reasons.push("missing or unexpected license text");
  if (!hostOk(p.licenseUrl, prov.host)) reasons.push("missing license link");
  if (PLACEHOLDER_CREDITS.has(String(p.photographer || "").trim().toLowerCase())) reasons.push("missing photographer credit");
  if (!hostOk(p.photographerUrl, prov.host, { deep: true })) reasons.push("missing photographer link");
  if (!hostOk(p.sourceUrl, prov.host, { deep: true })) reasons.push("missing photo page link");
  if (!/^https:\/\//.test(String(p.url || ""))) reasons.push("no image URL");
  if (!(Number(p.width) >= MIN_WIDTH)) reasons.push("image narrower than " + MIN_WIDTH + " px");
  return { ok: reasons.length === 0, reasons };
}

/** Alt text: the provider's own description, else the search that found it. Never invented. */
export function altFor(p) {
  const a = String(p.alt || "").trim();
  if (a) return a;
  const q = String(p.query || "").trim();
  return q ? q.charAt(0).toUpperCase() + q.slice(1) : null;
}

/**
 * Apply the rule to every undecided candidate (approvedAt and rejectedAt both null) in each slot.
 * Slots that already have an approved photo are left alone. Returns counts. Idempotent.
 */
export async function autoApprovePhotos(prisma, { now = new Date() } = {}) {
  const counts = { approved: 0, rejected: 0, slots_filled: 0 };
  const undecided = await prisma.photo.findMany({ where: { approvedAt: null, rejectedAt: null } });
  const bySlot = new Map();
  for (const p of undecided) {
    const d = photoDecision(p);
    if (!d.ok) {
      await prisma.photo.update({ where: { id: p.id }, data: { rejectedAt: now, reviewNote: "auto: " + d.reasons.join("; "), approvedBy: AUTO_APPROVER } });
      counts.rejected++;
      continue;
    }
    if (!p.slot) continue; // no slot: nothing to show it in
    if (!bySlot.has(p.slot)) bySlot.set(p.slot, []);
    bySlot.get(p.slot).push(p);
  }
  for (const [slot, list] of bySlot) {
    const has = await prisma.photo.count({ where: { slot, approvedAt: { not: null }, rejectedAt: null } });
    if (has) continue;
    list.sort((a, b) => PROVIDER_ORDER.indexOf(a.source) - PROVIDER_ORDER.indexOf(b.source) || new Date(a.fetchedAt) - new Date(b.fetchedAt));
    const pick = list[0];
    await prisma.photo.update({ where: { id: pick.id }, data: { approvedAt: now, approvedBy: AUTO_APPROVER, alt: altFor(pick) } });
    counts.approved++;
    counts.slots_filled++;
  }
  return counts;
}
