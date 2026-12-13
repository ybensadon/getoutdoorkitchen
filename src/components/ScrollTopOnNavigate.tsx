"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Opens /contractors and the home page at the top after an in-site (client-side) navigation, unless the URL has a
 * #hash.
 *
 * Why: both pages render their body inside <Suspense fallback={null}> (the body waits for the database), so a
 * client navigation first commits an empty <main> with only the header and footer, about one screen tall. Next.js
 * handles scroll-to-top at that commit, when the old scroll position has already been clamped to the bottom of the
 * short page, and treats the page as "already in view". When the body streams in, the browser's scroll anchoring
 * keeps the footer in place, so the page ends up scrolled to the bottom (seen on iPhone Safari when opening
 * /contractors from a footer link). This runs once the page body is in the DOM and puts it back at the top, unless
 * the visitor has already scrolled or tapped.
 */
export function ScrollTopOnNavigate() {
  const pathname = usePathname();
  // The URL of the document's own first load. That load starts at the top by itself (and keeps the browser's
  // back/forward position). Any later URL means an in-site navigation, even though this component mounts fresh.
  const entry = useRef<string | null>(null);
  useEffect(() => {
    const here = window.location.pathname + window.location.search;
    if (entry.current === null) {
      const w = window as unknown as { __gokEntryUrl?: string };
      // Normally recorded by EntryUrlRecorder in the root layout, on whatever page the visit started.
      w.__gokEntryUrl ??= here;
      entry.current = w.__gokEntryUrl;
    }
    if (here === entry.current || window.location.hash) return;
    let done = false;
    const stop = () => {
      done = true;
    };
    const events = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
    for (const e of events) window.addEventListener(e, stop, { passive: true });
    const toTop = () => {
      if (!done && !window.location.hash && window.scrollY !== 0) window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    };
    // The body may stream in after this effect; correct the position as the page grows, for a short while.
    const observer = new ResizeObserver(toTop);
    observer.observe(document.body);
    const raf = requestAnimationFrame(toTop);
    const timers = [50, 150, 400, 1000, 2000].map((ms) => window.setTimeout(toTop, ms));
    const end = window.setTimeout(stop, 2500);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(raf);
      for (const t of timers) window.clearTimeout(t);
      window.clearTimeout(end);
      for (const e of events) window.removeEventListener(e, stop);
    };
  }, [pathname]);
  return null;
}

/**
 * Root layout: remembers the URL the document was first loaded with, so ScrollTopOnNavigate can tell a full load
 * from a later in-site navigation even when the visit started on a page that doesn't use it.
 */
export function EntryUrlRecorder() {
  useEffect(() => {
    const w = window as unknown as { __gokEntryUrl?: string };
    w.__gokEntryUrl ??= window.location.pathname + window.location.search;
  }, []);
  return null;
}
