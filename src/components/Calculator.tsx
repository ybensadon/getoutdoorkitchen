"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Icon } from "@/components/Icon";
import type { CalcCatalog, CalcOption, CalcRow, CitedCost } from "@/lib/calculator";

type State = { layout: string; ft: number; cover: string; top: string; base: string; dist: string; fuel: string; items: string[] };
const STORE_KEY = "gok-calculator-plan";

function sanitize(c: CalcCatalog, s: Partial<State>): State {
  const d = c.defaults;
  const pick = (list: CalcOption[], v: unknown, def: string) => (typeof v === "string" && list.some((o) => o.id === v) ? v : def);
  const known = new Set(c.rows.flatMap((r) => r.items.map((i) => i.id)));
  const ft = Number(s.ft);
  return {
    layout: pick(c.layouts, s.layout, d.layout),
    ft: Number.isFinite(ft) ? Math.min(30, Math.max(6, Math.round(ft))) : d.ft,
    cover: pick(c.covers, s.cover, d.cover),
    top: pick(c.countertops, s.top, d.top),
    base: pick(c.bases, s.base, d.base),
    dist: pick(c.distances, s.dist, d.dist),
    fuel: pick(c.fuels, s.fuel, d.fuel),
    items: Array.isArray(s.items) ? [...new Set(s.items.filter((i) => known.has(i)))] : d.items,
  };
}

function fromQuery(q: URLSearchParams): Partial<State> | null {
  if (![...q.keys()].length) return null;
  const out: Partial<State> = {};
  for (const k of ["layout", "cover", "top", "base", "dist", "fuel"] as const) if (q.get(k)) out[k] = q.get(k)!;
  if (q.get("ft")) out.ft = Number(q.get("ft"));
  if (q.has("items")) out.items = q.get("items")!.split(",").filter(Boolean);
  return out;
}

function toQuery(s: State): string {
  const q = new URLSearchParams({ layout: s.layout, ft: String(s.ft), cover: s.cover, top: s.top, base: s.base, dist: s.dist, fuel: s.fuel, items: s.items.join(",") });
  return q.toString().replace(/%2C/g, ",");
}

const usd = (n: number) => "$" + n.toLocaleString("en-US");

function Check({ on }: { on: boolean }) {
  return (
    <span className="ck" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={on ? 3 : 2.5} strokeLinecap="round">
        <path d={on ? "M5 12.5l4.2 4.2L19 7" : "M12 6v12M6 12h12"} />
      </svg>
    </span>
  );
}

function Opt({ o, on, onClick, className = "" }: { o: CalcOption; on: boolean; onClick: () => void; className?: string }) {
  return (
    <button type="button" className={("opt " + className + (on ? " on" : "")).trim()} aria-pressed={on} onClick={onClick}>
      {o.swatch ? <i style={{ background: o.swatch }} /> : null}
      {o.swatch ? <span><b>{o.name}</b><small>{o.note}</small></span> : <><b>{o.name}</b><small>{o.note}</small></>}
    </button>
  );
}

function Row({ row, idx, selected, toggle, costs }: { row: CalcRow; idx: number; selected: Set<string>; toggle: (id: string) => void; costs: Record<string, CitedCost> }) {
  const sc = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const update = () => {
    const el = sc.current;
    if (!el) return;
    setEdge({ start: el.scrollLeft < 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  };
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  const n = row.items.filter((i) => selected.has(i.id)).length;
  const scroll = (d: number) => sc.current?.scrollBy({ left: d * (sc.current.clientWidth + 12) * 0.9 });
  return (
    <div className="crow" data-row={idx}>
      <div className="crh">
        <span className="crt"><Icon name={row.icon} />{row.name}</span>
        <span className="crc"><b>{n}</b> of {row.items.length} selected</span>
        <span className="arrows">
          <button type="button" className="ar" aria-label={"Previous " + row.name} disabled={edge.start} onClick={() => scroll(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5l-7 7 7 7" /></svg>
          </button>
          <button type="button" className="ar" aria-label={"Next " + row.name} disabled={edge.end} onClick={() => scroll(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d="M9 5l7 7-7 7" /></svg>
          </button>
        </span>
      </div>
      <div className="rail">
        <div className="scroller" ref={sc} onScroll={update} tabIndex={0} role="group" aria-label={row.name + " options"}>
          {row.items.map((it) => {
            const on = selected.has(it.id);
            const c = costs[it.id];
            return (
              <button key={it.id} type="button" className={"opt app" + (on ? " on" : "")} aria-pressed={on} onClick={() => toggle(it.id)}>
                <Check on={on} />
                <span><Icon name={it.icon} /></span>
                <b>{it.name}</b>
                <small>{it.subtitle}</small>
                {c ? <span className="cost">{usd(c.low)}–{usd(c.high)}{c.unit ? " " + c.unit : ""}</span> : null}
              </button>
            );
          })}
        </div>
        <span className="fade" aria-hidden="true" style={{ opacity: edge.end ? 0 : 1 }} />
      </div>
      <p className="swipe">Swipe for more →</p>
    </div>
  );
}

export function Calculator({ catalog, costs }: { catalog: CalcCatalog; costs: Record<string, CitedCost> }) {
  const [s, setS] = useState<State>(() => sanitize(catalog, {}));
  const [saved, setSaved] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  // Restore from the URL (shared link or a recipe's "Open calculator"), else from this device.
  useEffect(() => {
    const q = fromQuery(new URLSearchParams(window.location.search));
    let initial: Partial<State> | null = q;
    if (!initial) {
      try {
        const raw = window.localStorage.getItem(STORE_KEY);
        if (raw) initial = JSON.parse(raw);
      } catch {
        initial = null;
      }
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore after hydration
    if (initial) setS(sanitize(catalog, { ...catalog.defaults, ...initial }));
    setReady(true);
  }, [catalog]);

  // Keep the URL shareable. Nothing leaves the browser.
  useEffect(() => {
    if (ready) window.history.replaceState(null, "", "?" + toQuery(s));
  }, [s, ready]);

  const set = <K extends keyof State>(k: K, v: State[K]) => setS((p) => ({ ...p, [k]: v }));
  const selected = useMemo(() => new Set(s.items), [s.items]);
  const toggle = (id: string) => setS((p) => ({ ...p, items: p.items.includes(id) ? p.items.filter((x) => x !== id) : [...p.items, id] }));
  const total = catalog.rows.reduce((a, r) => a + r.items.length, 0);
  const name = (list: CalcOption[], id: string) => list.find((o) => o.id === id)?.name ?? id;

  const utilRow = catalog.rows[catalog.rows.length - 1];
  const utilIds = new Set(utilRow.items.map((i) => i.id));
  const nApps = s.items.filter((i) => !utilIds.has(i)).length;
  const nUtil = s.items.filter((i) => utilIds.has(i)).length;
  const cited = s.items.filter((i) => costs[i]).map((i) => ({ id: i, item: catalog.rows.flatMap((r) => r.items).find((x) => x.id === i)!, c: costs[i] }));

  const lines = [
    { color: "#3E5A44", t: "Structure", d: name(catalog.bases, s.base) + ", " + name(catalog.layouts, s.layout).toLowerCase() },
    { color: "#A7B89A", t: "Countertops", d: name(catalog.countertops, s.top) + ", " + s.ft + " ft" },
    { color: "#A9482B", t: "Appliances", d: nApps + " appliance" + (nApps === 1 ? "" : "s") + " & extras" },
    { color: "#E9B44C", t: "Utilities", d: nUtil + " utility item" + (nUtil === 1 ? "" : "s") + " · " + name(catalog.fuels, s.fuel).toLowerCase() + ", " + name(catalog.distances, s.dist).toLowerCase() },
    { color: "#7C6A58", t: "Labor & install", d: "Masonry, trades, set-up" },
    { color: "#B9AE9C", t: "Permits & design", d: "Plans, inspections" },
  ];

  const save = () => {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(s));
      setSaved("Saved on this device.");
    } catch {
      setSaved("Couldn't save on this device.");
    }
  };

  return (
    <section className="main">
      <div className="wrap g g12">
        <div className="steps">
          <div className="step">
            <div className="sh"><span className="num">1</span><h2>Layout</h2><small>Shape of the counter run</small></div>
            <div className="opts o5">
              {catalog.layouts.map((o) => (
                <button key={o.id} type="button" className={"opt lay" + (s.layout === o.id ? " on" : "")} aria-pressed={s.layout === o.id} onClick={() => set("layout", o.id)}>
                  <svg viewBox="0 0 80 56" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    {o.rect ? <rect x="18" y="20" width="44" height="16" rx="3" /> : <path d={o.path} />}
                  </svg>
                  <b>{o.name}</b><small>{o.note}</small>
                </button>
              ))}
            </div>
          </div>

          <div className="step">
            <div className="sh"><span className="num">2</span><h2>Size &amp; cover</h2><small>Total counter length</small></div>
            <div className="slider">
              <div className="val"><b>{s.ft}<small>linear ft</small></b><span className="small muted">≈ 30 in deep</span></div>
              <input type="range" min={6} max={30} step={1} value={s.ft} aria-label="Counter length in feet" onChange={(e) => set("ft", Number(e.target.value))} />
              <div className="ticks"><span>6 ft</span><span>12</span><span>18</span><span>24</span><span>30 ft</span></div>
            </div>
            <p className="subh">Overhead cover</p>
            <div className="opts o3 keep3">{catalog.covers.map((o) => <Opt key={o.id} o={o} on={s.cover === o.id} onClick={() => set("cover", o.id)} />)}</div>
          </div>

          <div className="step">
            <div className="sh"><span className="num">3</span><h2>Materials</h2><small>Countertop and base</small></div>
            <p className="subh" style={{ marginTop: 0 }}>Countertop</p>
            <div className="opts o3">{catalog.countertops.map((o) => <Opt key={o.id} o={o} className="sw" on={s.top === o.id} onClick={() => set("top", o.id)} />)}</div>
            <p className="subh">Base &amp; finish</p>
            <div className="opts o3">{catalog.bases.map((o) => <Opt key={o.id} o={o} className="sw" on={s.base === o.id} onClick={() => set("base", o.id)} />)}</div>
          </div>

          <div className="step">
            <div className="sh"><span className="num">4</span><h2>Appliances &amp; extras</h2><small>{s.items.length} selected · {total} options</small></div>
            <p className="small muted" style={{ margin: "-8px 0 8px" }}>Slide each row to see more. Tap to add or remove.</p>
            {catalog.rows.map((row, i) => <Row key={row.name} row={row} idx={i} selected={selected} toggle={toggle} costs={costs} />)}
          </div>

          <div className="step">
            <div className="sh"><span className="num">5</span><h2>Site &amp; location</h2><small>Utilities and access</small></div>
            <p className="subh" style={{ marginTop: 0 }}>Distance from the house</p>
            <div className="opts o3 keep3">{catalog.distances.map((o) => <Opt key={o.id} o={o} on={s.dist === o.id} onClick={() => set("dist", o.id)} />)}</div>
            <p className="subh">Fuel</p>
            <div className="opts o3 keep3">{catalog.fuels.map((o) => <Opt key={o.id} o={o} on={s.fuel === o.id} onClick={() => set("fuel", o.id)} />)}</div>
          </div>
        </div>

        <aside className="result" id="result">
          <div className="res">
            <div className="rt"><b>Your plan</b><span className="tag ex">Prices not sourced yet</span></div>
            <div className="likely"><small>Likely total</small><div className="ph-val">Not priced yet</div><span className="ph-lab">Placeholder · no cited prices</span></div>
            <div className="lh"><div><small>Low</small><b>—</b></div><div><small>High</small><b>—</b></div></div>
            <div className="bdh"><span>Breakdown</span><span>Range · Likely</span></div>
            {lines.map((l) => (
              <div key={l.t} className="br"><i style={{ background: l.color }} /><div><b>{l.t}</b><small>{l.d}</small></div><span className="np">Placeholder</span></div>
            ))}
            {cited.length > 0 && (
              <div className="cited">
                <p>Cited prices for items you picked:</p>
                <ul>
                  {cited.map(({ id, item, c }) => (
                    <li key={id}>{item.name}: {usd(c.low)}–{usd(c.high)}{c.unit ? " " + c.unit : ""} (<a href={c.sourceUrl} rel="noopener">{c.source}</a>, {c.updatedAt})</li>
                  ))}
                </ul>
              </div>
            )}
            <div className="acts">
              <Link className="btn btn-clay" href="/contractors">Find builders</Link>
              <button type="button" className="btn btn-line-light" onClick={save}>Save plan</button>
            </div>
            <p className="fine" aria-live="polite">
              {saved ? saved + " " : ""}Saved on this device only, no account or email. The link in your address bar also keeps your choices.
              Dollar ranges appear only for lines with a dated, cited price source; none are in place yet.
            </p>
          </div>
          <div className="note exnote"><Icon name="info" /><span>This is a planning checklist for now. We don&apos;t show prices until each line has a cited, dated source.</span></div>
        </aside>
      </div>
      <div className="mbar">
        <div><small>Your plan</small><b>{s.items.length} items</b></div>
        <a className="btn btn-clay btn-sm" href="#result">See summary</a>
      </div>
    </section>
  );
}
