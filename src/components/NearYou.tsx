"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { NearbyCity, NearbyResponse } from "@/lib/geo";
import "./near-you.css";

type View = { kind: "loading" } | { kind: "ok"; data: NearbyResponse; fromDevice: boolean } | { kind: "none" } | { kind: "non_us" } | { kind: "denied" };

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
 * everyone (and cacheable). A fixed-height skeleton holds the space while it loads. "Use my location" asks the
 * browser for its location only when tapped. On /contractors, failures open the full city list below; on the home
 * page, "Choose a city" goes to /contractors#cities.
 */
export function NearYou({ listHref = "#cities" }: { listHref?: string }) {
  const [view, setView] = useState<View>({ kind: "loading" });
  const [locating, setLocating] = useState(false);

  const show = useCallback((data: NearbyResponse, fromDevice: boolean) => {
    if (data.status === "ok" && data.nearest) return setView({ kind: "ok", data, fromDevice });
    setView({ kind: data.status === "non_us" ? "non_us" : "none" });
    openCityList(false);
  }, []);

  useEffect(() => {
    let live = true;
    fetch("/api/nearby", { cache: "no-store" })
      .then((r) => r.json() as Promise<NearbyResponse>)
      .then((d) => live && show(d, false))
      .catch(() => {
        if (!live) return;
        setView({ kind: "none" });
        openCityList(false);
      });
    return () => {
      live = false;
    };
  }, [show]);

  function useMyLocation() {
    const denied = () => {
      setLocating(false);
      setView({ kind: "denied" });
      openCityList(false);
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
          setView({ kind: "none" });
          openCityList(false);
        } finally {
          setLocating(false);
        }
      },
      denied,
      { maximumAge: 600_000, timeout: 15_000 },
    );
  }

  function chooseCity(e: React.MouseEvent<HTMLAnchorElement>) {
    if (listHref.startsWith("#") && openCityList(true)) e.preventDefault();
  }

  const actions = (
    <>
      <button type="button" className="ny-textbtn" onClick={useMyLocation} disabled={locating}>
        {locating ? "Finding your location…" : "Use my location"}
      </button>
      <span aria-hidden="true"> · </span>
      <a className="ny-textbtn" href={listHref} onClick={chooseCity}>
        Choose a city
      </a>
    </>
  );

  if (view.kind === "loading") {
    return (
      <section className="ny ny-loading" aria-live="polite" aria-busy="true" aria-labelledby="ny-h">
        <h2 id="ny-h" className="h3">Outdoor kitchen builders near you</h2>
        <div className="ny-skel-line" />
        <div className="ny-grid" aria-hidden="true">
          <div className="ny-primary ny-skel" />
          <div className="ny-rows">
            <div className="ny-skel ny-skel-row" />
            <div className="ny-skel ny-skel-row" />
            <div className="ny-skel ny-skel-row" />
          </div>
        </div>
      </section>
    );
  }

  if (view.kind !== "ok") {
    const note =
      view.kind === "non_us" ? "We list builders in US cities only for now." : view.kind === "denied" ? "Location is off, so pick a city below." : null;
    return (
      <section className="ny ny-empty" aria-live="polite" aria-labelledby="ny-h">
        <h2 id="ny-h" className="h3">Find outdoor kitchen builders in your city</h2>
        <p className="ny-line">
          {note && <span className="ny-note">{note} </span>}
          {view.kind !== "denied" && (
            <>
              <button type="button" className="ny-textbtn" onClick={useMyLocation} disabled={locating}>
                {locating ? "Finding your location…" : "Use my location"}
              </button>
              {!listHref.startsWith("#") && <span aria-hidden="true"> · </span>}
            </>
          )}
          {!listHref.startsWith("#") && (
            <a className="ny-textbtn" href={listHref}>
              Choose a city
            </a>
          )}
        </p>
      </section>
    );
  }

  const { data, fromDevice } = view;
  const nearest = data.nearest as NearbyCity;
  const where = data.place ? cityName({ name: data.place.city, state: data.place.state }) : null;
  return (
    <section className="ny" aria-live="polite" aria-labelledby="ny-h">
      <h2 id="ny-h" className="h3">Outdoor kitchen builders near you</h2>
      <p className="ny-line">
        {where && !fromDevice ? <>Near {where}, based on your approximate location. </> : <>Based on your location. </>}
        Not right? {actions}
      </p>
      {data.uncovered && data.place && (
        <p className="ny-queued">
          We don&apos;t list builders in {where} yet.{data.onList ? ` ${data.place.city} is on our list to add.` : ""} The closest city we cover is{" "}
          {cityName(nearest)}
          {nearest.about ? ` (about ${nearest.about} mi)` : ""}.{data.far ? " Many builders travel. Check their service areas." : ""}
        </p>
      )}
      {!data.uncovered && data.far && <p className="ny-queued">Many builders travel. Check their service areas.</p>}
      <div className="ny-grid">
        <div className="ny-primary">
          <p className="eyebrow">Closest to you</p>
          <h3 className="ny-city">{cityName(nearest)}</h3>
          <p className="ny-count">
            {nearest.builders} {nearest.builders === 1 ? "builder" : "builders"} listed
            {nearest.about ? <> · about {nearest.about} mi</> : null}
          </p>
          <Link className="btn btn-clay ny-cta" href={nearest.path}>
            See builders in {nearest.name}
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
