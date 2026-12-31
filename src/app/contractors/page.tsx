import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Arrow } from "@/components/Icon";
import { PlanCards } from "@/components/PlanCards";
import { StateJump } from "@/components/StateJump";
import { cityPath, STATE_NAMES } from "@/lib/cities";
import { cityStatuses } from "@/lib/contractors";
import { jsonLdScript, pageMetadata, webPageJsonLd } from "@/lib/seo";
import { CreatedDate } from "@/components/CreatedDate";
import { PAGE_PUBLISHED } from "@/content/page-dates";
import { SITE_URL } from "@/lib/site";
import { connection } from "next/server";
import { NearYou } from "@/components/NearYou";
import type { CityGroup } from "@/components/CityDirectory";
import { ScrollTopOnNavigate } from "@/components/ScrollTopOnNavigate";
import { getLinkGate } from "@/lib/link-gate.server";
import "@/components/coming-soon.css";

// The hub is indexable only once it links at least one indexable city (Growth review, section 4).
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const live = (await cityStatuses()).filter((c) => c.disposition === "index");
  return pageMetadata({
    path: "/contractors",
    title: "Outdoor kitchen builders by city",
    description: live.length
      ? `Outdoor kitchen builders in ${live.length} US cities, each checked against their own website and state license records where they exist. No lead forms.`
      : "City-by-city lists of outdoor kitchen builders, with the reasons each one is listed.",
    index: live.length > 0,
  });
}

async function ContractorsBody() {
  await connection();
  const statuses = await cityStatuses();
  // Only indexable cities are linked. Cities with 3-4 qualifying builders render as noindex pages
  // and are not linked from hubs until they reach 5.
  const live = statuses.filter((c) => c.disposition === "index");
  // Live cities by state, alphabetically (state names, then city names). Noindex cities stay out of this crawlable
  // list; the near-you block may still offer them.
  const byState = new Map<string, CityGroup>();
  for (const c of live) {
    const g = byState.get(c.state) ?? { state: c.state, stateName: STATE_NAMES[c.state] ?? c.state, cities: [] };
    g.cities.push({ name: c.name, path: cityPath(c) });
    byState.set(c.state, g);
  }
  const groups = [...byState.values()].sort((x, y) => x.stateName.localeCompare(y.stateName));
  for (const g of groups) g.cities.sort((x, y) => x.name.localeCompare(y.name));
  const gate = await getLinkGate();
  return (
    <div className="pg-soon">
      <ScrollTopOnNavigate />
      {live.length > 0 ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageJsonLd({ siteUrl: SITE_URL, path: "/contractors", name: "Outdoor kitchen builders by city", datePublished: PAGE_PUBLISHED["/contractors"] }))} /> : null}
      <section className="soon-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb">
              <Link href="/">Home</Link>
            </span>
            <span className="crumb">
              <span aria-hidden="true">/</span>
              <span>Contractors</span>
            </span>
          </nav>
          <div className="soon-head">
            <div className="t">
              <p className="eyebrow">Local builders</p>
              <h1 className="h1">Find people who build these, <i>near you.</i></h1>
              {live.length > 0 ? <CreatedDate date={PAGE_PUBLISHED["/contractors"]} /> : null}
              <p className="lede">A short, explained list of outdoor kitchen builders for each city. No lead forms: you call or visit a builder directly, and we never pass on your details.</p>
            </div>
          </div>
          {groups.length > 0 && (
            <StateJump states={groups.map((g) => ({ state: g.state, stateName: g.stateName, count: g.cities.length }))} />
          )}
          {live.length > 0 && (
            <>
              {/* Same HTML for every visitor: the fallback (heading, filter, start of the city list) is in the
                  reserved box. GET /api/nearby replaces it only when the lookup succeeds. */}
              <NearYou groups={groups} count={live.length} />
            </>
          )}
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Before you call</p>
              <h2 className="h2">Before you call.</h2>
              <p className="lede" style={{ marginTop: 16 }}>A few minutes with these makes quotes easier to compare.</p>
            </div>
          </div>
          <PlanCards showCalculator={gate.calculator} hasWages cardClass="soon-card" />
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap g g12">
          <div className="l" style={{ gridColumn: "1 / span 7" }}>
            <p className="eyebrow">How we pick builders</p>
            <h2 className="h2" style={{ marginTop: 14 }}>Listed for their own work, with the reasons shown.</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              Builders come from Overture Maps, an open business dataset. A builder is listed only when its own website shows outdoor kitchen or BBQ island work, and we link those pages with the date we checked them.
              Where a state license board publishes contractor records we can check, we match the builder and show an active license as an extra. Lists are built automatically, with no paid placement.
            </p>
          </div>
          <div className="r" style={{ gridColumn: "9 / span 4" }}>
            <p className="lede">You call or visit a builder directly. There are no lead forms, and we never pass on your details.</p>
            <Link className="link" href="/contractors/how-we-choose" style={{ marginTop: 18, display: "inline-flex" }}>
              How we choose builders <Arrow />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function ContractorsPage() {
  return (
    <Suspense fallback={null}>
      <ContractorsBody />
    </Suspense>
  );
}
