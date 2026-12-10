import Link from "next/link";
import type { Metadata } from "next";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/lib/icons";
import "@/components/coming-soon.css";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/contractors/how-we-choose",
  title: "How we choose outdoor kitchen builders",
  description: "The criteria behind our city lists of outdoor kitchen builders: outdoor-kitchen evidence, license status from state boards, and whether the listing is paid.",
});

const CRITERIA: { n: string; icon: IconName; title: string; body: string }[] = [
  { n: "01", icon: "idea", title: "Outdoor kitchens, not just patios", body: "We look for real evidence of outdoor kitchen and BBQ island work on a builder's own website and in their listed categories." },
  { n: "02", icon: "check", title: "Checked against open data", body: "We start from open business datasets, such as Foursquare OS Places and Overture Maps, then confirm each builder is real and still operating before it is listed. We don't show ratings from other sites." },
  { n: "03", icon: "shield", title: "License status", body: "Where a state publishes a contractor license search, we check it and show the date of the check." },
  { n: "04", icon: "users", title: "Not paid placements", body: "Rankings are currently not paid placements. If we ever offer paid features, they will be clearly labeled as paid." },
];

export default function HowWeChoose() {
  return (
    <div className="pg-soon">
      <section className="soon-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb"><Link href="/">Home</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><Link href="/contractors">Contractors</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><span>How we choose</span></span>
          </nav>
          <div className="soon-head">
            <div className="t">
              <p className="eyebrow">How recommendations are chosen</p>
              <h1 className="h1">Earned on the <i>criteria.</i></h1>
              <p className="lede">Every builder we recommend will show why it is on the list. These are the checks, in order of weight.</p>
            </div>
            <div className="m">
              <div className="soon-status">
                <span className="tag ex">Lists not published yet</span>
                <p>A person reviews the top picks for each city before its page goes live. Until then, city pages stay empty rather than showing examples.</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <div className="g g4">
            {CRITERIA.map((c) => (
              <div key={c.n} className="soon-card">
                <span style={{ font: "500 14px/1 var(--mono)", color: "var(--clay)", display: "block", marginBottom: 12 }}>{c.n}</span>
                <Icon name={c.icon} />
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </div>
            ))}
          </div>
          <div className="note" style={{ marginTop: 32 }}>
            <Icon name="info" />
            <span>No lead forms. You call or visit a builder directly. We never collect, sell or pass on your contact details.</span>
          </div>
        </div>
      </section>
    </div>
  );
}
