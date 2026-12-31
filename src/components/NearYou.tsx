"use client";

import Link from "next/link";
import { useCallback, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import type { NearbyCity, NearbyResponse } from "@/lib/geo";
import { CityDirectory, type CityGroup } from "./CityDirectory";
import "./near-you.css";

/** Opens the full city list on /contractors and scrolls to it. Returns false when the page has no list. */
export function openCityList(scroll: boolean): boolean {
  const list = document.getElementById("all-cities") as HTMLDetailsElement | null;
  if (!list) return false;
  list.open = true;
  if (scroll) document.getElementById("cities")?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
  return true;
}

function Chevron() {
  return (
    <svg className="ny-chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const cityName = (c: { name: string; state: string }) => c.name + ", " + c.state;

/**
 * "Outdoor kitchen builders near you", filled in the browser from GET /api/nearby so the page HTML is the same for
 * everyone (and cacheable). The server renders the fallback (heading, and on /contractors the city filter and the
 * start of the list) inside a reserved box. That fallback stays put when the lookup fails, so nothing below moves.
 * Near-you content replaces it, in the same box, only when the lookup succeeds. "Use my location" asks the browser
 * for its location only when tapped.
 */
export function NearYou({ listHref = "#cities", groups, count }: { listHref?: string; groups?: CityGroup[]; count?: number }) {
  const [result, setResult] = useState<{ data: NearbyResponse; fromDevice: boolean } | null>(null);
  const [locating, setLocating] = useState(false);
  const [note, setNote] = useState<string | null>(null);

  const succeeded = !!(result && result.data.status === "ok" && result.data.nearest);

  useEffect(() => {
    let live = true;
    fetch("/api/nearby", { cache: "no-store" })
      .then((r) => {
        if (!r.ok) throw new Error(String(r.status));
        return r.json() as Promise<NearbyResponse>;
      })
      .then((d) => {
        if (!live) return;
        if (d.status === "ok" && d.nearest) setResult({ data: d, fromDevice: false });
        else if (d.status === "non_us") setNote("We list builders in US cities only for now.");
      })
      .catch(() => {
        /* Keep the server-rendered fallback. Opening the list here would move everything below. */
      });
    return () => {
      live = false;
    };
  }, []);

  const show = useCallback((data: NearbyResponse, fromDevice: boolean) => {
    if (data.status === "ok" && data.nearest) {
      setNote(null);
      setResult({ data, fromDevice });
      return;
    }
    setResult(null);
    setNote(data.status === "non_us" ? "We list builders in US cities only for now." : null);
  }, []);

  function useMyLocation() {
    const denied = () => {
      setLocating(false);
      setResult(null);
      setNote("Location is off, so pick a city below.");
    };
    if (!("geolocation" in navigator)) return denied();
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const lat = pos.coords.latitude.toFixed(2);
          const lon = pos.coords.longitude.toFixed(2);
          const r = await fetch("/api/nearby?lat=" + lat + "&lon=" + lon, { cache: "no-store" });
          show((await r.json()) as NearbyResponse, true);
        } catch {
          setResult(null);
        } finally {
          setLocating(false);
        }
      },
      denied,
      { maximumAge: 600_000, timeout: 15_000 },
    );
  }

  function chooseCity(e: MouseEvent<HTMLAnchorElement>) {
    if (listHref.startsWith("#") && openCityList(true)) e.preventDefault();
  }

  const actions = (
    <>
      <button type="button" className="ny-textbtn" onClick={useMyLocation} disabled={locating} aria-label="Use my location">
        {locating ? "Locating" : "Use location"}
      </button>
      <span aria-hidden="true"> · </span>
      <a className="ny-textbtn" href={listHref} onClick={chooseCity} aria-label="Choose a city">
        Choose city
      </a>
    </>
  );

  return (
    <div className={"ny-reserve" + (succeeded ? " is-ok" : "")}>
      {succeeded && result && (
        <Results data={result.data} fromDevice={result.fromDevice} actions={actions} />
      )}
      <div className="ny-fallback">
        <section className="ny ny-fallback-body" aria-live="polite" aria-labelledby="ny-fallback-h">
          <h2 id="ny-fallback-h" className="h3">Find outdoor kitchen builders in your city</h2>
          <p className="ny-line">
            {note && <span className="ny-note">{note} </span>}
            <button type="button" className="ny-textbtn" onClick={useMyLocation} disabled={locating} aria-label="Use my location">
              {locating ? "Locating" : "Use location"}
            </button>
            {!groups && (
              <>
                <span aria-hidden="true"> · </span>
                <a className="ny-textbtn" href={listHref} aria-label="Choose a city">
                  Choose city
                </a>
              </>
            )}
          </p>
          {groups && count != null && <CityDirectory groups={groups} count={count} />}
        </section>
      </div>
    </div>
  );
}

function Results({ data, fromDevice, actions }: { data: NearbyResponse; fromDevice: boolean; actions: ReactNode }) {
  const nearest = data.nearest as NearbyCity;
  const where = data.place ? cityName({ name: data.place.city, state: data.place.state }) : null;
  const queued = !!(data.uncovered && data.place);
  return (
    <section className="ny" aria-live="polite" aria-labelledby="ny-h">
      <h2 id="ny-h" className="h3">Outdoor kitchen builders near you</h2>
      {queued ? (
        <>
          <p className="ny-queued">
            We don&apos;t list builders in {where} yet.{data.onList ? ` ${data.place?.city} is on our list to add.` : ""} The closest city we cover is {cityName(nearest)}
            {nearest.about ? ` (about ${nearest.about} mi)` : ""}.{data.far ? " Many builders travel. Check their service areas." : ""}
          </p>
          <p className="ny-line">{actions}</p>
        </>
      ) : (
        <p className="ny-line">
          {where && !fromDevice ? <>Near {where}, based on your approximate location. </> : <>Based on your location. </>}
          Not right? {actions}
        </p>
      )}
      {!queued && data.far && <p className="ny-queued">Many builders travel. Check their service areas.</p>}
      <div className="ny-grid">
        <div className="ny-primary">
          <p className="eyebrow">Closest to you</p>
          <h3 className="ny-city">{cityName(nearest)}</h3>
          <p className="ny-count">
            {nearest.builders} {nearest.builders === 1 ? "builder" : "builders"} listed
            {nearest.about ? <> · about {nearest.about} mi</> : null}
          </p>
          <Link className="btn btn-clay ny-cta" href={nearest.path} aria-label={"See builders in " + nearest.name}>
            See builders
          </Link>
        </div>
        {data.others.length > 0 && (
          <ul className="ny-rows">
            {data.others.map((c) => (
              <li key={c.path}>
                <Link className="ny-row" href={c.path}>
                  <span className="ny-row-name">{cityName(c)}</span>
                  {c.about ? <span className="ny-mi">about {c.about} mi</span> : null}
                  <Chevron />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="ny-privacy muted small">We use your approximate location to show nearby cities and don&apos;t store it.</p>
    </section>
  );
}
