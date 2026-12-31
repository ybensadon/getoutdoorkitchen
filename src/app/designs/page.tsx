import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { publishedDesigns } from "@/content/designs";
import { DesignCard } from "@/components/DesignCard";
import { DesignFilters } from "@/components/DesignFilters";
import { loadPrices } from "@/lib/calculator";
import { toPriceTable } from "@/lib/price-data";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { SHARE_IMAGES } from "@/lib/photos";
import { CreatedDate } from "@/components/CreatedDate";
import { PAGE_PUBLISHED } from "@/content/page-dates";
import { webPageJsonLd } from "@/lib/seo";
import "../designer.css";
import "./designs.css";

const HUB_META = {
  path: "/designs",
  title: "Outdoor Kitchen Designs: Browse Layouts & Costs | GetOutdoorKitchen",
  absoluteTitle: true,
  description: "Browse outdoor kitchen designs: pizza oven patios, grill bars, L-shaped entertainers and budget islands, each with a live 2.5D preview and a sourced planning range.",
  image: SHARE_IMAGES.home,
};

/** Filtered hub views (/designs?layout=...) are noindex, follow, canonical /designs (spec 10.3). */
export async function generateMetadata({ searchParams }: PageProps<"/designs">): Promise<Metadata> {
  const q = await searchParams;
  return pageMetadata({ ...HUB_META, index: Object.keys(q ?? {}).length === 0 });
}

async function DesignsHubBody({ searchParams }: { searchParams: PageProps<"/designs">["searchParams"] }) {
  const q = await searchParams;
  const indexable = Object.keys(q ?? {}).length === 0;
  const { prices } = await loadPrices();
  const table = toPriceTable(prices);
  const designs = publishedDesigns();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Browse kitchens", path: "/designs" },
  ];
  const listLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Outdoor kitchen designs",
    itemListElement: designs.map((d, i) => ({ "@type": "ListItem", position: i + 1, name: d.title, url: `${SITE_URL}/designs/${d.slug}` })),
  };
  return (
    <div className="pg-home pg-designs">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      {indexable ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageJsonLd({ siteUrl: SITE_URL, path: "/designs", name: "Outdoor kitchen designs", datePublished: PAGE_PUBLISHED["/designs"] }))} /> : null}
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(listLd)} />
      <section className="dz-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>/<span>Browse kitchens</span>
          </nav>
          <p className="eyebrow" style={{ marginTop: 18 }}>Browse kitchens</p>
          <h1 className="dz-h1">Outdoor kitchen designs</h1>
          {indexable ? <CreatedDate date={PAGE_PUBLISHED["/designs"]} /> : null}
          <p className="lede dz-lede">
            Real, configurable layouts. Each one opens with a live 2.5D preview and a planning range from dated, sourced prices, and you can change anything in the designer.
          </p>
          <Link className="link" href="/#designer">Start from scratch →</Link>
        </div>
      </section>
      <section className="dz-list">
        <div className="wrap">
          <DesignFilters total={designs.length} />
          <div className="dz-grid">
            {designs.map((d) => (
              <DesignCard key={d.slug} d={d} prices={table} />
            ))}
          </div>
          <div className="dz-empty" id="dzEmpty" hidden>
            <p>No designs match these filters yet.</p>
            <div className="dz-acts">
              <Link className="btn btn-ghost" href="/designs">Clear filters</Link>
              <Link className="btn btn-clay" href="/#designer">Build this custom in the designer →</Link>
            </div>
          </div>
          <p className="dz-more">
            Planning a size? See <Link className="link" href="/guides/what-fits-in-a-6-ft-outdoor-kitchen">what fits in a 6 ft outdoor kitchen</Link>,{" "}
            <Link className="link" href="/guides/what-fits-in-an-8-ft-outdoor-kitchen">in 8 ft</Link>,{" "}
            <Link className="link" href="/guides/what-fits-in-a-10-ft-outdoor-kitchen">in 10 ft</Link>,{" "}
            <Link className="link" href="/guides/what-fits-in-a-12-ft-outdoor-kitchen">in 12 ft</Link>,{" "}
            <Link className="link" href="/guides/what-fits-in-a-14-ft-outdoor-kitchen">in 14 ft</Link> and{" "}
            <Link className="link" href="/guides/what-fits-in-a-16-ft-outdoor-kitchen">in 16 ft</Link>. For zones, aisles and the five layouts, read the{" "}
            <Link className="link" href="/guides/planning-your-outdoor-kitchen-layout">layout planning guide</Link>, or price a layout in the{" "}
            <Link className="link" href="/cost-calculator">cost calculator</Link>.
          </p>
        </div>
      </section>
    </div>
  );
}

export default function DesignsHub({ searchParams }: PageProps<"/designs">) {
  return (
    <Suspense fallback={null}>
      <DesignsHubBody searchParams={searchParams} />
    </Suspense>
  );
}
