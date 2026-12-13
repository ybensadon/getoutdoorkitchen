/**
 * Calculator range math. Pure (no imports), shared by the calculator component and the tests.
 * Every dollar figure comes from the price table (src/content/prices.json or its database snapshot). A part with no
 * sourced price is never estimated: it is listed under "quote" for its line instead.
 */
export type Range = { low: number; high: number };
export type WageRange = Range & { level: string };

export type PriceTable = {
  checked: string;
  items: Record<string, Range>;
  materials: Record<string, Range>;
  covers: Record<string, { item?: string; material?: string } | null>;
  countertops: Record<string, { material: string }>;
  depthFt: number;
  courses: number;
  distanceFt: Record<string, [number, number]>;
  masonry: { unitsPerDay: Range; hoursPerDay: number };
  electrical: { per100Ft: number; fixed: number; factor: Range };
  wages: Record<string, { brickmason: WageRange; electrician: WageRange }>;
};

export type Plan = { layout: string; ft: number; cover: string; top: string; base: string; dist: string; fuel: string; items: string[]; city: string };
export type LineKey = "structure" | "countertops" | "appliances" | "utilities" | "labor" | "permits";
export type Line = { key: LineKey; range: Range | null; quote: string[] };
export type Estimate = { lines: Line[]; total: Range | null; quote: string[]; blocks: number };

/** Bases built on a block core; the other two (stainless cabinets, modular/prefab) are bought as units. */
const NO_BLOCK_CORE = new Set(["stainless-cabinets", "modular"]);
/** Utility items priced from material and labor units below rather than as a product. */
const QUOTE_UTILITIES = new Set(["gas-line", "plumbing-and-drain", "water-line-hose-bib"]);

const add = (a: Range | null, b: Range | null): Range | null => (a && b ? { low: a.low + b.low, high: a.high + b.high } : a || b);
const times = (r: Range, n: number): Range => ({ low: r.low * n, high: r.high * n });

/** 8x8x16 blocks for the island core: front and back walls along the run plus two end walls, "courses" high. */
export function blockCount(ft: number, depthFt: number, courses: number): number {
  const perCourseAlong = (ft * 12) / 16; // blocks per course along one long wall
  const perCourseEnd = (depthFt * 12) / 16; // blocks per course across one end wall
  return Math.ceil(courses * (2 * perCourseAlong + 2 * perCourseEnd));
}

export function estimate(t: PriceTable, p: Plan, utilityIds: string[], names: Record<string, string> = {}): Estimate {
  const nm = (id: string) => names[id] || id;
  const util = new Set(utilityIds);
  const lines: Line[] = [];
  const w = t.wages[p.city] || t.wages[""];

  // Structure: block core material (and the cover kit). Finishes have no sourced price.
  let structure: Range | null = null;
  const sq: string[] = [];
  const core = !NO_BLOCK_CORE.has(p.base);
  const blocks = core ? blockCount(p.ft, t.depthFt, t.courses) : 0;
  if (core && t.materials["cmu-block"]) structure = times(t.materials["cmu-block"], blocks);
  else sq.push("Base units");
  if (core) sq.push("Base finish");
  const cov = t.covers[p.cover];
  if (cov) {
    const r = cov.item ? t.items[cov.item] : cov.material ? t.materials[cov.material] : undefined;
    if (r) structure = add(structure, r);
    else sq.push("Cover");
  }
  lines.push({ key: "structure", range: structure, quote: sq });

  // Countertops: material per sq ft over the run (30 in deep). Only materials with a sourced price.
  const top = t.countertops[p.top];
  const topR = top && t.materials[top.material] ? times(t.materials[top.material], p.ft * t.depthFt) : null;
  lines.push({ key: "countertops", range: topR, quote: topR ? [] : ["Countertop"] });

  // Appliances & extras (the pergola item is skipped when the cover already prices one).
  let apps: Range | null = null;
  const aq: string[] = [];
  for (const id of p.items) {
    if (util.has(id)) continue;
    if (id === "pergola-roof-cover" && cov) continue;
    const r = t.items[id];
    if (r) apps = add(apps, r);
    else aq.push(nm(id));
  }
  lines.push({ key: "appliances", range: apps, quote: aq });

  // Utilities: products with a price, the GFCI circuit from cable and outlet prices, the rest by quote.
  let ut: Range | null = null;
  const uq: string[] = [];
  const [dLow, dHigh] = t.distanceFt[p.dist] || t.distanceFt.close;
  const electric = p.items.includes("electrical-gfci");
  for (const id of p.items) {
    if (!util.has(id)) continue;
    if (id === "electrical-gfci") {
      const cable = t.materials["uf-cable"];
      const gfci = t.materials["gfci"];
      if (cable && gfci) ut = add(ut, { low: cable.low * dLow + gfci.low, high: cable.high * dHigh + gfci.high });
      else uq.push(nm(id));
    } else if (QUOTE_UTILITIES.has(id)) uq.push(nm(id));
    else if (t.items[id]) ut = add(ut, t.items[id]);
    else uq.push(nm(id));
  }
  lines.push({ key: "utilities", range: ut, quote: uq });

  // Labor: mason time for the block core, electrician time for the circuit. Everything else by quote.
  let labor: Range | null = null;
  const lq: string[] = [];
  if (core && blocks > 0) {
    const hLow = (blocks / t.masonry.unitsPerDay.high) * t.masonry.hoursPerDay;
    const hHigh = (blocks / t.masonry.unitsPerDay.low) * t.masonry.hoursPerDay;
    labor = add(labor, { low: hLow * w.brickmason.low, high: hHigh * w.brickmason.high });
    lq.push("Finish and helper time");
  }
  if (electric) {
    const e = t.electrical;
    const hLow = ((dLow / 100) * e.per100Ft + e.fixed) * e.factor.low;
    const hHigh = ((dHigh / 100) * e.per100Ft + e.fixed) * e.factor.high;
    labor = add(labor, { low: hLow * w.electrician.low, high: hHigh * w.electrician.high });
  }
  if (p.items.includes("gas-line")) lq.push("Gas line install");
  if (p.items.includes("plumbing-and-drain") || p.items.includes("water-line-hose-bib")) lq.push("Plumbing install");
  lq.push("Countertop install", "Appliance setup");
  lines.push({ key: "labor", range: labor, quote: lq });

  lines.push({ key: "permits", range: null, quote: ["Permits & design"] });

  let total: Range | null = null;
  for (const l of lines) total = add(total, l.range);
  return { lines, total, quote: lines.flatMap((l) => l.quote), blocks };
}

/** Display money: cents under $10 ("$2.24"), whole dollars under $1,000, then $10 steps, and $100 steps from $10k. */
export function usd(n: number): string {
  if (n < 10) return "$" + n.toFixed(2);
  const r = n >= 10_000 ? Math.round(n / 100) * 100 : n >= 1000 ? Math.round(n / 10) * 10 : Math.round(n);
  return "$" + r.toLocaleString("en-US");
}

/** "$12k" style for the small mobile bar. */
export function usdShort(n: number): string {
  if (n >= 1000) return "$" + (Math.round(n / 100) / 10).toLocaleString("en-US") + "k";
  return usd(n);
}
