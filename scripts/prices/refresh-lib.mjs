// Pure helpers for the monthly price refresh (scripts/prices/refresh.mjs). No network, no database: tested in
// tests/prices.test.mjs.

/** Range rule used everywhere: 5+ values -> 20th to 80th percentile (nearest rank); 3-4 -> lowest to highest. */
export function rangeOf(values) {
  const s = values.filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
  const n = s.length;
  if (n < 3) return null;
  if (n >= 5) {
    const r = (p) => s[Math.max(0, Math.ceil(p * n) - 1)];
    return { low: r(0.2), high: r(0.8), method: "20th to 80th percentile (nearest rank) of " + n + " products" };
  }
  return { low: s[0], high: s[n - 1], method: "lowest to highest of " + n + " products" };
}

const round2 = (n) => Math.round(n * 100) / 100;

/** Rebuild an entry's low/high/method/checkedAt/stale from its samples (divisor turns a pack price into a unit price). */
export function recompute(entry, now = new Date(), staleAfterDays = 90) {
  const div = entry.divisor || 1;
  const samples = entry.samples.map((s) => (entry.divisor ? { ...s, perUnit: round2(s.price / div) } : s));
  const r = rangeOf(samples.map((s) => s.price / div));
  if (!r) return { ...entry, samples };
  const note = String(entry.method || "").split("; ").slice(1).join("; ");
  const checkedAt = samples.map((s) => s.checkedAt).sort()[0];
  return {
    ...entry,
    samples,
    low: round2(r.low),
    high: round2(r.high),
    method: r.method + (note ? "; " + note : ""),
    checkedAt,
    stale: isStale(checkedAt, now, staleAfterDays),
  };
}

export function isStale(date, now = new Date(), days = 90) {
  return Date.parse(date + "T00:00:00Z") < now.getTime() - days * 86_400_000;
}

/** Prices in schema.org JSON-LD (Product/Offer/AggregateOffer) and price meta tags of a product page. */
export function extractPagePrices(html) {
  const out = [];
  const push = (v) => {
    const n = Number(String(v).replace(/[$,\s]/g, ""));
    if (Number.isFinite(n) && n > 0) out.push(n);
  };
  const walk = (node) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    const t = [].concat(node["@type"] || []).join(" ");
    if (/Offer/.test(t)) {
      if (node.price != null) push(node.price);
      if (node.lowPrice != null) push(node.lowPrice);
      if (node.priceSpecification && node.priceSpecification.price != null) push(node.priceSpecification.price);
    }
    for (const k of Object.keys(node)) if (k !== "@context") walk(node[k]);
  };
  for (const m of html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      walk(JSON.parse(m[1].trim()));
    } catch {
      /* not JSON */
    }
  }
  for (const m of html.matchAll(/<meta[^>]+(?:property|itemprop|name)=["'](?:product:price:amount|og:price:amount|price)["'][^>]*content=["']([\d.,]+)["']/gi)) push(m[1]);
  return out;
}

/** Shopify product URL -> its public product JSON (/products/<handle>.json), else null. */
export function shopifyJsonUrl(url) {
  try {
    const u = new URL(url);
    const m = u.pathname.match(/^\/(?:collections\/[^/]+\/)?products\/([^/.]+)\/?$/);
    return m ? u.origin + "/products/" + m[1] + ".json" : null;
  } catch {
    return null;
  }
}

export function shopifyPrices(json) {
  const vs = json && json.product && Array.isArray(json.product.variants) ? json.product.variants : [];
  return vs.map((v) => Number(v.price)).filter((n) => Number.isFinite(n) && n > 0);
}

/** The listed price closest to the last good one (a page can list several variants), or null. */
export function closest(prices, prev) {
  if (!prices.length) return null;
  return prices.reduce((a, b) => (Math.abs(b - prev) < Math.abs(a - prev) ? b : a));
}

/** A new price is taken only within +-60% of the last good one; a bigger jump is more likely a wrong variant or page. */
export function acceptPrice(prev, next, maxChange = 0.6) {
  return Number.isFinite(next) && next > 0 && Math.abs(next - prev) / prev <= maxChange;
}

/** "May 2025" -> the next OEWS metro file (May 2026), to tell when a newer release is out. */
export function nextOewsUrl(release) {
  const y = Number(String(release).match(/(\d{4})/)?.[1]);
  if (!y) return null;
  return "https://www.bls.gov/oes/special-requests/oesm" + String((y + 1) % 100).padStart(2, "0") + "ma.zip";
}

/** Database snapshot entries win when valid and at least as recent as the file's (same rule as src/lib/price-data.ts). */
export function mergeSnapshot(db, file) {
  if (!db || typeof db !== "object" || !db.items || !db.materials) return structuredClone(file);
  const ok = (e) => e && Number.isFinite(e.low) && Number.isFinite(e.high) && Array.isArray(e.samples) && e.samples.length >= 3 && /^https:\/\//.test(e.sourceUrl || "");
  const pick = (a, b) => {
    const out = {};
    for (const id of new Set([...Object.keys(b), ...Object.keys(a)])) out[id] = ok(a[id]) && (!b[id] || a[id].checkedAt >= b[id].checkedAt) ? a[id] : b[id];
    return out;
  };
  const merged = structuredClone(file);
  merged.items = pick(db.items, file.items);
  merged.materials = pick(db.materials, file.materials);
  merged.unpriced = Object.fromEntries(Object.entries(file.unpriced).filter(([id]) => !merged.items[id]));
  if (db.wages && db.wages.checkedAt >= file.wages.checkedAt && db.wages.cities) merged.wages = db.wages;
  if (db.labor && db.labor.masonry && db.labor.masonry.checkedAt >= file.labor.masonry.checkedAt) merged.labor = db.labor;
  return merged;
}
