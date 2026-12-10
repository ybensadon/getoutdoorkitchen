// Verification, ranking and the city gate, shared by both contractor jobs. Pure functions first
// (unit-tested), then the DB pass that applies them.

export const FRESH_EVIDENCE_DAYS = 90;
export const FRESH_LICENSE_DAYS = 120; // how old a license check may be before the page stops saying "checked"
const DAY = 86_400_000;

// Auto-publish rules (owner decision, Dec 10, 2026: "get everything auto approved"):
//  - a builder is listed when its own website shows outdoor-kitchen work (existing evidence rules);
//  - a license match is a trust extra, never a requirement;
//  - the one license result that keeps a builder off the list is a board record that says the license
//    is inactive, so we never recommend someone whose license the board shows as expired or revoked.
//    Set to false to list those builders too (they would still show no license line).
export const EXCLUDE_INACTIVE_LICENSE = true;

export function evidenceItems(c) {
  return Array.isArray(c.evidenceJson) ? c.evidenceJson.filter((e) => e && e.isEvidence !== false && e.url) : [];
}

/**
 * Why a contractor is or isn't published ("verified" in the DB). An admin "hidden" always wins.
 * Published = open + website evidence of outdoor-kitchen work. License status never decides it,
 * except that a board record showing an inactive license keeps the builder off the list.
 */
export function verification(c) {
  const reasons = [];
  if (c.status === "hidden") return { status: "hidden", reasons: ["hidden by an admin"] };
  if (c.operatingStatus && c.operatingStatus !== "open") reasons.push("not listed as open");
  if (!evidenceItems(c).length) reasons.push("no outdoor-kitchen evidence on their own website");
  if (EXCLUDE_INACTIVE_LICENSE && c.licenseStatus === "inactive") reasons.push("the state board lists the license as inactive");
  return { status: reasons.length ? "candidate" : "verified", reasons };
}

/** Ranking without ratings: first-party evidence, license, years licensed, distance. */
export function scoreFor(c, distanceKm, now = new Date()) {
  const ev = evidenceItems(c);
  const dedicated = ev.some((e) => e.dedicated);
  const mentions = ev.reduce((a, e) => a + (e.count || 0), 0);
  const years = c.licenseIssuedAt ? Math.max(0, (now - new Date(c.licenseIssuedAt)) / (365.25 * DAY)) : null;
  const inputs = {
    evidencePages: ev.length,
    dedicatedPage: dedicated,
    mentions,
    licenseStatus: c.licenseStatus,
    yearsLicensed: years == null ? null : Math.floor(years),
    distanceKm: distanceKm == null ? null : Math.round(distanceKm * 10) / 10,
  };
  let score = 0;
  score += dedicated ? 3 : ev.length ? 2 : 0;
  score += Math.min(mentions, 5) * 0.2;
  score += Math.min(ev.length, 3) * 0.3;
  score += c.licenseStatus === "active" ? 2 : c.licenseStatus === "not_required" ? 1 : 0;
  score += years == null ? 0 : Math.min(years, 10) * 0.1;
  score -= distanceKm == null ? 0 : distanceKm / 40;
  return { score: Math.round(score * 1000) / 1000, inputs };
}

/** Fresh = the website evidence was checked within 90 days. License checks are an extra and don't count. */
export function isFresh(c, now = new Date()) {
  const ev = c.evidenceCheckedAt ? (now - new Date(c.evidenceCheckedAt)) / DAY : Infinity;
  return ev <= FRESH_EVIDENCE_DAYS;
}

/** Word count of text. */
export function countWords(text) {
  return (String(text || "").match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []).length;
}

/** Local facts that carry a source URL. */
export function citedFacts(json) {
  return Array.isArray(json) ? json.filter((f) => f && f.text && /^https?:\/\//.test(f.sourceUrl || "")) : [];
}

/**
 * JS port of src/lib/indexing.ts cityEligibility (tests assert both agree).
 * Auto-publish: 3+ qualifying builders render the page, 5+ with current data make it indexable.
 * An admin-hidden city is not rendered.
 */
export const MIN_BUILDERS_TO_RENDER = 3;
export const MIN_BUILDERS_TO_INDEX = 5;
export function gate(s) {
  if (s.hidden) return { disposition: "not_rendered", reasons: ["hidden by an admin"] };
  if (s.verifiedContractors < MIN_BUILDERS_TO_RENDER) return { disposition: "not_rendered", reasons: ["fewer than " + MIN_BUILDERS_TO_RENDER + " qualifying builders"] };
  const reasons = [];
  if (s.verifiedContractors < MIN_BUILDERS_TO_INDEX) reasons.push("fewer than " + MIN_BUILDERS_TO_INDEX + " qualifying builders");
  if (!s.dataFresh) reasons.push("builder website checks are older than " + FRESH_EVIDENCE_DAYS + " days");
  return { disposition: reasons.length ? "noindex" : "index", reasons };
}

// ---------------------------------------------------------------------------------------------
// DB pass

/** Recompute contractor statuses, per-city ranks and each city's gate. Idempotent. */
export async function refreshStatusesAndGates(prisma, log = console.log) {
  const now = new Date();
  // Only the fields the rules read, so a big directory stays small in memory.
  const contractors = await prisma.contractor.findMany({
    select: {
      id: true, status: true, operatingStatus: true, evidenceJson: true, evidenceCheckedAt: true, licenseStatus: true, licenseIssuedAt: true,
      cities: { select: { cityId: true, distanceKm: true } },
    },
  });
  let verified = 0;
  for (const c of contractors) {
    const v = verification(c);
    if (v.status === "verified") verified++;
    if (v.status !== c.status) await prisma.contractor.update({ where: { id: c.id }, data: { status: v.status } });
    c.status = v.status;
  }

  const linksByCity = new Map();
  for (const c of contractors) for (const l of c.cities) (linksByCity.get(l.cityId) || linksByCity.set(l.cityId, []).get(l.cityId)).push({ c, l });

  const cities = await prisma.city.findMany({ select: { id: true, hiddenAt: true } });
  const summary = { index: 0, noindex: 0, not_rendered: 0 };
  for (const city of cities) {
    const links = linksByCity.get(city.id) || [];
    const ranked = links
      .map(({ c, l }) => ({ c, l, ...scoreFor(c, l.distanceKm, now) }))
      .sort((a, b) => Number(b.c.status === "verified") - Number(a.c.status === "verified") || b.score - a.score);
    for (const [rank, r] of ranked.entries()) {
      await prisma.contractorCity.update({
        where: { contractorId_cityId: { contractorId: r.c.id, cityId: city.id } },
        data: { rank: rank + 1, score: r.score, scoreInputs: r.inputs },
      });
    }
    const shown = ranked.filter((r) => r.c.status === "verified");
    const signals = {
      verifiedContractors: shown.length,
      dataFresh: shown.length > 0 && shown.every((r) => isFresh(r.c, now)),
      hidden: !!city.hiddenAt,
    };
    const g = gate(signals);
    summary[g.disposition]++;
    await prisma.city.update({ where: { id: city.id }, data: { gateReasons: g.reasons, gateCheckedAt: now } });
  }
  log("[status] contractors verified: " + verified + "/" + contractors.length + "; cities index/noindex/404: " + summary.index + "/" + summary.noindex + "/" + summary.not_rendered);
  return { verified, contractors: contractors.length, cities: summary };
}
