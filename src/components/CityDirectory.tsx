"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useState } from "react";
import "./near-you.css";

export type CityGroup = { state: string; stateName: string; cities: { name: string; path: string }[] };

/** First cities of the directory, grouped, so the fallback can show the start of the list without opening it. */
function previewGroups(groups: CityGroup[], maxCities: number): CityGroup[] {
  const out: CityGroup[] = [];
  let n = 0;
  for (const g of groups) {
    if (n >= maxCities) break;
    const cities = g.cities.slice(0, maxCities - n);
    if (cities.length) out.push({ ...g, cities });
    n += cities.length;
  }
  return out;
}

function StateList({ groups, anchors }: { groups: CityGroup[]; anchors?: boolean }) {
  return (
    <div className="cdir-grid">
      {groups.map((g) => (
        <div key={g.state} className="cdir-state">
          <h3 id={anchors ? "state-" + g.state.toLowerCase() : undefined}>{g.stateName}</h3>
          <ul>
            {g.cities.map((c) => (
              <li key={c.path}>
                <Link href={c.path}>{c.name}</Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * "Outdoor kitchen builders by city": every live city as a real link in the HTML (crawlers included), grouped by
 * state, inside a native <details> that is collapsed by default. A short preview and the filter sit outside the
 * details so the fallback state can show them before anyone opens the full list. The filter works in the browser
 * only; nothing is sent anywhere. /contractors#cities opens it.
 */
export function CityDirectory({ groups, count }: { groups: CityGroup[]; count: number }) {
  const [q, setQ] = useState("");
  const inputId = useId();
  useEffect(() => {
    const open = () => {
      const hash = window.location.hash;
      if (hash === "#cities" || hash.startsWith("#state-")) {
        const d = document.getElementById("all-cities") as HTMLDetailsElement | null;
        if (d) d.open = true;
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  const term = q.trim().toLowerCase();
  const shown = useMemo(
    () =>
      term
        ? groups
            .map((g) => (g.stateName.toLowerCase().includes(term) || g.state.toLowerCase() === term ? g : { ...g, cities: g.cities.filter((c) => c.name.toLowerCase().includes(term)) }))
            .filter((g) => g.cities.length > 0)
        : groups,
    [groups, term],
  );
  const preview = previewGroups(shown, 4);
  return (
    <div id="cities" className="cdir">
      <label className="cdir-filter" htmlFor={inputId}>
        <span>Filter cities</span>
        <input id={inputId} type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="City or state" autoComplete="off" />
      </label>
      {shown.length === 0 && <p className="muted small" role="status">No city we cover matches “{q.trim()}”.</p>}
      {preview.length > 0 && (
        <div className="cdir-preview">
          <StateList groups={preview} />
        </div>
      )}
      <details id="all-cities" className="cdir-details">
        <summary aria-label={"All " + count + " cities we cover"}>
          <span>All cities</span>
          <svg className="cdir-chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </summary>
        <div className="cdir-body">
          <StateList groups={shown} anchors />
        </div>
      </details>
    </div>
  );
}
