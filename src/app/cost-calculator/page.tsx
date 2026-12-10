import Link from "next/link";
import type { Metadata } from "next";
import { Calculator } from "@/components/Calculator";
import { Arrow, Icon } from "@/components/Icon";
import { CATALOG, citedApplianceCosts } from "@/lib/calculator";
import { SITE_URL } from "@/lib/site";
import { CALCULATOR_INDEXABLE } from "@/lib/link-gate";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import "./calculator.css";

// Stays noindex until real, cited price ranges exist: without them it is a planning checklist.
export const metadata: Metadata = pageMetadata({
  path: "/cost-calculator",
  title: "Outdoor kitchen cost calculator",
  description: "Plan an outdoor kitchen by layout, size, countertop, base, 79 appliances and extras, and utilities. Prices appear only where we have a dated, cited source.",
  index: CALCULATOR_INDEXABLE,
});

export default async function CalculatorPage() {
  const costs = await citedApplianceCosts();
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
            <div className="r"><span className="tag ex" style={{ height: 32, fontSize: 12.5, padding: "0 14px" }}>Prices not sourced yet</span></div>
          </div>
        </div>
      </section>
      <Calculator catalog={CATALOG} costs={costs} />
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
    </div>
  );
}
