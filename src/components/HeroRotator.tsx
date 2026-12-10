"use client";

import Image from "next/image";
import { useCallback, useEffect, useState, useSyncExternalStore, type AnimationEvent, type FocusEvent, type ReactNode } from "react";
import type { HeroSlideData } from "@/lib/hero";

/**
 * Home hero: licensed photos crossfading every 6 seconds with a slow zoom (design handoff, home.html).
 *
 * - The first slide is server-rendered and preloaded. The others are added after the page has loaded
 *   and use native lazy loading, so they never compete with the first image.
 * - The 6 second timer is the CSS fill animation of the active progress dot: it advances when that
 *   animation ends, so pausing (hover, keyboard focus, the pause button, ?slide=N) keeps the dot
 *   and the rotation in step. With prefers-reduced-motion the animations are off and slide 1 stays.
 * - Each slide has its own faint Unsplash credit. Slides that are not showing are inert, so their
 *   credit links are not reachable by keyboard.
 * - ?slide=N (1-based) freezes the hero on slide N, for testing and screenshots.
 */
const noSubscribe = () => () => {};
/** The ?slide=N test override (1-based), read on the client only so server and first client render agree. */
function frozenSlide(count: number): number | null {
  const q = parseInt(new URLSearchParams(window.location.search).get("slide") ?? "", 10);
  return q >= 1 && q <= count ? q - 1 : null;
}

export function HeroRotator({ slides, children }: { slides: HeroSlideData[]; children: ReactNode }) {
  const count = slides.length;
  const frozen = useSyncExternalStore(noSubscribe, () => frozenSlide(count), () => null);
  const [picked, setPicked] = useState<number | null>(null);
  const cur = picked ?? frozen ?? 0;
  const [leaving, setLeaving] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<number[]>([0]);
  const [pauseChoice, setPauseChoice] = useState<boolean | null>(null);
  const userPaused = pauseChoice ?? frozen !== null;
  const [hover, setHover] = useState(false);
  const [focusIn, setFocusIn] = useState(false);

  const want = useCallback((...ns: number[]) => {
    setLoaded((l) => {
      const add = ns.filter((n) => n >= 0 && n < count && !l.includes(n));
      return add.length ? [...l, ...add] : l;
    });
  }, [count]);

  const show = useCallback((n: number) => {
    const next = ((n % count) + count) % count;
    if (next === cur) return;
    setLeaving(cur);
    setPicked(next);
    want(next, (next + 1) % count);
  }, [cur, count, want]);

  // Add the other photos once the first has loaded: the second right away, the rest a moment later.
  useEffect(() => {
    let t: number | undefined;
    const kick = () => {
      want(1);
      t = window.setTimeout(() => want(...Array.from({ length: count }, (_, i) => i)), 1500);
    };
    if (document.readyState === "complete") t = window.setTimeout(kick, 0);
    else window.addEventListener("load", kick, { once: true });
    return () => { window.removeEventListener("load", kick); window.clearTimeout(t); };
  }, [count, want]);

  // The slide that just faded out keeps zooming until it is invisible, then drops its animation.
  useEffect(() => {
    if (leaving === null) return;
    const t = window.setTimeout(() => setLeaving(null), 1600);
    return () => window.clearTimeout(t);
  }, [leaving]);

  const paused = userPaused || hover || focusIn;

  const onFocus = (e: FocusEvent<HTMLElement>) => {
    // Pause for keyboard focus only, so a mouse click on a dot does not stall the rotation.
    if (e.target.matches(":focus-visible")) setFocusIn(true);
  };
  const onBlur = (e: FocusEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusIn(false);
  };
  const onFillEnd = (e: AnimationEvent<HTMLElement>) => {
    if (e.animationName.includes("hero-fill")) show(cur + 1);
  };

  return (
    <section
      className={"hero hero-rotator" + (paused ? " is-paused" : "")}
      aria-roledescription="carousel"
      aria-label="Outdoor kitchen photos"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={onFocus}
      onBlur={onBlur}
    >
      <div className="hero-slides">
        {slides.map((s, i) => {
          const on = i === cur;
          return (
            <div
              key={s.src}
              className={"hero-slide" + (on ? " is-on" : "") + (i === leaving ? " is-leaving" : "")}
              role="group"
              aria-roledescription="slide"
              aria-label={`${i + 1} of ${count}`}
              aria-hidden={on ? undefined : true}
              inert={!on}
            >
              <div className="ph">
                {(i === cur || loaded.includes(i)) && (
                  <Image
                    src={s.src}
                    width={s.width}
                    height={s.height}
                    alt={s.alt}
                    sizes="100vw"
                    preload={i === 0}
                    fetchPriority={i === 0 ? "high" : undefined}
                    loading={i === 0 ? undefined : "lazy"}
                    style={{ objectPosition: s.pos }}
                  />
                )}
                <span className="credit">
                  <a href={s.photographerUrl} rel="noopener">{s.photographer}</a>
                  <span aria-hidden="true">/</span>
                  <a href={s.unsplashUrl} rel="noopener">Unsplash</a>
                </span>
              </div>
            </div>
          );
        })}
      </div>
      {children}
      <div className="hero-ctrl" role="group" aria-label="Hero photo controls">
        <button
          type="button"
          className="hero-pause"
          aria-label={userPaused ? "Play photo rotation" : "Pause photo rotation"}
          aria-pressed={userPaused}
          onClick={() => setPauseChoice(!userPaused)}
        >
          {userPaused ? (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>
          )}
        </button>
        <div className="hero-dots" role="group" aria-label="Choose a hero photo">
          {slides.map((s, i) => (
            <button
              key={s.src}
              type="button"
              className={i === cur ? "is-on" : undefined}
              aria-label={`Photo ${i + 1} of ${count}: ${s.label}`}
              aria-current={i === cur ? "true" : undefined}
              onClick={() => show(i)}
            >
              <i onAnimationEnd={i === cur ? onFillEnd : undefined} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
