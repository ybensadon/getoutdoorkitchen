// Verification, ranking and the city gate, shared by both contractor jobs. Pure functions first
// (unit-tested), then the DB pass that applies them.

export const FRESH_EVIDENCE_DAYS = 90;
export const FRESH_LICENSE_DAYS = 120;
const DAY = 86_400_000;

export function evidenceItems(c) {
  return Array.isArray(c.evidenceJson) ? c.evidenceJson.filter((e) => e && e.isEvidence !== false && e.url) : [];
}

/** Why a contractor is or isn't verified. An editor's "hidden" always wins. */
export function verification(c) {
  const reasons = [];
  if (c.status === "hidden") return { status: "hidden", reasons: ["hidden by an editor"] };
  if (c.operatingStatus && c.operatingStatus !== "open") reasons.push("not listed as open");
  if (!evidenceItems(c).length) reasons.push("no outdoor-kitchen evidence on their own website");
  if (!["active", "not_required"].includes(c.licenseStatus)) reasons.push("license not verified (" + (c.licenseStatus || "unknown") + ")");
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

export function isFresh(c, now = new Date()) {
  const ev = c.evidenceCheckedAt ? (now - new Date(c.evidenceCheckedAt)) / DAY : Infinity;
  const li = c.licenseCheckedAt ? (now - new Date(c.licenseCheckedAt)) / DAY : Infinity;
  return ev <= FRESH_EVIDENCE_DAYS && li <= FRESH_LICENSE_DAYS;
}

/** Word count of editor-written city text. */
export function countWords(text) {
  return (String(text || "").match(/[A-Za-z0-9][A-Za-z0-9'’-]*/g) || []).length;
}

/** Local facts that carry a source URL. */
export function citedFacts(json) {
  return Array.isArray(json) ? json.filter((f) => f && f.text && /^https?:\/\//.test(f.sourceUrl || "")) : [];
}

function shingles(text, n = 5) {
  const w = String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter(Boolean);
  const s = new Set();
  for (let i = 0; i + n <= w.length; i++) s.add(w.slice(i, i + n).join(" "));
  return s;
}

/** Share of a's 5-word shingles that also appear in b (0..1). */
export function overlap(a, b) {
  const A = shingles(a);
  if (!A.size) return 0;
  const B = shingles(b);
  let hit = 0;
  for (const x of A) if (B.has(x)) hit++;
  return hit / A.size;
}

/** JS port of src/lib/indexing.ts cityEligibility (tests assert both agree). */
export function gate(s) {
  if (s.verifiedContractors < 3) return { disposition: "not_rendered", reasons: ["fewer than 3 verified contractors"] };
  const reasons = [];
  if (s.verifiedContractors < 5) reasons.push("fewer than 5 verified contractors");
  if (!s.approved) reasons.push("city list not approved by a person");
  if (s.citySpecificWords < 600) reasons.push("under 600 words of city-specific text");
  if (s.citedLocalFacts < 3) reasons.push("fewer than 3 cited local facts");
  if (s.maxOverlap >= 0.4) reasons.push("overlap with another city is 40% or more");
  if (!s.dataFresh) reasons.push("data is stale");
  return { disposition: reasons.length ? "noindex" : "index", reasons };
}

// ---------------------------------------------------------------------------------------------
// DB pass

/** Recompute contractor statuses, per-city ranks and each city's gate. Idempotent. */
export async function refreshStatusesAndGates(prisma, log = console.log) {
  const now = new Date();
  const contractors = await prisma.contractor.findMany({ include: { cities: true } });
  let verified = 0;
  for (const c of contractors) {
    const v = verification(c);
    if (v.status === "verified") verified++;
    if (v.status !== c.status) await prisma.contractor.update({ where: { id: c.id }, data: { status: v.status } });
    c.status = v.status;
  }

  const cities = await prisma.city.findMany();
  const texts = cities.map((c) => c.cityText || "");
  const summary = { index: 0, noindex: 0, not_rendered: 0 };
  for (const [i, city] of cities.entries()) {
    const links = contractors.flatMap((c) => c.cities.filter((l) => l.cityId === city.id).map((l) => ({ c, l })));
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
    let maxOverlap = 0;
    if (texts[i]) for (const [j, t] of texts.entries()) if (j !== i && t) maxOverlap = Math.max(maxOverlap, overlap(texts[i], t));
    const signals = {
      verifiedContractors: shown.length,
      citySpecificWords: countWords(city.cityText),
      citedLocalFacts: citedFacts(city.localFactsJson).length,
      maxOverlap,
      dataFresh: shown.length > 0 && shown.every((r) => isFresh(r.c, now)),
      approved: !!city.liveAt,
    };
    const g = gate(signals);
    summary[g.disposition]++;
    await prisma.city.update({ where: { id: city.id }, data: { maxOverlap, gateReasons: g.reasons, gateCheckedAt: now } });
  }
  log("[status] contractors verified: " + verified + "/" + contractors.length + "; cities index/noindex/404: " + summary.index + "/" + summary.noindex + "/" + summary.not_rendered);
  return { verified, contractors: contractors.length, cities: summary };
}
