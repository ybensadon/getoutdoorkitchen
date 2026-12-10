// Pure helpers for normalizing open-data business records and deduplicating them.
// No I/O here, so everything is unit-tested (tests/normalize.test.mjs).

const SUFFIXES = new Set([
  "llc", "l l c", "inc", "incorporated", "corp", "corporation", "co", "company", "ltd", "limited",
  "pllc", "lp", "llp", "pc", "dba", "the",
]);

/** Lowercase, ASCII-fold, "&" -> "and", strip punctuation and legal suffixes. */
export function normalizeName(name) {
  if (!name) return "";
  let s = String(name)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
  const words = s.split(/\s+/).filter(Boolean);
  // Drop legal suffixes anywhere after the first word ("Acme Pavers LLC", "The Stone Co").
  const kept = words.filter((w, i) => !(SUFFIXES.has(w) && (i > 0 || w === "the")));
  return kept.join(" ");
}

/** Tokens of a normalized name, without very common trade words, for fuzzy matching. */
const STOP = new Set(["and", "of", "services", "service", "construction", "contracting", "contractors", "contractor", "group", "design", "designs", "builders", "builder", "inc", "llc"]);
export function nameTokens(name) {
  return normalizeName(name).split(" ").filter((t) => t && !STOP.has(t));
}

/** Jaccard similarity of significant name tokens (0..1). */
export function nameSimilarity(a, b) {
  const A = new Set(nameTokens(a));
  const B = new Set(nameTokens(b));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const t of A) if (B.has(t)) inter++;
  return inter / (A.size + B.size - inter);
}

/** True when two business names refer to the same business with reasonable confidence. */
export function namesMatch(a, b) {
  const na = normalizeName(a);
  const nb = normalizeName(b);
  if (!na || !nb) return false;
  if (na === nb) return true;
  const sim = nameSimilarity(a, b);
  if (sim >= 0.6) return true;
  // One name fully contains the other's significant tokens (e.g. a DBA inside a legal name).
  const ta = nameTokens(a);
  const tb = nameTokens(b);
  const [short, long] = ta.length <= tb.length ? [ta, new Set(tb)] : [tb, new Set(ta)];
  return short.length >= 2 && short.every((t) => long.has(t));
}

/** US phone to E.164 (+1XXXXXXXXXX), or null when it is not a valid 10-digit NANP number. */
export function normalizePhone(raw) {
  if (!raw) return null;
  let d = String(raw).replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  if (d.length !== 10) return null;
  if (!/^[2-9]\d{2}[2-9]\d{6}$/.test(d)) return null;
  return "+1" + d;
}

/** 10-digit national form of an E.164 US number ("+15125550100" -> "5125550100"). */
export function phoneDigits(e164) {
  return e164 ? e164.replace(/^\+1/, "") : null;
}

/** "(512) 555-0100" display form. */
export function formatPhone(e164) {
  const d = phoneDigits(e164);
  return d && d.length === 10 ? "(" + d.slice(0, 3) + ") " + d.slice(3, 6) + "-" + d.slice(6) : null;
}

const PLATFORM_HOSTS = [
  "facebook.com", "instagram.com", "linktr.ee", "yelp.com", "google.com", "business.site", "houzz.com",
  "angi.com", "homeadvisor.com", "nextdoor.com", "thumbtack.com", "bbb.org", "yellowpages.com", "x.com",
  "twitter.com", "linkedin.com", "youtube.com", "tiktok.com", "pinterest.com", "wixsite.com", "godaddysites.com",
];

/** Normalize a website to an https?:// URL, or null when it is not a usable first-party site. */
export function normalizeWebsite(raw) {
  if (!raw) return null;
  let s = String(raw).trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = "http://" + s;
  let u;
  try {
    u = new URL(s);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
  u.hash = "";
  // Drop tracking parameters.
  for (const k of [...u.searchParams.keys()]) if (/^(utm_|fbclid|gclid|y_source)/i.test(k)) u.searchParams.delete(k);
  return u.toString();
}

/** Host without "www.", lowercased; null for social/platform hosts (not a contractor's own domain). */
export function domainOf(url) {
  if (!url) return null;
  let host;
  try {
    host = new URL(url).hostname.toLowerCase();
  } catch {
    return null;
  }
  host = host.replace(/^www\d?\./, "");
  if (PLATFORM_HOSTS.some((p) => host === p || host.endsWith("." + p))) return null;
  return host;
}

/** Great-circle distance in km. */
export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (x) => (x * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/**
 * Deduplicate normalized place records. Two records are the same business when they share a
 * domain, or a phone number, or (same normalized name and within 1 km). Records are merged with a
 * union-find so chains (A~B by phone, B~C by domain) collapse into one group.
 * Each record: { id, name, phone, domain, lat, lng, confidence, ... }.
 * Returns groups: arrays of records, the best record (highest confidence, has website) first.
 */
export function dedupe(records) {
  const parent = records.map((_, i) => i);
  const find = (i) => (parent[i] === i ? i : (parent[i] = find(parent[i])));
  const union = (a, b) => {
    const ra = find(a);
    const rb = find(b);
    if (ra !== rb) parent[rb] = ra;
  };
  const byKey = new Map();
  const link = (key, i) => {
    if (!key) return;
    if (byKey.has(key)) union(byKey.get(key), i);
    else byKey.set(key, i);
  };
  records.forEach((r, i) => {
    link(r.domain ? "d:" + r.domain : null, i);
    link(r.phone ? "p:" + r.phone : null, i);
  });
  // Same name within 1 km.
  const byName = new Map();
  records.forEach((r, i) => {
    const n = normalizeName(r.name);
    if (!n) return;
    const list = byName.get(n) || [];
    for (const j of list) {
      const o = records[j];
      if (r.lat == null || o.lat == null || haversineKm(r.lat, r.lng, o.lat, o.lng) <= 1) union(j, i);
    }
    list.push(i);
    byName.set(n, list);
  });
  const groups = new Map();
  records.forEach((r, i) => {
    const root = find(i);
    if (!groups.has(root)) groups.set(root, []);
    groups.get(root).push(r);
  });
  const score = (r) => (r.domain ? 1 : 0) + (r.phone ? 0.5 : 0) + (r.confidence || 0);
  return [...groups.values()].map((g) => g.sort((a, b) => score(b) - score(a)));
}

/** Merge a dedupe group into one contractor shape (first record wins, gaps filled from the rest). */
export function mergeGroup(group) {
  const first = group[0];
  const pick = (k) => group.map((r) => r[k]).find((v) => v != null && v !== "");
  const categories = [...new Set(group.flatMap((r) => r.categories || []))];
  return {
    ...first,
    phone: pick("phone") ?? null,
    website: pick("website") ?? null,
    domain: pick("domain") ?? null,
    address: pick("address") ?? null,
    locality: pick("locality") ?? null,
    region: pick("region") ?? null,
    postcode: pick("postcode") ?? null,
    categories,
    sourceIds: [...new Set(group.map((r) => r.id))],
  };
}
