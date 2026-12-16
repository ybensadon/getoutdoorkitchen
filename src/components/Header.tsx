"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PILLARS } from "@/lib/site";
import { Icon } from "./Icon";
import { LogoMark, Wordmark } from "./Logo";

/** The layout passes the sections to show. Recipes are always included; cities and the calculator follow src/lib/link-gate.ts. */
export function Header({ pillars, findBuilder }: { pillars: (typeof PILLARS)[number][]; findBuilder: boolean }) {
  const path = usePathname() || "/";
  const isOn = (href: string) => path === href || path.startsWith(href + "/");
  return (
    <header className="hdr">
      <div className="wrap">
        <Link className="logo" href="/" aria-label="GetOutdoorKitchen home">
          <LogoMark />
          <Wordmark />
        </Link>
        <nav className="nav" aria-label="Main">
          {pillars.map((p) => (
            <Link key={p.href} href={p.href} className={isOn(p.href) ? "on" : undefined} aria-current={isOn(p.href) ? "page" : undefined}>
              {p.label}
            </Link>
          ))}
        </nav>
        <div className="hdr-actions">
          <Link className="icon-btn" href="/guides" aria-label="Browse guides">
            <Icon name="search" />
          </Link>
          {findBuilder && (
            <Link className="btn btn-clay btn-sm" href="/contractors">
              <Icon name="pin" />
              Find a builder
            </Link>
          )}
        </div>
      </div>
      <nav className="mnav" aria-label="Sections">
        {pillars.map((p) => (
          <Link key={p.href} href={p.href} className={isOn(p.href) ? "on" : undefined}>
            <Icon name={p.icon} />
            {p.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
