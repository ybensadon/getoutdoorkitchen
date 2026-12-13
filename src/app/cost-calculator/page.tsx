import Link from "next/link";
import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Arrow, Icon } from "@/components/Icon";
import { CATALOG, UTILITY_IDS, loadPrices } from "@/lib/calculator";
import { MAIN_CITIES } from "@/lib/cities";
import { checkedLabel, toPriceTable } from "@/lib/price-data";
import { usd } from "@/lib/estimate";
import { SITE_URL } from "@/lib/site";
import { CALCULATOR_INDEXABLE } from "@/lib/link-gate";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import "./calculator.css";

// Indexing is still switched by CALCULATOR_INDEXABLE (src/lib/link-gate.ts), which also turns on links to this page.
export const metadata: Metadata = pageMetadata({
  path: "/cost-calculator",
  title: "Outdoor kitchen cost calculator",
  description: "Plan an outdoor kitchen by layout, size, countertop, base, 79 appliances and extras, and utilities, with planning ranges from current retailer prices and BLS wages. Every price links to its source.",
  index: CALCULATOR_INDEXABLE,
});

export default async function CalculatorPage() {
  const { prices } = await loadPrices();
  const table = toPriceTable(prices);
  const cities = [...MAIN_CITIES].sort((a, b) => a.name.localeCompare(b.name)).map((c) => ({ slug: c.slug, name: c.name, state: c.state }));
  const names = Object.fromEntries(CATALOG.rows.flatMap((r) => r.items.map((i) => [i.id, i.name])));
  const priced = Object.entries(prices.items).sort((a, b) => (names[a[0]] || a[1].label).localeCompare(names[b[0]] || b[1].label));
  const lab = prices.labor;
  const total = CATALOG.rows.reduce((a, r) => a + r.items.length, 0);
  return (
    <div className="pg-calc">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, [{ name: "Home", path: "/" }, { name: "Cost calculator", path: "/cost-calculator" }]))} />
      <section className="top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb"><Link href="/">Home</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><span>Cost calculator</span></span>
          </nav>
          <div className="g g12">
            <div className="l">
              <p className="eyebrow">Cost calculator</p>
              <h1 className="h1" style={{ marginTop: 14 }}>Price your outdoor kitchen, <i>appliances and all.</i></h1>
              <p className="lede" style={{ marginTop: 14, maxWidth: 640 }}>Five quick choices and {total} appliances and extras, split into the parts a builder will quote. No email needed to see or save it.</p>
            </div>
            <div className="r"><a className="tag" href="#sources" style={{ height: 32, fontSize: 12.5, padding: "0 14px" }}>Prices checked {checkedLabel(prices)}</a></div>
          </div>
        </div>
      </section>
      <Calculator catalog={CATALOG} prices={table} cities={cities} utilityIds={UTILITY_IDS} />
      <section className="sec drv" style={{ background: "var(--paper-2)" }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="l"><p className="eyebrow">What moves the number</p><h2 className="h2">Three things drive most of the cost.</h2></div>
            <div className="r"><Link className="link" href="/guides/planning-your-outdoor-kitchen-layout">Planning guide <Arrow /></Link></div>
          </div>
          <div className="g g3">
            <div className="d"><Icon name="grill" /><h3>The appliances you pick</h3><p>A wood-fire oven or a premium grill can outweigh the counters around it. Start with the cooking you&apos;ll actually do.</p></div>
            <div className="d"><Icon name="bolt" /><h3>How far utilities travel</h3><p>Every extra foot of gas, power and water line adds trenching and trade time. Closer to the house costs less.</p></div>
            <div className="d"><Icon name="layers" /><h3>Materials and cover</h3><p>Stone veneer and a solid roof look great and last, and they add masonry and framing labor.</p></div>
          </div>
        </div>
      </section>
      <section className="sec srcs" id="sources">
        <div className="wrap">
          <div className="sec-head">
            <div className="l"><p className="eyebrow">Sources</p><h2 className="h2">Where every number comes from.</h2></div>
          </div>
          <div className="g g12">
            <div className="srcs-l">
              <p>These are planning ranges, not quotes. {prices.rangeMethod} Product prices were read from the retailer and maker pages linked below on the date shown, and they refresh monthly. A price we couldn&apos;t recheck for {prices.staleAfterDays} days is marked as older.</p>
              <h3>Labor</h3>
              <ul>
                <li>{lab.masonry.label}: {lab.masonry.unitsPerMasonDay.low} to {lab.masonry.unitsPerMasonDay.high} blocks per mason per day, from <a href={lab.masonry.sourceUrl} rel="noopener">{lab.masonry.source}</a>. {lab.masonry.hoursPerDayNote} Not included: {lab.masonry.excludes}</li>
                <li>{lab.electrical.label}: {lab.electrical.hoursPer100FtNote} Plus {lab.electrical.hoursEach.gfci} h for the GFCI, {lab.electrical.hoursEach.box} h for the box and {lab.electrical.hoursEach.breaker} h for the breaker, times {lab.electrical.outdoorFactor.low} to {lab.electrical.outdoorFactor.high} for outdoor work, from <a href={lab.electrical.sourceUrl} rel="noopener">{lab.electrical.source}</a>. Not included: {lab.electrical.excludes}</li>
                <li>Wages: <a href={prices.wages.sourceUrl} rel="noopener">{prices.wages.source}</a>. The low end uses the 25th percentile and the high end the 75th. Your metro is used when BLS publishes it, then the state, then the US figure. {prices.wages.note}</li>
                <li>Gas, plumbing, countertop install, finishes, appliance setup, and permits and design show &quot;Get a quote&quot;: we found no public source for those hours or fees.</li>
              </ul>
              <h3>Materials and assumptions</h3>
              <ul>
                {Object.entries(prices.materials).map(([id, m]) => (
                  <li key={id}>{m.label}: {usd(m.low)}–{usd(m.high)} {m.unit} ({m.method}), from {m.samples.map((x, i) => <span key={x.url}>{i ? ", " : ""}<a href={x.url} rel="noopener nofollow">{x.retailer}</a></span>)}, checked {m.checkedAt}.</li>
                ))}
                <li>{prices.assumptions.blockCoursesNote} <a href={prices.assumptions.blocksPerSqFtUrl} rel="noopener">{prices.assumptions.blocksPerSqFtSource}</a></li>
                <li>{prices.assumptions.distanceNote}</li>
              </ul>
            </div>
            <div className="srcs-r">
              <h3>Appliances and extras</h3>
              <ul className="srcs-list">
                {priced.map(([id, e]) => (
                  <li key={id}>
                    <b>{names[id] || e.label}</b> <span className="mono">{usd(e.low)}–{usd(e.high)}</span>
                    <small>{e.samples.length} products: {e.samples.map((x, i) => <span key={x.url}>{i ? ", " : ""}<a href={x.url} rel="noopener nofollow">{x.retailer}</a></span>)} · checked {e.checkedAt}{e.stale ? " (older than " + prices.staleAfterDays + " days)" : ""}</small>
                  </li>
                ))}
              </ul>
              <p className="small muted">Get a quote (fewer than three matching products found): {Object.keys(prices.unpriced).map((id) => names[id] || id).join(", ")}.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
