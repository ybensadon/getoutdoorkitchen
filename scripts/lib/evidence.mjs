// Website evidence of outdoor-kitchen work, read from a contractor's own site.
// We store facts (URL, page title, which phrases appeared and how often, check date), never copied
// text or photos. Pure functions; unit-tested in tests/evidence.test.mjs.

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "'", lsquo: "'", ndash: "-", mdash: "-", hellip: "..." };

export function decodeEntities(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") {
      const n = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(n) ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });
}

/** Visible text of an HTML page (scripts, styles, noscript, svg and comments removed). */
export function htmlToText(html) {
  return decodeEntities(
    String(html || "")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6]|section|article|tr)>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t\f\v\u00a0]+/g, " ")
    .replace(/\s*\n\s*/g, "\n")
    .trim();
}

export function pageTitle(html) {
  const m = String(html || "").match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? decodeEntities(m[1]).replace(/\s+/g, " ").trim().slice(0, 200) : null;
}

/** Phrases that show outdoor-kitchen work. Keys are stored, not the surrounding text. */
export const EVIDENCE_PHRASES = [
  ["outdoor kitchen", /\boutdoor[\s-]+kitchens?\b/gi],
  ["bbq island", /\b(?:bbq|barbecue|barbeque|grill)[\s-]+islands?\b/gi],
  ["summer kitchen", /\bsummer[\s-]+kitchens?\b/gi],
  ["outdoor cooking area", /\boutdoor[\s-]+cooking[\s-]+(?:areas?|spaces?|stations?)\b/gi],
  ["built-in grill", /\bbuilt[\s-]+in[\s-]+(?:bbq|barbecue|grills?)\b/gi],
  ["pizza oven", /\b(?:wood[\s-]+fired[\s-]+)?pizza[\s-]+ovens?\b/gi],
];
const CORE = new Set(["outdoor kitchen", "bbq island", "summer kitchen", "outdoor cooking area"]);

/** Count evidence phrases in visible text. */
export function findPhrases(text) {
  const counts = {};
  for (const [key, re] of EVIDENCE_PHRASES) {
    const n = (String(text).match(re) || []).length;
    if (n) counts[key] = n;
  }
  return counts;
}

const DEDICATED_PATH = /outdoor[-_]?kitchen|bbq[-_]?island|barbecue[-_]?island|grill[-_]?island|summer[-_]?kitchen|outdoor[-_]?cooking/i;

/**
 * Evaluate one fetched page. A page is evidence when a core phrase appears and either the page is
 * dedicated to outdoor kitchens (URL or title) or core phrases appear at least twice.
 */
export function evaluatePage({ url, html }) {
  const text = htmlToText(html);
  const title = pageTitle(html);
  const counts = findPhrases(text);
  const core = Object.entries(counts).filter(([k]) => CORE.has(k)).reduce((a, [, n]) => a + n, 0);
  let path = "";
  try {
    path = new URL(url).pathname;
  } catch {}
  const dedicated = DEDICATED_PATH.test(path) || (title ? DEDICATED_PATH.test(title.replace(/\s+/g, "-")) : false);
  const isEvidence = core > 0 && (dedicated || core >= 2);
  return { url, title, phrases: counts, count: core, dedicated, isEvidence, text };
}

const FOLLOW = /outdoor[-_\s]?kitchen|outdoor[-_\s]?living|bbq|barbecue|grill|hardscap|services?|portfolio|gallery|projects?|what[-_\s]we[-_\s]do/i;

/** Same-site links worth following from a home page (outdoor kitchen pages first). Max n. */
export function pickLinks(html, baseUrl, n = 3) {
  const base = new URL(baseUrl);
  const seen = new Set([base.origin + base.pathname]);
  const scored = [];
  for (const m of String(html || "").matchAll(/<a\b[^>]*href\s*=\s*["']([^"'#]+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
    let u;
    try {
      u = new URL(decodeEntities(m[1]), base);
    } catch {
      continue;
    }
    if (!/^https?:$/.test(u.protocol)) continue;
    if (u.hostname.replace(/^www\./, "") !== base.hostname.replace(/^www\./, "")) continue;
    if (/\.(jpe?g|png|gif|webp|pdf|zip|mp4|svg)$/i.test(u.pathname)) continue;
    u.hash = "";
    const key = u.origin + u.pathname;
    if (seen.has(key)) continue;
    const label = htmlToText(m[2]) + " " + u.pathname;
    if (!FOLLOW.test(label)) continue;
    seen.add(key);
    const score = DEDICATED_PATH.test(label.replace(/\s+/g, "-")) ? 2 : /outdoor[-_\s]?living|bbq|grill/i.test(label) ? 1 : 0;
    scored.push({ url: u.toString(), score });
  }
  return scored.sort((a, b) => b.score - a.score).slice(0, n).map((s) => s.url);
}

/**
 * License numbers printed on a contractor's own site, by state. Advertising rules in several states
 * require the number on websites (e.g. California, Oregon). Returns unique strings.
 */
export function extractLicenseNumbers(text, state) {
  const t = String(text || "");
  const out = new Set();
  const add = (v) => v && out.add(v.toUpperCase());
  if (state === "CA") {
    for (const m of t.matchAll(/(?:CSLB|C\.S\.L\.B\.|(?:contractors?['’]?s?\s+)?lic(?:ense|\.)?\s*(?:no\.?|number|num\.?|#)?)\s*[:#]?\s*#?\s*(\d{6,7})\b/gi)) add(m[1]);
  } else if (state === "OR") {
    for (const m of t.matchAll(/\bCCB\s*(?:lic(?:ense|\.)?\s*)?(?:no\.?|number|#)?\s*[:#]?\s*#?\s*(\d{4,6})\b/gi)) add(m[1]);
  } else if (state === "WA") {
    for (const m of t.matchAll(/\b(?:lic(?:ense|\.)?|L&I|contractor\s+reg(?:istration)?)\s*(?:no\.?|number|#)?\s*[:#]?\s*#?\s*([A-Z]{5,6}\*?[A-Z0-9]{3,6})\b/gi)) {
      if (/\d/.test(m[1])) add(m[1].replace("*", "*"));
    }
  } else if (state === "FL") {
    // Florida advertising rules require the license number, e.g. CGC1234567 or RG 0012345.
    for (const m of t.matchAll(/\b(CGC|CBC|CRC|RG|RB|RR)\s*[-#:]?\s*(\d{6,7})\b/gi)) add(m[1] + m[2]);
  } else if (state === "NC") {
    for (const m of t.matchAll(/\b(?:NC\s*)?(?:general\s+contractor|GC|lic(?:ense|\.)?)\s*(?:no\.?|number|#)?\s*[:#]?\s*#?\s*(?:L\.)?(\d{4,6})\b/gi)) add(m[1]);
  }
  return [...out];
}
