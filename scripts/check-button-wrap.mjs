#!/usr/bin/env node
/**
 * Headless wrap check for button-like controls at 360, 390 and 1280px.
 * Usage: node scripts/check-button-wrap.mjs [baseUrl]
 */
import { createRequire } from "node:module";
import { setTimeout as sleep } from "node:timers/promises";

const require = createRequire(import.meta.url);
const BASE = process.argv[2] || "http://127.0.0.1:3000";
const WIDTHS = [360, 390, 1280];

const SCENARIOS = [
  { name: "home", path: "/" },
  { name: "home-finishes", path: "/", setup: "document.querySelectorAll('#tabs .tab')[1]?.click()" },
  {
    name: "home-cooking",
    path: "/",
    setup: "document.querySelectorAll('#tabs .tab')[2]?.click(); document.querySelectorAll('#panel details').forEach(d=>d.open=true)",
  },
  {
    name: "home-prep",
    path: "/",
    setup: "document.querySelectorAll('#tabs .tab')[3]?.click(); document.querySelectorAll('#panel details').forEach(d=>d.open=true)",
  },
  {
    name: "home-comfort",
    path: "/",
    setup: "document.querySelectorAll('#tabs .tab')[4]?.click(); document.querySelectorAll('#panel details').forEach(d=>d.open=true)",
  },
  {
    name: "home-custom",
    path: "/",
    setup: "document.querySelector('#panel .opt')?.click()",
  },
  { name: "designs", path: "/designs", setup: "document.querySelector('.dz-filter-toggle')?.click()" },
  { name: "designs-empty", path: "/designs?layout=galley&budget=under-10k&cover=covered&feature=pizza" },
  { name: "design", path: "/designs/brick-outdoor-kitchen" },
  { name: "calculator", path: "/cost-calculator" },
  { name: "guides", path: "/guides" },
  { name: "guide", path: "/guides/built-in-grill-cutout-dimensions" },
  { name: "contractors", path: "/contractors", setup: "document.getElementById('all-cities') && (document.getElementById('all-cities').open=true)" },
  { name: "city", path: "/contractors/chicago-il" },
  { name: "recipe", path: "/recipes/wood-fired-margherita" },
  { name: "404", path: "/nope-xyz" },
];

const COLLECT = `(() => {
  const CAND = 'button, input[type=submit], input[type=button], input[type=reset], summary, a.btn, a.ny-textbtn, a.dz-chip, .mnav a, .blk, [role=button], [role=tab]';
  function visible(el){
    const cs=getComputedStyle(el);
    if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)===0) return false;
    const r=el.getBoundingClientRect();
    if(r.width<2||r.height<2) return false;
    if(el.closest('[hidden]')) return false;
    const d=el.closest('details:not([open])');
    if(d && !el.closest('summary')) return false;
    return true;
  }
  function iconOnly(el){
    const t=(el.innerText||el.value||'').replace(/\\s+/g,' ').trim();
    return !/[\\p{L}\\p{N}]/u.test(t);
  }
  function labelWraps(el){
    // Flag a wrap when a single visible text node occupies more than one line box.
    const walker=document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while((n=walker.nextNode())){
      if(!n.textContent.trim()) continue;
      const p=n.parentElement; if(!p) continue;
      if(p.closest('.sr-only,.visually-hidden,[aria-hidden=true]')) continue;
      const pcs=getComputedStyle(p);
      if(pcs.display==='none'||pcs.visibility==='hidden') continue;
      // Skip stacked supporting notes and prices; check the primary button label.
      if(p.closest('small,.cost')) continue;
      const rg=document.createRange(); rg.selectNodeContents(n);
      const rects=[...rg.getClientRects()].filter(r=>r.width>=1&&r.height>=1);
      if(rects.length<=1) continue;
      const tops=[...new Set(rects.map(r=>Math.round(r.top)))];
      if(tops.length>1) return {text:n.textContent.trim(), tops};
    }
    return null;
  }
  const items=[];
  for (const el of document.querySelectorAll(CAND)){
    if(!visible(el)) continue;
    if(iconOnly(el)) continue;
    // Example cards and jump tiles keep stacked titles; check their action/primary label only.
    if(el.classList.contains('ex') || el.closest('.pillars3')) {
      const primary = el.querySelector('.go, b');
      if(primary){
        const wrap=labelWraps(primary);
        if(wrap) items.push({label:(primary.innerText||'').trim(), cls:String(el.className), wrap:wrap.text, path:location.pathname});
      }
      continue;
    }
    const wrap=labelWraps(el);
    const label=(el.innerText||el.value||'').replace(/\\s+/g,' ').trim();
    if(wrap) items.push({label, cls:String(el.className).slice(0,80), wrap:wrap.text, path:location.pathname+location.search});
  }
  return {vw:innerWidth, checked: document.querySelectorAll(CAND).length, wraps: items};
})()`;

async function loadChrome() {
  try {
    return require("puppeteer-core");
  } catch {
    console.error("puppeteer-core is required");
    process.exit(2);
  }
}

async function main() {
  const puppeteer = await loadChrome();
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_PATH || "/usr/local/bin/google-chrome",
    headless: "new",
    args: ["--no-sandbox", "--disable-gpu"],
  });
  const summary = {};
  let totalWraps = 0;
  let totalChecked = 0;
  for (const w of WIDTHS) {
    summary[w] = { scenarios: 0, checked: 0, wraps: 0, failures: [] };
  }
  for (const sc of SCENARIOS) {
    for (const w of WIDTHS) {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: w >= 1000 ? 800 : 900 });
      const url = BASE.replace(/\/$/, "") + sc.path;
      try {
        await page.goto(url, { waitUntil: "networkidle0", timeout: 60000 });
      } catch (e) {
        summary[w].failures.push({ scenario: sc.name, error: String(e).slice(0, 180) });
        await page.close();
        continue;
      }
      await sleep(700);
      if (sc.setup) {
        try {
          await page.evaluate(sc.setup);
        } catch (e) {
          summary[w].failures.push({ scenario: sc.name, error: "setup " + String(e).slice(0, 180) });
        }
        await sleep(400);
      }
      const res = await page.evaluate(COLLECT);
      summary[w].scenarios += 1;
      summary[w].checked += res.wraps.length ? res.checked : res.checked;
      totalChecked += res.checked;
      if (res.wraps.length) {
        summary[w].wraps += res.wraps.length;
        totalWraps += res.wraps.length;
        summary[w].failures.push({ scenario: sc.name, wraps: res.wraps });
      }
      await page.close();
    }
  }
  await browser.close();
  const out = { base: BASE, widths: WIDTHS, totalChecked, totalWraps, summary };
  console.log(JSON.stringify(out, null, 2));
  if (totalWraps || WIDTHS.some((w) => summary[w].failures.some((f) => f.error))) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(2);
});
