/**
 * Server helpers for curated designs: preview markup, estimate and links, all from the homepage designer engine.
 */
import { designerDefaults } from "@/lib/designer/preview";
import type { PriceTable } from "@/lib/estimate";
import { usd } from "@/lib/estimate";
import type { CuratedDesign, DesignConfig } from "@/content/designs";

export type DesignLine = { key: string; range: { low: number; high: number } | null; quote: string[] };

export type DesignView = {
  stage: string;
  legend: string;
  runs: string;
  summary: string;
  lines: DesignLine[];
  total: { low: number; high: number } | null;
  designerHref: string;
  calculatorHref: string;
  query: string;
};

export function designView(prices: PriceTable, d: CuratedDesign): DesignView {
  const state = d.config as unknown as Record<string, unknown>;
  const { preview, engine } = designerDefaults(prices, state);
  const est = engine.estimate() as { lines: DesignLine[]; total: { low: number; high: number } | null };
  const query = engine.query() as string;
  return {
    stage: preview.stage,
    legend: preview.legend,
    runs: preview.runs,
    summary: preview.summary,
    lines: est.lines,
    total: est.total,
    query,
    // One click into the hero designer, pre-loaded with this design. The `from` marker lets the homepage mark it noindex.
    designerHref: `/?${query}&from=${d.slug}#designer`,
    calculatorHref: engine.calcHref() as string,
  };
}

export function rangeText(r: { low: number; high: number } | null): string {
  return r ? `${usd(r.low)}–${usd(r.high)}` : "Get a quote";
}

/** Budget tier from the low end of the sourced range (spec 10.7). */
export function budgetTier(low: number | null | undefined): { id: string; label: string } {
  if (low == null || low < 10_000) return { id: "under-10k", label: "Under $10k" };
  if (low < 20_000) return { id: "10-20k", label: "$10k–$20k" };
  if (low < 35_000) return { id: "20-35k", label: "$20k–$35k" };
  return { id: "35k-plus", label: "$35k+" };
}

export const LAYOUT_LABEL: Record<DesignConfig["layout"], string> = { straight: "Straight", "l-shape": "L-shaped", "u-shape": "U-shaped", galley: "Galley", island: "Island" };
export const COVER_LABEL: Record<DesignConfig["cover"], string> = { open: "Open sky", pergola: "Pergola", roof: "Covered", louvered: "Covered" };

export const FEATURE_LABEL: Record<string, string> = {
  "pizza-oven": "Pizza oven",
  "outdoor-tv": "Outdoor TV",
  "bar-seating": "Bar seating",
  "smoker-kamado": "Smoker / Kamado",
  "ice-bin-cocktail": "Built-in ice bin",
  "flat-top": "Flat-top griddle",
};

export function specLine(d: CuratedDesign): string {
  const c = d.config;
  const layout = LAYOUT_LABEL[c.layout];
  const fp = d.footprint.includes(layout) ? d.footprint : `${layout} · ${d.footprint}`;
  return [fp, c.bar && c.seats ? `${c.seats} seats` : null, COVER_LABEL[c.cover]].filter(Boolean).join(" · ");
}

/** Items in the config that the price file prices, for the per-item breakdown rows. */
export function configItems(c: DesignConfig): string[] {
  const items = c.cook.concat(c.store, c.comfort);
  if (c.bar && c.seats > 0) items.push("dining-set-and-bar-stools");
  return items;
}
