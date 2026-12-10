"use client";

import { useEffect, useState } from "react";

export type TocItem = { id: string; label: string };

/** Sticky "On this page" list with the active section and a reading progress bar. */
export function GuideToc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState(items[0]?.id);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const art = document.querySelector(".prose");
      if (art) {
        const r = art.getBoundingClientRect();
        const total = r.height - window.innerHeight * 0.5;
        const done = Math.min(Math.max(-r.top + window.innerHeight * 0.3, 0), Math.max(total, 1));
        setProgress(Math.round((done / Math.max(total, 1)) * 100));
      }
      let current = items[0]?.id;
      for (const it of items) {
        const el = document.getElementById(it.id);
        if (el && el.getBoundingClientRect().top < 140) current = it.id;
      }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [items]);

  return (
    <nav className="toc" aria-label="On this page">
      <p>On this page</p>
      <ol>
        {items.map((it) => (
          <li key={it.id}>
            <a href={`#${it.id}`} className={it.id === active ? "on" : undefined}>{it.label}</a>
          </li>
        ))}
      </ol>
      <div className="prog" aria-hidden="true"><i style={{ width: `${progress}%` }} /></div>
    </nav>
  );
}
