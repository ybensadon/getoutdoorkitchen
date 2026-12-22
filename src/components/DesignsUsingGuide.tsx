import Link from "next/link";
import { publishedDesigns } from "@/content/designs";
import { loadPrices } from "@/lib/calculator";
import { toPriceTable } from "@/lib/price-data";
import { DesignCard } from "@/components/DesignCard";

/** Extra guide-to-guide and guide-to-design links from the Dec 22, 2026 batch link plan. */
const GUIDE_EXTRAS: Record<string, { href: string; label: string }[]> = {
  "planning-your-outdoor-kitchen-layout": [
    { href: "/guides/what-fits-in-an-8-ft-outdoor-kitchen", label: "What fits in an 8 ft outdoor kitchen" },
    { href: "/guides/what-fits-in-a-12-ft-outdoor-kitchen", label: "What fits in a 12 ft outdoor kitchen" },
    { href: "/guides/what-fits-in-a-14-ft-outdoor-kitchen", label: "What fits in a 14 ft outdoor kitchen" },
    { href: "/guides/outdoor-kitchen-electrical-requirements", label: "Outdoor kitchen electrical and GFCI requirements" },
  ],
  "wood-fired-outdoor-kitchen": [
    { href: "/guides/outdoor-kitchen-distance-from-house-and-clearances", label: "Outdoor kitchen clearances and distance from the house" },
    { href: "/guides/outdoor-kitchen-gas-line-and-fuel-guide", label: "Outdoor kitchen gas line: natural gas vs propane" },
  ],
  "outdoor-kitchen-on-a-deck": [
    { href: "/guides/outdoor-kitchen-distance-from-house-and-clearances", label: "Outdoor kitchen clearances and distance from the house" },
  ],
  "outdoor-kitchen-countertop-materials": [
    { href: "/designs/covered-pergola-grill-and-fireplace", label: "Four-Season Pergola & Hearth Patio design" },
    { href: "/designs/budget-diy-8-ft-grill-island", label: "Weekend DIY Budget Grill Island design" },
  ],
};

/** "Designs using this guide" module near the end of a guide (Browse kitchens spec 10.6). Renders nothing if no design lists the guide. */
export async function DesignsUsingGuide({ slug }: { slug: string }) {
  const designs = publishedDesigns().filter((d) => d.guideSlugs.includes(slug)).slice(0, 4);
  const extras = GUIDE_EXTRAS[slug] ?? [];
  if (!designs.length && !extras.length) return null;
  const { prices } = await loadPrices();
  const table = toPriceTable(prices);
  return (
    <section className="sec tight pg-home pg-designs" style={{ paddingTop: 0 }}>
      <div className="wrap">
        {designs.length > 0 && (
          <>
            <div className="sec-head">
              <div className="l">
                <p className="eyebrow">Browse kitchens</p>
                <h2 className="h2">Designs using this guide</h2>
              </div>
              <div className="r"><Link className="link" href="/designs">All kitchen designs →</Link></div>
            </div>
            <div className="dz-grid">
              {designs.map((d) => (
                <DesignCard key={d.slug} d={d} prices={table} heading="h3" />
              ))}
            </div>
          </>
        )}
        {extras.length > 0 && (
          <p className="dz-more">
            Related reading: {extras.map((e, i) => (
              <span key={e.href}>{i > 0 ? " · " : ""}<Link className="link" href={e.href}>{e.label}</Link></span>
            ))}
          </p>
        )}
      </div>
    </section>
  );
}
