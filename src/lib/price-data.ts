/**
 * Calculator prices: the shape of src/content/prices.json (also stored in the PriceSnapshot table by the monthly
 * refresh), validation, the database-or-file merge, and the compact table the calculator runs on.
 * Pure module (no runtime imports), so tests can import it directly.
 */
import type { PriceTable, Range } from "./estimate";

export type PriceSample = { title: string; retailer: string; url: string; price: number; perUnit?: number; checkedAt: string };
export type PriceEntry = {
  label: string;
  unit: string;
  low: number;
  high: number;
  method: string;
  checkedAt: string;
  source: string;
  sourceUrl: string;
  divisor?: number;
  stale?: boolean;
  samples: PriceSample[];
};
export type WageStat = { p25: number; median: number; p75: number; level?: "metro" | "state" | "national" };
export type CityWages = { msa: string; msaTitle: string; wages: Record<string, WageStat> };
export type LaborSource = { label: string; source: string; sourceUrl: string; checkedAt: string; excludes: string; wage: string };
export type PriceFile = {
  version: number;
  checkedAt: string;
  currency: string;
  rangeMethod: string;
  staleAfterDays: number;
  items: Record<string, PriceEntry>;
  unpriced: Record<string, string>;
  materials: Record<string, PriceEntry>;
  covers: Record<string, { item?: string; material?: string } | null>;
  countertops: Record<string, { material: string }>;
  assumptions: {
    counterDepthFt: number;
    blockCourses: number;
    blocksPerSqFt: number;
    blocksPerSqFtSource: string;
    blocksPerSqFtUrl: string;
    distanceFt: Record<string, [number, number]>;
    distanceNote: string;
    blockCoursesNote: string;
  };
  labor: {
    masonry: LaborSource & { unitsPerMasonDay: Range; hoursPerDay: number; hoursPerDayNote: string };
    electrical: LaborSource & { hoursPer100Ft: number; hoursPer100FtNote: string; hoursEach: Record<string, number>; outdoorFactor: Range };
    quoteOnly: Record<string, string>;
  };
  wages: {
    release: string;
    source: string;
    sourceUrl: string;
    checkedAt: string;
    note: string;
    occupations: Record<string, string>;
    newerRelease?: string | null;
    national: Record<string, WageStat>;
    states: Record<string, Record<string, WageStat>>;
    cities: Record<string, CityWages>;
  };
};

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isNum = (n: unknown): n is number => typeof n === "number" && Number.isFinite(n);
const isUrl = (u: unknown): u is string => typeof u === "string" && /^https:\/\/[^\s]+$/.test(u);

/** Problems with one entry; empty when it can be shown. */
export function entryProblems(e: unknown): string[] {
  const x = e as PriceEntry;
  const out: string[] = [];
  if (!x || typeof x !== "object") return ["not an object"];
  if (!isNum(x.low) || !isNum(x.high) || x.low < 0 || x.high < x.low) out.push("low/high");
  if (typeof x.unit !== "string" || !x.unit) out.push("unit");
  if (typeof x.source !== "string" || !x.source) out.push("source");
  if (!isUrl(x.sourceUrl)) out.push("sourceUrl");
  if (typeof x.checkedAt !== "string" || !DATE.test(x.checkedAt)) out.push("checkedAt");
  if (!Array.isArray(x.samples) || x.samples.length < 3) out.push("samples");
  else for (const s of x.samples) if (!isUrl(s.url) || !isNum(s.price) || s.price <= 0 || !DATE.test(s.checkedAt || "")) { out.push("sample"); break; }
  return out;
}

/** True when the object has the price file shape (used for the database row before it replaces the file). */
export function isPriceFile(x: unknown): x is PriceFile {
  const f = x as PriceFile;
  return !!f && typeof f === "object" && typeof f.checkedAt === "string" && !!f.items && !!f.materials && !!f.labor && !!f.wages && !!f.wages.cities && !!f.assumptions;
}

/**
 * The prices to use: the database snapshot entry by entry when it is valid and at least as recent as the file's,
 * otherwise the file. A missing, empty or broken database row gives the file unchanged.
 */
export function mergePrices(dbData: unknown, file: PriceFile): { prices: PriceFile; from: "db" | "file" | "mixed" } {
  if (!isPriceFile(dbData)) return { prices: file, from: "file" };
  const pick = (a: Record<string, PriceEntry>, b: Record<string, PriceEntry>) => {
    const out: Record<string, PriceEntry> = {};
    let fromDb = 0;
    for (const id of new Set([...Object.keys(b), ...Object.keys(a)])) {
      const d = a[id];
      const f = b[id];
      if (d && entryProblems(d).length === 0 && (!f || d.checkedAt >= f.checkedAt)) {
        out[id] = d;
        fromDb++;
      } else if (f) out[id] = f;
    }
    return { out, fromDb };
  };
  const items = pick(dbData.items || {}, file.items);
  const materials = pick(dbData.materials || {}, file.materials);
  const wagesOk = dbData.wages && dbData.wages.cities && Object.keys(dbData.wages.cities).length > 0 && dbData.wages.checkedAt >= file.wages.checkedAt;
  const prices: PriceFile = {
    ...file,
    checkedAt: dbData.checkedAt > file.checkedAt ? dbData.checkedAt : file.checkedAt,
    items: items.out,
    unpriced: Object.fromEntries(Object.entries(file.unpriced).filter(([id]) => !items.out[id])),
    materials: materials.out,
    wages: wagesOk ? dbData.wages : file.wages,
    labor: dbData.labor && dbData.labor.masonry && dbData.labor.masonry.checkedAt >= file.labor.masonry.checkedAt ? dbData.labor : file.labor,
  };
  const total = Object.keys(items.out).length + Object.keys(materials.out).length;
  const fromDb = items.fromDb + materials.fromDb;
  return { prices, from: fromDb === 0 ? "file" : fromDb === total ? "db" : "mixed" };
}

/** Wages for a city slug: its metro (or the state or national figure the file fell back to), else national. */
export function wagesFor(p: PriceFile, citySlug: string | null | undefined, state?: string | null): Record<string, WageStat> {
  const c = citySlug ? p.wages.cities[citySlug] : undefined;
  if (c) return c.wages;
  const s = state ? p.wages.states[state] : undefined;
  if (s) return Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { ...v, level: "state" as const }]));
  return Object.fromEntries(Object.entries(p.wages.national).map(([k, v]) => [k, { ...v, level: "national" as const }]));
}

/** The compact table the calculator component gets (no product lists, so the page stays light). */
export function toPriceTable(p: PriceFile): PriceTable {
  const r = (e: PriceEntry) => ({ low: e.low, high: e.high });
  const wages: PriceTable["wages"] = { "": wageRow(wagesFor(p, null)) };
  for (const slug of Object.keys(p.wages.cities)) wages[slug] = wageRow(p.wages.cities[slug].wages);
  return {
    checked: checkedLabel(p),
    items: Object.fromEntries(Object.entries(p.items).map(([k, e]) => [k, r(e)])),
    materials: Object.fromEntries(Object.entries(p.materials).map(([k, e]) => [k, r(e)])),
    covers: p.covers,
    countertops: p.countertops,
    depthFt: p.assumptions.counterDepthFt,
    courses: p.assumptions.blockCourses,
    distanceFt: p.assumptions.distanceFt,
    masonry: { unitsPerDay: p.labor.masonry.unitsPerMasonDay, hoursPerDay: p.labor.masonry.hoursPerDay },
    electrical: { per100Ft: p.labor.electrical.hoursPer100Ft, fixed: Object.values(p.labor.electrical.hoursEach).reduce((a, b) => a + b, 0), factor: p.labor.electrical.outdoorFactor },
    wages,
  };
}

function wageRow(w: Record<string, WageStat>) {
  const one = (k: string) => ({ low: w[k].p25, high: w[k].p75, level: w[k].level || "national" });
  return { brickmason: one("brickmason"), electrician: one("electrician") };
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const mon = (d: string) => MONTHS[Number(d.slice(5, 7)) - 1] + " " + d.slice(0, 4);

/** "Dec 2026", or "Sep–Dec 2026" / "Nov 2026–Jan 2027" when entries were last checked in different months. */
export function checkedLabel(p: PriceFile): string {
  const dates = [...Object.values(p.items), ...Object.values(p.materials)].map((e) => e.checkedAt).filter((d) => DATE.test(d)).sort();
  if (!dates.length) return mon(p.checkedAt);
  const a = dates[0];
  const b = dates[dates.length - 1];
  if (a.slice(0, 7) === b.slice(0, 7)) return mon(a);
  if (a.slice(0, 4) === b.slice(0, 4)) return MONTHS[Number(a.slice(5, 7)) - 1] + "–" + mon(b);
  return mon(a) + "–" + mon(b);
}

/** Entries last checked more than staleAfterDays before "now". */
export function staleIds(p: PriceFile, now = new Date()): string[] {
  const limit = now.getTime() - p.staleAfterDays * 86_400_000;
  return [...Object.entries(p.items), ...Object.entries(p.materials)].filter(([, e]) => Date.parse(e.checkedAt + "T00:00:00Z") < limit).map(([k]) => k);
}
