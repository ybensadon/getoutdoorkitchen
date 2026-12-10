import Link from "next/link";
import { Icon, Arrow } from "@/components/Icon";
import { Embers } from "@/components/Embers";
import { PILLARS } from "@/lib/site";
import "./not-found.css";

export default function NotFound() {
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
              <Link className="btn btn-clay" href="/">Back to home <Arrow /></Link>
              <Link className="btn btn-line-light" href="/guides">Read the guides</Link>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap g g5">
          {PILLARS.map((p) => (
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
