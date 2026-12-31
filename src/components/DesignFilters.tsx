"use client";

import { useEffect, useState } from "react";

type Group = { key: string; label: string; options: { id: string; label: string; aria?: string }[] };

export const FILTER_GROUPS: Group[] = [
  { key: "layout", label: "Layout", options: [{ id: "straight", label: "Straight" }, { id: "l-shape", label: "L-shaped" }, { id: "u-shape", label: "U-shaped" }, { id: "island", label: "Island" }, { id: "galley", label: "Galley" }] },
  { key: "budget", label: "Budget tier", options: [{ id: "under-10k", label: "Under $10k" }, { id: "10-20k", label: "$10k–$20k" }, { id: "20-35k", label: "$20k–$35k" }, { id: "35k-plus", label: "$35k+" }] },
  { key: "shelter", label: "Shelter", options: [{ id: "open", label: "Open sky" }, { id: "pergola", label: "Pergola" }, { id: "covered", label: "Covered" }] },
  { key: "feature", label: "Signature feature", options: [{ id: "pizza-oven", label: "Pizza oven" }, { id: "outdoor-tv", label: "Outdoor TV" }, { id: "bar-seating", label: "Bar seating" }, { id: "smoker-kamado", label: "Smoker/Kamado", aria: "Smoker or Kamado" }, { id: "ice-bin-cocktail", label: "Ice bin", aria: "Built-in ice bin" }, { id: "flat-top", label: "Flat-top griddle" }] },
];

type Sel = Record<string, string[]>;

function readUrl(): Sel {
  const q = new URLSearchParams(window.location.search);
  const sel: Sel = {};
  for (const g of FILTER_GROUPS) {
    const ids = g.options.map((o) => o.id);
    sel[g.key] = (q.get(g.key) || "").split(",").filter((v) => ids.includes(v));
  }
  return sel;
}

/**
 * Client-side filters for the /designs hub. The full list is server-rendered; this hides cards that do not match.
 * OR within a group, AND across groups. Filter state lives in the query string (those URLs are noindex, follow).
 */
export function DesignFilters({ total }: { total: number }) {
  const [sel, setSel] = useState<Sel>({});
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(total);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of the filter query after hydration
    setSel(readUrl());
  }, []);

  useEffect(() => {
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-design-card]"));
    let n = 0;
    for (const card of cards) {
      const ok = FILTER_GROUPS.every((g) => {
        const want = sel[g.key] || [];
        if (!want.length) return true;
        const have = (card.dataset[g.key] || "").split(" ").filter(Boolean);
        return want.some((w) => have.includes(w));
      });
      card.hidden = !ok;
      if (ok) n++;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mirrors the DOM filtering result into the results line
    setShown(n);
    const empty = document.getElementById("dzEmpty");
    if (empty) empty.hidden = n !== 0;
    const q = new URLSearchParams();
    for (const g of FILTER_GROUPS) if ((sel[g.key] || []).length) q.set(g.key, sel[g.key].join(","));
    const qs = q.toString().replace(/%2C/g, ",");
    try {
      window.history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
    } catch {}
    // Filtered hub views are noindex, follow.
    let meta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (qs) {
      if (!meta) {
        meta = document.createElement("meta");
        meta.name = "robots";
        document.head.appendChild(meta);
      }
      meta.content = "noindex, follow";
    } else if (meta && meta.content === "noindex, follow") {
      meta.remove();
    }
  }, [sel]);

  const active = FILTER_GROUPS.reduce((a, g) => a + (sel[g.key] || []).length, 0);
  const toggle = (key: string, id: string) =>
    setSel((s) => {
      const cur = s[key] || [];
      return { ...s, [key]: cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id] };
    });

  return (
    <div className="dz-filters">
      <button type="button" className="btn btn-ghost dz-filter-toggle" aria-expanded={open} aria-controls="dzFilterPanel" onClick={() => setOpen((o) => !o)}>
        Filters{active ? ` (${active})` : ""}
      </button>
      <div id="dzFilterPanel" className={"dz-groups" + (open ? " open" : "")}>
        {FILTER_GROUPS.map((g) => (
          <div key={g.key} className="dz-group" role="group" aria-label={g.label}>
            <span className="dz-glabel">{g.label}</span>
            {g.options.map((o) => {
              const on = (sel[g.key] || []).includes(o.id);
              return (
                <button key={o.id} type="button" className={"dz-chip" + (on ? " on" : "")} aria-pressed={on} aria-label={o.aria} onClick={() => toggle(g.key, o.id)}>
                  {o.label}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <p className="dz-results">
        <span>{shown} {shown === 1 ? "design" : "designs"}</span>
        {active > 0 && (
          <button type="button" className="link dz-clear" onClick={() => setSel({})}>
            Clear all
          </button>
        )}
      </p>
    </div>
  );
}
