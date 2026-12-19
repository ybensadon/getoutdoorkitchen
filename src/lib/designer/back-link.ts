/**
 * "Back to my design" link from /cost-calculator to the homepage designer. Pure, so tests can import it.
 */
/** Item ids only the homepage designer uses, grouped the way the designer's URL stores them. */
const DESIGN_COOK = ["built-in-gas-grill", "kamado", "pellet-grill", "wood-fired-pizza-oven", "gas-pizza-oven", "flat-top-plancha", "side-burner", "power-burner", "warming-drawer"];
const DESIGN_STORE = ["outdoor-refrigerator", "ice-maker", "beverage-center", "sink-and-faucet", "trash-pull-out", "storage-drawers-and-doors", "paper-towel-drawer", "prep-station", "kegerator", "wine-fridge", "drop-in-cooler", "cocktail-station"];
const DESIGN_COMFORT = ["vent-hood", "lighting", "patio-heater", "fire-pit-cooking-table", "outdoor-tv", "overhead-infrared-heater", "outdoor-audio", "ceiling-fans", "misting-system"];
const DESIGN_CLAD: Record<string, string> = { "stone-veneer": "stone-veneer", stucco: "stucco", brick: "brick", "wood-look-porcelain": "porcelain-tile", "reclaimed-wood": "wood" };

/**
 * "Back to my design" target: the homepage designer with the visitor's current plan.
 * Starts from the design the visitor arrived with (the designer's own params, passed as ?design=...), then applies
 * whatever changed here (layout, size, cover, countertop, base finish, items). arr (block order) is kept while it
 * still lists exactly the selected counter blocks.
 */
export function designHref(s: { layout: string; ft: number; cover: string; top: string; base: string; items: string[] }, design: string | null): string {
  const d = new URLSearchParams(design || "");
  const q = new URLSearchParams();
  const items = new Set(s.items);
  const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));
  q.set("layout", s.layout);
  q.set("ft", String(s.ft));
  // Cover: keep a designer-only "louvered" choice while the calculator still says roof.
  q.set("cover", d.get("cover") === "louvered" && s.cover === "roof" ? "louvered" : s.cover);
  if (d.has("bar") || items.has("dining-set-and-bar-stools")) {
    const bar = items.has("dining-set-and-bar-stools");
    q.set("bar", bar ? "1" : "0");
    q.set("seats", bar ? d.get("seats") || "3" : "0");
  }
  if (d.get("frame")) q.set("frame", d.get("frame")!);
  const clad = DESIGN_CLAD[s.base];
  if (clad) q.set("clad", clad);
  else if (d.get("clad")) q.set("clad", d.get("clad")!);
  q.set("top", s.top);
  if (d.get("patio")) q.set("patio", d.get("patio")!);
  const cook = DESIGN_COOK.filter((i) => items.has(i));
  const store = DESIGN_STORE.filter((i) => items.has(i));
  const comfort = DESIGN_COMFORT.filter((i) => items.has(i));
  if (d.has("cook") || cook.length) q.set("cook", cook.join(","));
  if (d.get("grill")) q.set("grill", d.get("grill")!);
  if (d.has("store") || store.length) q.set("store", store.join(","));
  if (d.has("comfort") || comfort.length) q.set("comfort", comfort.join(","));
  q.set("gfci", items.has("electrical-gfci") ? "1" : "0");
  const arr = d.get("arr");
  if (arr) {
    const flat = arr.split("|").flatMap((r) => r.split(",").filter(Boolean));
    const blocks = cook.concat(store);
    if (same(flat, blocks)) q.set("arr", arr);
  }
  return "/?" + q.toString().replace(/%2C/g, ",").replace(/%7C/g, "|") + "#designer";
}
