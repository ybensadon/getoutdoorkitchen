/**
 * Server-side render of the homepage designer's default state, so crawlers and the first paint see the
 * default 2.5D preview, block strip, first tab and live range before the client engine mounts.
 * The engine only touches the handful of elements below, so a tiny element stub stands in for the DOM.
 */
import type { PriceTable } from "@/lib/estimate";
// plain JS engine ported from the approved mock
import { createDesigner } from "./engine.js";

export type DesignerPreview = {
  stage: string;
  legend: string;
  summary: string;
  runs: string;
  tip: string;
  tipHidden: boolean;
  tabs: string;
  panel: string;
  cbVal: string;
  cbSub: string;
  cbLines: string;
  cbNote: string;
  dockVal: string;
  calcHref: string;
  examples: string;
};

type Stub = { innerHTML: string; textContent: string; hidden: boolean; disabled: boolean; href: string; dataset: Record<string, string>; classList: { toggle(): void; add(): void; remove(): void }; setAttribute(): void; querySelector(): null };

export function designerDefaults(prices: PriceTable, state?: Record<string, unknown>): { preview: DesignerPreview; engine: ReturnType<typeof createDesigner> } {
  const els: Record<string, Stub> = {};
  const mk = (id: string): Stub =>
    (els[id] ||= { innerHTML: "", textContent: "", hidden: false, disabled: false, href: "", dataset: {}, classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {}, querySelector: () => null });
  const g = globalThis as unknown as Record<string, unknown>;
  const hadDoc = "document" in g;
  const prevDoc = g.document;
  g.document = {
    querySelector: (s: string) => (s.startsWith("#") ? mk(s.slice(1)) : null),
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
    getElementById: (id: string) => mk(id),
  };
  try {
    const engine = createDesigner(prices, { preview: true, state });
    const h = (id: string) => mk(id).innerHTML;
    const t = (id: string) => mk(id).textContent;
    const preview: DesignerPreview = {
      stage: h("stage"),
      legend: h("pvLegend"),
      summary: t("pvSum"),
      runs: h("runs"),
      tip: h("blocksTip"),
      tipHidden: mk("blocksTip").hidden,
      tabs: h("tabs"),
      panel: h("panel"),
      cbVal: t("cbVal"),
      cbSub: t("cbSub"),
      cbLines: h("cbLines"),
      cbNote: h("cbNote"),
      dockVal: t("dockVal"),
      calcHref: mk("openCalc").href,
      examples: h("exGrid"),
    };
    engine.destroy();
    return { preview, engine };
  } finally {
    if (hadDoc) g.document = prevDoc;
    else delete g.document;
  }
}
