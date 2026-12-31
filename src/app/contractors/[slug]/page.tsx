import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { Icon, Arrow } from "@/components/Icon";
import { PlanCards } from "@/components/PlanCards";
import type { IconName } from "@/lib/icons";
import { cityPath, STATE_NAMES } from "@/lib/cities";
import { getCityPage, indexableCityStatuses, type ContractorCard } from "@/lib/contractors";
import { laborSentence } from "@/lib/labor-facts";
import { loadPrices } from "@/lib/calculator";
import { getLinkGate } from "@/lib/link-gate.server";
import { categoryLabel, formatDate, formatPhone, licenseBoardName, milesFrom } from "@/lib/contractor-format";
import { SITE_URL } from "@/lib/site";
import { articleJsonLd, breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { CreatedDate } from "@/components/CreatedDate";
import { CITY_PAGE_PUBLISHED } from "@/content/page-dates";
import "../city.css";

// City pages read the database at request time (the build has no database). The proxy
// (src/proxy.ts) returns a real 404 for cities with fewer than 3 qualifying builders (or hidden by
// an admin) before streaming starts, so this page only renders cities that pass the render gate.
export const instant = false;

/** The city page meta description (also the Article description). */
function cityDescription(p: NonNullable<Awaited<ReturnType<typeof getCityPage>>>) {
  const { city } = p;
  const board = p.contractors.find((c) => c.licenseStatus === "active");
  const check = board ? `checked against ${licenseBoardName(board.licenseSource)} records` : city.state === "TX" ? "checked against Texas licensing rules" : "checked against state records";
  return `${p.contractors.length} outdoor kitchen builders around ${city.name}, ${city.state}, ${check} and their own websites. License numbers, check dates and direct contact. No lead forms.`;
}

const load = cache(async (slug: string) => {
  await connection();
  return getCityPage(slug);
});

export async function generateMetadata({ params }: PageProps<"/contractors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = await load(slug);
  if (!p || !p.eligibility.rendered) return { robots: { index: false, follow: false } };
  const { city } = p;
  return pageMetadata({
    path: cityPath(city),
    title: `Outdoor Kitchen Builders in ${city.name}, ${city.state}`,
    description: cityDescription(p),
    index: p.eligibility.indexable,
  });
}

const CRITERIA: { n: string; icon: IconName; title: string; body: string }[] = [
  { n: "01", icon: "idea", title: "Outdoor kitchens on their own site", body: "We read each builder's own website and list the pages that show outdoor kitchen or BBQ island work, with the date we checked." },
  { n: "02", icon: "shield", title: "License shown when we find one", body: "Where the state publishes contractor licenses, we match the builder to the board's record and show the number and check date. It's an extra: builders without a match are still listed for their outdoor kitchen work." },
  { n: "03", icon: "check", title: "Open data, no ratings", body: "Builders come from open business data (Overture Maps). We don't copy or show ratings or reviews from other sites." },
  { n: "04", icon: "users", title: "Clear evidence first, then distance", body: "Builders are ordered by how clearly their own site shows outdoor kitchen work, with a license match and distance from the city center as smaller factors." },
];

function LicenseLine({ c, state }: { c: ContractorCard; state: string }) {
  const checked = c.licenseCheckedAt ? <> · checked <span className="mono">{formatDate(c.licenseCheckedAt)}</span></> : null;
  if (c.licenseStatus === "not_required") {
    return (
      <li>
        <Icon name="shield" />
        <span>
          {STATE_NAMES[state] ?? state} has no statewide general contractor license, so we list builders on their outdoor-kitchen evidence
          {checked}.{" "}
          {c.licenseUrl && <a href={c.licenseUrl} rel="noopener">Source ↗</a>}
        </span>
      </li>
    );
  }
  if (c.licenseStatus !== "active") {
    return (
      <li>
        <Icon name="shield" />
        <span>No state license record matched in the data we check. That doesn&apos;t mean there isn&apos;t one: ask for the license number and confirm it with the state board.</span>
      </li>
    );
  }
  return (
    <li>
      <Icon name="shield" />
      <span>
        {licenseBoardName(c.licenseSource)} license <span className="mono">{c.licenseNumber}</span>
        {c.licenseClass ? <> ({c.licenseClass})</> : null}: active{checked}.
        {c.licenseName && c.licenseName.toLowerCase() !== c.name.toLowerCase() ? <> Listed as {c.licenseName}.</> : null}{" "}
        {c.licenseUrl && <a href={c.licenseUrl} rel="noopener">Board record ↗</a>}
      </span>
    </li>
  );
}

function urlKey(url: string) {
  try {
    const u = new URL(url);
    return u.hostname.replace(/^www\./, "") + u.pathname.replace(/\/+$/, "");
  } catch {
    return url;
  }
}

/** Up to 3 evidence pages: one per URL, dedicated outdoor-kitchen pages first. */
function pickEvidence(items: ContractorCard["evidence"]) {
  const seen = new Set<string>();
  return [...items]
    .sort((a, b) => Number(!!b.dedicated) - Number(!!a.dedicated))
    .filter((e) => !seen.has(urlKey(e.url)) && seen.add(urlKey(e.url)))
    .slice(0, 3);
}

function evidenceLabel(e: { url: string; title: string | null }, useTitle: boolean) {
  if (e.title && useTitle) return e.title.length > 80 ? e.title.slice(0, 77) + "…" : e.title;
  try {
    const u = new URL(e.url);
    return u.hostname.replace(/^www\./, "") + (u.pathname === "/" ? "" : u.pathname);
  } catch {
    return e.url;
  }
}

function Card({ c, i, cityName, state }: { c: ContractorCard; i: number; cityName: string; state: string }) {
  const letter = String.fromCharCode(65 + (i % 26));
  const phone = formatPhone(c.phone);
  const ev = pickEvidence(c.evidence);
  const titleCount = new Map<string, number>();
  for (const e of ev) if (e.title) titleCount.set(e.title, (titleCount.get(e.title) ?? 0) + 1);
  return (
    <article className="ccard" id={`builder-${letter.toLowerCase()}`}>
      <div className="cb">
        <div className="ctop">
          <span className="letter" aria-hidden="true">{letter}</span>
          <div>
            <h3>{c.name}</h3>
            <p className="spec">{categoryLabel(c.categories)}</p>
          </div>
          <span className="tag herb">Checked</span>
        </div>
        <p className="desc">
          {[c.locality, c.region].filter(Boolean).join(", ")}
          {c.distanceKm != null ? <> · about {milesFrom(c.distanceKm)} from {cityName}</> : null}
        </p>
        <ul className="why">
          <LicenseLine c={c} state={state} />
          <li>
            <Icon name="idea" />
            <span>
              Outdoor kitchen work on their own site:{" "}
              {ev.map((e, k) => (
                <span key={e.url}>
                  {k > 0 ? " · " : ""}
                  <a href={e.url} rel="nofollow noopener">{evidenceLabel(e, !!e.title && titleCount.get(e.title) === 1)}</a>
                </span>
              ))}
              {c.evidenceCheckedAt ? <> · checked <span className="mono">{formatDate(c.evidenceCheckedAt)}</span></> : null}
            </span>
          </li>
          {c.address && (
            <li>
              <Icon name="pin" />
              <span>{c.address}</span>
            </li>
          )}
        </ul>
        <div className="cfoot">
          <span className="src">Listing from open data{c.sourceRelease ? ` (Overture Maps ${c.sourceRelease})` : ""}</span>
          <div className="acts">
            {phone && (
              <a className="btn btn-ghost btn-sm" href={`tel:${c.phone}`}>
                <Icon name="phone" />
                {phone}
              </a>
            )}
            {c.website && (
              <a className="btn btn-clay btn-sm" href={c.website} rel="nofollow noopener" target="_blank">
                Visit website ↗
              </a>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

/** Pins plotted from each listing's coordinates on a plain background (no map tiles). */
function PinPlot({ contractors, center }: { contractors: ContractorCard[]; center: { lat: number; lng: number } }) {
  const pts = contractors.map((c, i) => ({ i, lat: c.lat, lng: c.lng })).filter((p): p is { i: number; lat: number; lng: number } => p.lat != null && p.lng != null);
  const lats = [center.lat, ...pts.map((p) => p.lat)];
  const lngs = [center.lng, ...pts.map((p) => p.lng)];
  const pad = 0.12;
  const minLat = Math.min(...lats), maxLat = Math.max(...lats), minLng = Math.min(...lngs), maxLng = Math.max(...lngs);
  const spanLat = Math.max(maxLat - minLat, 0.02), spanLng = Math.max(maxLng - minLng, 0.02);
  const x = (lng: number) => `${(pad + ((lng - minLng) / spanLng) * (1 - 2 * pad)) * 100}%`;
  const y = (lat: number) => `${(pad + ((maxLat - lat) / spanLat) * (1 - 2 * pad)) * 100}%`;
  return (
    <div className="mapbox" role="img" aria-label="Approximate builder locations around the city center">
      <svg className="m" viewBox="0 0 600 600" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <pattern id="cg" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#D8CDB9" strokeWidth="1" /></pattern>
        </defs>
        <rect width="600" height="600" fill="url(#cg)" />
      </svg>
      <span className="ctr" style={{ left: x(center.lng), top: y(center.lat) }} title="City center" />
      {pts.map((p) => (
        <span key={p.i} className="mp" style={{ left: x(p.lng), top: y(p.lat) }}>
          <b />
          <span>{String.fromCharCode(65 + (p.i % 26))}</span>
        </span>
      ))}
      <span className="maplabel">Approximate locations from each listing&apos;s coordinates. The dark dot is the city center. No map tiles yet.</span>
    </div>
  );
}

export default async function CityPage({ params }: PageProps<"/contractors/[slug]">) {
  const { slug } = await params;
  const p = await load(slug);
  if (!p || !p.eligibility.rendered) notFound();
  const { city, contractors } = p;
  const indexable = await indexableCityStatuses();
  const gate = await getLinkGate();
  const { prices } = await loadPrices();
  const labor = laborSentence(prices, city.slug, STATE_NAMES[city.state] ?? city.state);

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contractors", path: "/contractors" },
    { name: `${city.name}, ${city.state}`, path: cityPath(city) },
  ];
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `Outdoor kitchen builders in ${city.name}, ${city.state}`,
    itemListElement: contractors.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, ...(c.website ? { url: c.website } : {}) })),
  };
  const paragraphs = p.writeup.paragraphs;

  return (
    <div className="pg-city">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript(
          articleJsonLd({
            siteUrl: SITE_URL,
            path: cityPath(city),
            headline: `Outdoor kitchen builders in ${city.name}, ${city.state}`,
            description: cityDescription(p),
            // Same date the page shows as "last checked" and the sitemap uses as lastmod.
            dateModified: p.lastVerified,
            ...(p.eligibility.indexable ? { datePublished: CITY_PAGE_PUBLISHED } : {}),
          }),
        )}
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(itemList)} />
      <section className="top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>/<Link href="/contractors">Contractors</Link>/<span>{city.name}, {city.state}</span>
          </nav>
          <div className="g g12">
            <div className="l">
              <p className="eyebrow">Checked builders · {city.name}, {city.state}</p>
              <h1 className="h1">Outdoor kitchen builders in <i>{city.name}.</i></h1>
              {p.eligibility.indexable ? <CreatedDate date={CITY_PAGE_PUBLISHED} /> : null}
              <p className="lede">A short list of builders around {city.name} whose own websites show outdoor kitchen work. Every listing shows why it&apos;s here and when we checked.</p>
            </div>
            <div className="r">
              <div className="promise">
                <Icon name="shield" />
                <div><b>No lead forms. Ever.</b>You call or visit a builder directly. We never collect, sell or pass on your contact details.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="main">
        <div className="wrap g g12">
          <div className="list">
            <div className="count">
              <span>
                <b>{contractors.length} builders</b>
                {p.lastVerified ? <> · last checked {formatDate(p.lastVerified)}</> : null}
                {indexable.length > 0 && <> · <Link href="/contractors">All {indexable.length} cities</Link></>}
              </span>
              {!p.eligibility.indexable && <span className="tag">Short list</span>}
            </div>
            {contractors.map((c, i) => (
              <Card key={c.id} c={c} i={i} cityName={city.name} state={city.state} />
            ))}
            <div className="note">
              <Icon name="info" />
              <span>
                Listings come from Overture Maps open data (CDLA-Permissive-2.0), checked against each builder&apos;s own website and, where the state publishes them, contractor license records. We don&apos;t show ratings or reviews. Always confirm licenses and insurance before you hire.
              </span>
            </div>
          </div>
          <aside className="side">
            {contractors.some((c) => c.lat != null && c.lng != null) && <PinPlot contractors={contractors} center={city} />}
            <div className="hint">
              <b>Getting quotes, the direct way</b>
              Call two or three builders, share your sketch, and ask for an itemized written quote that covers structure, utilities, appliances and permits.{" "}
              <Link className="link" href="/contractors/how-we-choose">How we choose builders <Arrow /></Link>
            </div>
          </aside>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Before you call</p>
              <h2 className="h2">Before you call a builder.</h2>
              <p className="lede" style={{ marginTop: 16 }}>A few minutes with these makes quotes easier to compare.</p>
            </div>
          </div>
          <PlanCards city={{ slug: city.slug, name: city.name }} showCalculator={gate.calculator} hasWages={!!labor} cardClass="crit" />
        </div>
      </section>

      <section className="sec choose">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">How builders are chosen</p>
              <h2 className="h2">How we pick builders.</h2>
            </div>
            <div className="r">
              <Link className="link" href="/contractors/how-we-choose">Full methodology <Arrow /></Link>
            </div>
          </div>
          <div className="g g4">
            {CRITERIA.map((c) => (
              <div key={c.n} className="crit">
                <span className="n">{c.n}</span>
                <Icon name={c.icon} />
                <h3>{c.title}</h3>
                <p>{c.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {(paragraphs.length > 0 || p.facts.length > 0 || p.related.length > 0 || labor) && (
        <section className="sec local">
          <div className="wrap">
            {(paragraphs.length > 0 || p.facts.length > 0 || labor) && (
              <div className="sec-head">
                <div className="l">
                  <p className="eyebrow">About this list</p>
                  <h2 className="h2">Outdoor kitchen builders in {city.name}.</h2>
                </div>
              </div>
            )}
            {(paragraphs.length > 0 || labor) && (
              <div className="g g12">
                <div className="ctext">
                  {paragraphs.map((t, i) => (
                    <p key={i}>{t}</p>
                  ))}
                  {labor && (
                    <p>
                      {labor}{" "}
                      <a href={prices.wages.sourceUrl} rel="noopener">{prices.wages.source}</a>. Checked {prices.wages.checkedAt}.
                      {gate.calculator && (
                        <> The calculator uses these wages: <Link href={"/cost-calculator?city=" + city.slug}>price an outdoor kitchen with {city.name} labor wages</Link>.</>
                      )}
                    </p>
                  )}
                  {(p.writeup.disclosure || paragraphs.length > 0) && (
                    <p><small>{p.writeup.disclosure ? <>{p.writeup.disclosure} </> : null}<Link href="/about">How we use AI</Link></small></p>
                  )}
                </div>
              </div>
            )}
            {p.facts.length > 0 && (
              <div className="g g3" style={{ marginTop: paragraphs.length ? 40 : 0 }}>
                {p.facts.map((f) => (
                  <div key={f.text} className="lc">
                    <Icon name="book" />
                    <p>{f.text}</p>
                    <small>
                      Source: <a href={f.sourceUrl} rel="noopener">{f.sourceName}</a>
                      {f.checkedAt ? <>, checked {formatDate(f.checkedAt)}</> : null}
                    </small>
                  </div>
                ))}
              </div>
            )}
            {p.related.length > 0 && (
              <>
                <h3 className="h4" style={{ margin: "56px 0 16px" }}>More outdoor kitchen builders nearby</h3>
                <div className="near">
                  {p.related.map((n) => (
                    <Link key={n.slug} href={cityPath(n)}>
                      Outdoor kitchen builders in {n.name}, {n.state} <Arrow />
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
