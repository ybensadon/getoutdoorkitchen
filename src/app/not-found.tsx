import Link from "next/link";
import type { Metadata } from "next";
import { Icon, Arrow } from "@/components/Icon";
import { Embers } from "@/components/Embers";
import { PILLARS } from "@/lib/site";
import { getLinkGate } from "@/lib/link-gate.server";
import { isLinkable } from "@/lib/link-gate";
import "./not-found.css";

// No canonical and no og:url on the 404 page. Next.js adds robots noindex itself for 404s.
export const metadata: Metadata = {
  title: "Page not found",
  description: "This page isn't here. It may have moved, or it may not be built yet.",
  robots: { index: false, follow: true },
};

export default async function NotFound() {
  const gate = await getLinkGate();
  return (
    <div className="pg-404">
      <section className="nf">
        <Embers n={12} />
        <div className="wrap g g12">
          <div className="c">
            <p className="eyebrow light">Page not found · 404</p>
            <h1 className="display" style={{ marginTop: 20 }}>
              This fire <i>went out.</i>
            </h1>
            <p className="lede">The page you&apos;re after isn&apos;t here. It may have moved, or it may not be built yet. Pick a way back in:</p>
            <div className="btns">
              <Link className="btn btn-clay" href="/" aria-label="Back to home">Go home <Arrow /></Link>
              <Link className="btn btn-line-light" href="/guides" aria-label="Read the guides">View guides</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap g g5">
          {PILLARS.filter((p) => isLinkable(gate, p.href)).map((p) => (
            <Link key={p.href} href={p.href} className="nf-card">
              <Icon name={p.icon} />
              <b>{p.label}</b>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
