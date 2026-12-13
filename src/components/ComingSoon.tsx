import Link from "next/link";
import type { ReactNode } from "react";
import { Icon, Arrow } from "./Icon";
import type { IconName } from "@/lib/icons";
import "./coming-soon.css";

export type Crumb = { href?: string; label: string };
export type Planned = { icon: IconName; title: string; body: string };

/**
 * Brand-consistent scaffold for sections that are not built yet.
 * Honest by design: it says what is coming and shows no example data.
 */
export function ComingSoon({
  crumbs,
  eyebrow,
  title,
  lede,
  status,
  planned,
  children,
  lead,
  cta = { href: "/guides/planning-your-outdoor-kitchen-layout", label: "Read the layout guide" },
}: {
  crumbs: Crumb[];
  eyebrow: string;
  title: ReactNode;
  lede: string;
  status: string;
  planned: Planned[];
  children?: ReactNode;
  /** Shown right under the page heading, before the planned-feature cards (e.g. the hub's "near you" block). */
  lead?: ReactNode;
  cta?: { href: string; label: string };
}) {
  return (
    <div className="pg-soon">
      <section className="soon-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            {crumbs.map((c, i) => (
              <span key={i} className="crumb">
                {i > 0 && <span aria-hidden="true">/</span>}
                {c.href ? <Link href={c.href}>{c.label}</Link> : <span>{c.label}</span>}
              </span>
            ))}
          </nav>
          <div className="soon-head">
            <div className="t">
              <p className="eyebrow">{eyebrow}</p>
              <h1 className="h1">{title}</h1>
              <p className="lede">{lede}</p>
            </div>
            <div className="m">
              <div className="soon-status">
                <span className="tag ex">Coming soon</span>
                <p>{status}</p>
                <Link className="link" href={cta.href}>
                  {cta.label} <Arrow />
                </Link>
              </div>
            </div>
          </div>
          {lead}
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">What this section will have</p>
              <h2 className="h2">Being built now.</h2>
            </div>
          </div>
          <div className="g g3">
            {planned.map((p) => (
              <div key={p.title} className="soon-card">
                <Icon name={p.icon} />
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </div>
            ))}
          </div>
          {children}
        </div>
      </section>
    </div>
  );
}
