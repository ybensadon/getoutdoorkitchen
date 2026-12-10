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
  { n: "01", icon: "idea", title: "Outdoor kitchens, not just patios", body: "A builder is listed only if its own website has outdoor kitchen or BBQ island work: a page about it, or repeated mentions. We link the pages we found and the date we checked them." },
  { n: "02", icon: "shield", title: "License status", body: "Where a state board publishes contractor records we can check, the license must be active, and we show the number, the board and the check date. Where a state has no license for this work, we say so and cite the source." },
  { n: "03", icon: "check", title: "Open data, still operating", body: "Builders come from the open Overture Maps places dataset, which includes Foursquare open places. Places marked closed are dropped. We don't show star ratings or reviews from other sites." },
  { n: "04", icon: "users", title: "Not paid placements", body: "Order is set by the checks above and distance from the city center. No one pays to be listed or ranked. If we ever offer paid features, they will be clearly labeled as paid." },
];

const STATES: [string, string][] = [
  ["Washington", "Contractor registration from the Department of Labor & Industries open data (data.wa.gov)."],
  ["Oregon", "Active licenses from the Construction Contractors Board open data (data.oregon.gov)."],
  ["North Carolina", "License search of the NC Licensing Board for General Contractors."],
  ["California", "The Contractors State License Board's license master file, downloaded from the board's public data portal and re-read monthly. We match a builder by the license number or phone number on its record."],
  ["Florida", "The Department of Business and Professional Regulation's public construction license file (certified and registered general, building and residential contractors, and structural masonry specialty contractors), re-read monthly. Registered contractors are licensed through a local jurisdiction. We match by license number, business name or trade name."],
  ["Arizona and Nevada", "Not yet checked. Builders in these states aren't listed until we can check their license."],
  ["Texas", "Texas has no statewide license for residential contractors since its Residential Construction Commission was abolished in 2009, so we show that instead of a license number."],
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
              <p className="lede">Every builder on a city list shows why it is there: the outdoor kitchen pages on its own site, its license record where one exists, and when we last checked. These are the checks, in order of weight.</p>
            </div>
            <div className="m">
              <div className="soon-status">
                <span className="tag ex">Reviewed city by city</span>
                <p>A city page needs at least five builders that pass every check, current data and a person&apos;s review before search engines are told about it. Cities that don&apos;t qualify show nothing rather than examples.</p>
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
          <div className="g g2" style={{ marginTop: 32 }}>
            <div className="soon-card">
              <Icon name="shield" />
              <h3>License checks by state</h3>
              <ul style={{ margin: "8px 0 0", paddingLeft: 18 }}>
                {STATES.map(([s, d]) => (
                  <li key={s} style={{ marginBottom: 6 }}><b>{s}:</b> {d}</li>
                ))}
              </ul>
              <p style={{ marginTop: 8 }}>In states not listed here, builders aren&apos;t listed until we can check their license automatically and within the board&apos;s terms. A builder we can&apos;t find on a board&apos;s list isn&apos;t shown as unlicensed; it simply isn&apos;t listed until we can confirm an active license.</p>
            </div>
            <div className="soon-card">
              <Icon name="info" />
              <h3>How we check websites</h3>
              <p>Our crawler identifies itself as GetOutdoorKitchenBot, follows each site&apos;s robots.txt, waits between requests and reads only a few pages per site. Checks are repeated every couple of months, and licenses are re-checked monthly. If a site blocks us, that builder isn&apos;t listed.</p>
              <p>Data: Overture Maps Foundation places (CDLA-Permissive-2.0, with Foursquare open places under Apache-2.0); state license records as noted.</p>
            </div>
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
