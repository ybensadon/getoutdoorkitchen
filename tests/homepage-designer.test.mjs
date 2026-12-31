// Homepage redesign (Dec 19, 2026): hero designer, contractor demotion, sourced prices, calculator carry-through.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createDesigner } from "../src/lib/designer/engine.js";
import { designerDefaults } from "../src/lib/designer/preview.ts";
import { toPriceTable } from "../src/lib/price-data.ts";
import { estimate } from "../src/lib/estimate.ts";
import { designHref } from "../src/lib/designer/back-link.ts";

const read = (p) => readFileSync(new URL("../" + p, import.meta.url), "utf8");
const prices = JSON.parse(read("src/content/prices.json"));
const catalog = JSON.parse(read("src/content/calculator.json"));
const T = toPriceTable(prices);
const ids = catalog.rows.flatMap((r) => r.items.map((i) => i.id));
const utilityIds = catalog.rows[catalog.rows.length - 1].items.map((i) => i.id);

function engineFor(state) {
  const els = {};
  const mk = (id) => (els[id] ||= { innerHTML: "", textContent: "", hidden: false, disabled: false, href: "", dataset: {}, classList: { toggle() {}, add() {}, remove() {} }, setAttribute() {}, querySelector: () => null });
  const prev = globalThis.document;
  globalThis.document = { querySelector: (s) => (s.startsWith("#") ? mk(s.slice(1)) : null), querySelectorAll: () => [], addEventListener() {}, removeEventListener() {}, getElementById: mk };
  try {
    const e = createDesigner(T, { preview: true, state });
    const out = { engine: e, html: (id) => mk(id).innerHTML, text: (id) => mk(id).textContent, hidden: (id) => mk(id).hidden, href: (id) => mk(id).href };
    e.destroy();
    return out;
  } finally {
    if (prev === undefined) delete globalThis.document;
    else globalThis.document = prev;
  }
}

test("homepage: designer hero, H1, section order, no photo-render chip, no email wall or affiliates", () => {
  const page = read("src/app/page.tsx");
  const designer = read("src/components/Designer.tsx");
  assert.match(designer, /Design your own/);
  assert.match(designer, /<i>outdoor kitchen<\/i>/);
  assert.match(page, /<Designer prices=\{priceTable\} preview=\{preview\} createdDate=\{indexable \? PAGE_PUBLISHED\["\/"\] : null\} \/>/);
  const order = ["<Designer ", "sec pillars", "Pick your flame", "Outdoor kitchen guides", 'className="builders"'].map((k) => page.indexOf(k));
  assert.doesNotMatch(designer, /Build an outdoor kitchen ·/);
  assert.doesNotMatch(designer, /no sign-up/);
  assert.match(page, /<h2 className="h2">Outdoor kitchen guides<\/h2>/);
  for (let i = 1; i < order.length; i++) assert.ok(order[i - 1] > 0 && order[i] > order[i - 1], "section order " + i);
  assert.match(designer, /Example designs, ready to make your own\./);
  assert.match(designer, /Live 2\.5D preview/);
  assert.doesNotMatch(read("src/lib/designer/engine.js"), /A raised ledge for stools on the guest side/);
  const card = read("src/components/DesignCard.tsx");
  assert.doesNotMatch(card, /View design/);
  assert.match(card, /className="dz-card-main"/);
  assert.match(card, /Start from this layout/);
  assert.doesNotMatch(card, /<Link[^>]*>[\s\S]*<Link/);
  const all = page + designer + read("src/lib/designer/engine.js") + read("src/app/designer.css");
  assert.doesNotMatch(all, /photo render/i);
  assert.doesNotMatch(all, /type="email"|<form[^>]*email|newsletter|subscribe/i);
  assert.doesNotMatch(all, /bbqguys|affiliate|amzn\.|\?tag=/i);
  assert.doesNotMatch(page, /Find a builder/);
  assert.match(page, /path: "\/"/);
  assert.match(page, /"@type": "Organization"/);
  assert.match(page, /"@type": "WebSite"/);
  assert.match(page, /<NearYou/);
});

test("contractors demoted: no header 'Find a builder' button, nav starts with Design your kitchen and ends with Contractors, footer Contractors last", () => {
  const header = read("src/components/Header.tsx");
  assert.doesNotMatch(header, /Find a builder/);
  const site = read("src/lib/site.ts");
  const pillars = site.slice(site.indexOf("export const PILLARS"), site.indexOf("] as const;", site.indexOf("export const PILLARS")));
  const hrefs = [...pillars.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(hrefs, ["/", "/designs", "/cost-calculator", "/recipes", "/guides", "/contractors"]);
  assert.match(pillars, /label: "Design your kitchen"/);
  const footer = read("src/components/Footer.tsx");
  const cols = footer.slice(footer.indexOf("const cols: Col[] = ["), footer.indexOf("].filter", footer.indexOf("const cols: Col[] = [")));
  const titles = [...cols.matchAll(/title: "([^"]+)"/g)].map((m) => m[1]);
  assert.equal(titles[titles.length - 1], "Contractors");
  assert.match(read("src/app/page.tsx"), /Browse local builders/);
});

test("AI disclosure constants are intact and the live-estimate bar keeps the positive AI-assisted estimate note", () => {
  const site = read("src/lib/site.ts");
  assert.match(site, /export const AI_NOTE_SHORT =/);
  assert.match(site, /export const AI_NOTE_LONG =/);
  assert.match(read("src/lib/city-writeup.ts"), /export const WRITEUP_DISCLOSURE =/);
  assert.match(read("src/components/Footer.tsx"), /AI_NOTE_SHORT/);
  const { preview } = designerDefaults(T);
  assert.match(preview.cbNote, /<b>AI-assisted estimate:<\/b>/);
  assert.match(preview.cbNote, /\/cost-calculator#sources/);
});

test("default design: L-shaped 18 ft, server-rendered 2.5D SVG, all blocks placed with no 'Not enough counter' tip", () => {
  const { preview } = designerDefaults(T);
  assert.equal(preview.summary, "L-shaped · 18 ft · 3 seats");
  assert.match(preview.stage, /^<svg /);
  assert.equal(preview.tipHidden, true);
  assert.match(preview.runs, /data-blk="built-in-gas-grill"/);
  assert.match(preview.cbVal, /^\$[\d,]+–\$[\d,]+$/);
  assert.match(preview.cbSub, /prices checked/);
  const examples = preview.examples;
  for (const n of ["Weeknight straight run", "L-shaped pizza corner", "U-shaped entertainer", "Island bar with kamado"]) assert.ok(examples.includes(n), n);
});

test("designer prices come only from the sourced price table; unpriced parts are 'Get a quote'", () => {
  const e = engineFor().engine;
  const d = e.defaults();
  const est = e.estimate(d);
  // Same total as the calculator for the equivalent plan.
  const items = ["built-in-gas-grill", "wood-fired-pizza-oven", "side-burner", "outdoor-refrigerator", "sink-and-faucet", "storage-drawers-and-doors", "dining-set-and-bar-stools", "electrical-gfci", "gas-line", "plumbing-and-drain"];
  const calc = estimate(T, { layout: "l-shape", ft: 18, cover: "pergola", top: "porcelain", base: "stone-veneer", dist: "close", fuel: "natural-gas", items, city: "" }, utilityIds);
  assert.deepEqual(est.total, calc.total);
  // Adding an unpriced item never changes the total.
  const withUnpriced = e.estimate({ ...d, store: [...d.store, "paper-towel-drawer", "prep-station"], cook: [...d.cook, "power-burner"] });
  assert.deepEqual(withUnpriced.total, est.total);
  const apps = withUnpriced.lines.find((l) => l.key === "Appliances & extras");
  for (const n of ["Power burner", "Paper-towel / utensil drawer", "Prep station"]) assert.ok(apps.quote.includes(n), n);
  // Every priced designer item id has a sourced range in prices.json or is explicitly unpriced.
  for (const id of ["warming-drawer", "kegerator", "wine-fridge", "drop-in-cooler", "cocktail-station", "outdoor-tv", "outdoor-audio", "ceiling-fans", "misting-system", "overhead-infrared-heater", "patio-heater", "lighting", "vent-hood"]) assert.ok(prices.items[id], id);
  for (const id of ["power-burner", "paper-towel-drawer", "prep-station"]) assert.ok(!prices.items[id] && prices.unpriced[id], id);
  const panelish = engineFor({ store: ["paper-towel-drawer"] });
  assert.ok(panelish);
});

test("'Open my full design' carries every selected id (including new ids) and the design params incl. arr", () => {
  const e = engineFor().engine;
  const d = e.defaults();
  const s = { ...d, cook: [...d.cook, "power-burner"], store: [...d.store, "drop-in-cooler", "cocktail-station", "paper-towel-drawer"], comfort: ["outdoor-tv", "outdoor-audio", "ceiling-fans", "misting-system", "overhead-infrared-heater"], arr: [["side-burner", "built-in-gas-grill", "wood-fired-pizza-oven"], ["outdoor-refrigerator", "sink-and-faucet", "storage-drawers-and-doors", "power-burner", "drop-in-cooler", "cocktail-station", "paper-towel-drawer"]] };
  const href = e.calcHref(s);
  const q = new URLSearchParams(href.split("?")[1]);
  const items = q.get("items").split(",");
  for (const id of ["power-burner", "paper-towel-drawer", "drop-in-cooler", "cocktail-station", "outdoor-tv", "outdoor-audio", "ceiling-fans", "misting-system", "overhead-infrared-heater"]) {
    assert.ok(items.includes(id), id);
    assert.ok(ids.includes(id), "calculator catalog knows " + id);
  }
  for (const id of items) assert.ok(ids.includes(id), "unknown item " + id);
  const design = new URLSearchParams(q.get("design"));
  assert.equal(design.get("arr"), s.arr.map((r) => r.join(",")).join("|"));
  assert.equal(design.get("comfort"), s.comfort.join(","));
  assert.equal(q.get("layout"), "l-shape");
  assert.equal(q.get("ft"), "18");
});

test("'Back to my design' returns to / with the design and arr restored", () => {
  const design = "layout=l-shape&ft=18&bar=1&seats=3&frame=concrete-block&clad=stone-veneer&top=porcelain&patio=pavers&cook=built-in-gas-grill,wood-fired-pizza-oven,side-burner,power-burner&grill=36&store=outdoor-refrigerator,sink-and-faucet,drop-in-cooler&cover=pergola&comfort=outdoor-tv&gfci=1&arr=side-burner,power-burner|built-in-gas-grill,wood-fired-pizza-oven,outdoor-refrigerator,sink-and-faucet,drop-in-cooler";
  const s = { layout: "l-shape", ft: 18, cover: "pergola", top: "porcelain", base: "stone-veneer", items: ["built-in-gas-grill", "wood-fired-pizza-oven", "side-burner", "power-burner", "outdoor-refrigerator", "sink-and-faucet", "drop-in-cooler", "outdoor-tv", "dining-set-and-bar-stools", "electrical-gfci"] };
  const href = designHref(s, design);
  assert.ok(href.startsWith("/?"), href);
  assert.ok(href.endsWith("#designer"), href);
  const q = new URLSearchParams(href.slice(2, -"#designer".length));
  assert.equal(q.get("arr"), "side-burner,power-burner|built-in-gas-grill,wood-fired-pizza-oven,outdoor-refrigerator,sink-and-faucet,drop-in-cooler");
  assert.equal(q.get("frame"), "concrete-block");
  assert.equal(q.get("patio"), "pavers");
  assert.equal(q.get("comfort"), "outdoor-tv");
  assert.equal(q.get("bar"), "1");
  // If the visitor removed a block in the calculator, the stale arr is dropped.
  const changed = designHref({ ...s, items: s.items.filter((i) => i !== "drop-in-cooler") }, design);
  assert.equal(new URLSearchParams(changed.slice(2)).get("arr"), null);
  const calc = read("src/components/Calculator.tsx");
  assert.match(calc, /Back to my design →/);
  assert.doesNotMatch(calc, /href="\/contractors">Find builders/);
});

test("'Build Mine' is the untouched-default CTA and switches to 'Open my full design' once customized", () => {
  const designer = read("src/components/Designer.tsx");
  assert.match(designer, /Build Mine/);
  assert.match(designer, /data-cta="build"/);
  const eng = read("src/lib/designer/engine.js");
  assert.match(eng, /custom \? 'Open my full design' : 'Build Mine'/);
});

test("mobile dock primary action starts as 'Build Mine' and the engine switches it once customized", () => {
  const designer = read("src/components/Designer.tsx");
  assert.match(designer, /id="dockCost"[\s\S]*?Build Mine/);
  assert.doesNotMatch(designer, /Cost & share/);
  const eng = read("src/lib/designer/engine.js");
  assert.match(eng, /renderDockCta/);
});
