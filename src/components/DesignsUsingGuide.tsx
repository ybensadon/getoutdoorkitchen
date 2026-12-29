import Link from "next/link";
import { publishedDesigns } from "@/content/designs";
import { loadPrices } from "@/lib/calculator";
import { toPriceTable } from "@/lib/price-data";
import { DesignCard } from "@/components/DesignCard";

/** Extra guide-to-guide and guide-to-design links from the Dec 22, 2026 batch link plan. */
const GUIDE_EXTRAS: Record<string, { href: string; label: string }[]> = {
  "planning-your-outdoor-kitchen-layout": [
    { href: "/guides/what-fits-in-an-8-ft-outdoor-kitchen", label: "What fits in an 8 ft outdoor kitchen" },
    { href: "/guides/what-fits-in-a-10-ft-outdoor-kitchen", label: "What fits in a 10 ft outdoor kitchen" },
    { href: "/guides/what-fits-in-a-12-ft-outdoor-kitchen", label: "What fits in a 12 ft outdoor kitchen" },
    { href: "/guides/what-fits-in-a-14-ft-outdoor-kitchen", label: "What fits in a 14 ft outdoor kitchen" },
    { href: "/guides/what-fits-in-a-16-ft-outdoor-kitchen", label: "What fits in a 16 ft outdoor kitchen" },
    { href: "/guides/l-shaped-outdoor-kitchen-dimensions", label: "L-shaped outdoor kitchen dimensions" },
    { href: "/guides/u-shaped-outdoor-kitchen-dimensions", label: "U-shaped outdoor kitchen dimensions" },
    { href: "/guides/outdoor-kitchen-electrical-requirements", label: "Outdoor kitchen electrical and GFCI requirements" },
    { href: "/guides/what-fits-in-a-6-ft-outdoor-kitchen", label: "What fits in a 6 ft outdoor kitchen" },
    { href: "/guides/straight-vs-l-shaped-outdoor-kitchen", label: "Straight vs L-shaped outdoor kitchen" },
    { href: "/designs/outdoor-kitchen-against-house-wall", label: "Outdoor kitchen against the house wall" },
  ],
  "wood-fired-outdoor-kitchen": [
    { href: "/guides/outdoor-kitchen-distance-from-house-and-clearances", label: "Outdoor kitchen clearances and distance from the house" },
    { href: "/guides/outdoor-kitchen-gas-line-and-fuel-guide", label: "Outdoor kitchen gas line: natural gas vs propane" },
    { href: "/designs/kamado-charcoal-grill-and-prep-station", label: "Kamado and gas grill prep station" },
  ],
  "outdoor-kitchen-on-a-deck": [
    { href: "/guides/outdoor-kitchen-distance-from-house-and-clearances", label: "Outdoor kitchen clearances and distance from the house" },
    { href: "/designs/small-deck-grill-and-prep-station", label: "Lightweight deck grill station" },
    { href: "/guides/cinder-block-and-cement-board-outdoor-kitchen-framing", label: "Cinder block and cement board framing" },
  ],
  "outdoor-kitchen-countertop-materials": [
    { href: "/designs/covered-pergola-grill-and-fireplace", label: "Four-Season Pergola & Hearth Patio design" },
    { href: "/designs/budget-diy-8-ft-grill-island", label: "Weekend DIY Budget Grill Island design" },
    { href: "/guides/winterizing-an-outdoor-kitchen-for-cold-climates", label: "Winterizing an outdoor kitchen" },
    { href: "/guides/cinder-block-and-cement-board-outdoor-kitchen-framing", label: "Cinder block and cement board framing" },
  ],
  "what-fits-in-a-14-ft-outdoor-kitchen": [
    { href: "/designs/poolside-swim-up-grill-and-cocktail-bar", label: "Poolside grill and cocktail bar" },
    { href: "/guides/what-fits-in-a-16-ft-outdoor-kitchen", label: "What fits in a 16 ft outdoor kitchen" },
  ],
  "outdoor-kitchen-plumbing-and-sink-guide": [
    { href: "/designs/poolside-swim-up-grill-and-cocktail-bar", label: "Poolside grill and cocktail bar" },
    { href: "/guides/winterizing-an-outdoor-kitchen-for-cold-climates", label: "Winterizing an outdoor kitchen" },
    { href: "/guides/outdoor-kitchen-electrical-requirements", label: "Outdoor kitchen electrical and GFCI requirements" },
    { href: "/guides/planning-your-outdoor-kitchen-layout", label: "Planning your outdoor kitchen layout" },
  ],
  "what-fits-in-a-12-ft-outdoor-kitchen": [
    { href: "/designs/kamado-charcoal-grill-and-prep-station", label: "Kamado and gas grill prep station" },
    { href: "/designs/galley-two-wall-chef-outdoor-kitchen", label: "Galley chef outdoor kitchen" },
  ],
  "what-fits-in-a-10-ft-outdoor-kitchen": [
    { href: "/designs/built-in-griddle-and-breakfast-bar", label: "Built-in griddle and breakfast bar" },
    { href: "/guides/outdoor-fridge-for-outdoor-kitchen", label: "Outdoor fridge guide" },
    { href: "/guides/what-fits-in-an-8-ft-outdoor-kitchen", label: "What fits in an 8 ft outdoor kitchen" },
    { href: "/guides/planning-your-outdoor-kitchen-layout", label: "Planning your outdoor kitchen layout" },
  ],
  "what-fits-in-an-8-ft-outdoor-kitchen": [
    { href: "/designs/small-deck-grill-and-prep-station", label: "Lightweight deck grill station" },
    { href: "/guides/what-fits-in-a-10-ft-outdoor-kitchen", label: "What fits in a 10 ft outdoor kitchen" },
    { href: "/guides/planning-your-outdoor-kitchen-layout", label: "Planning your outdoor kitchen layout" },
  ],
  "outdoor-kitchen-gas-line-and-fuel-guide": [
    { href: "/designs/built-in-griddle-and-breakfast-bar", label: "Built-in griddle and breakfast bar" },
    { href: "/designs/backyard-grill-and-fire-pit-lounge", label: "Grill and fire-pit lounge" },
    { href: "/guides/do-you-need-a-permit-for-an-outdoor-kitchen", label: "Do you need a permit for an outdoor kitchen?" },
    { href: "/guides/planning-your-outdoor-kitchen-layout", label: "Planning your outdoor kitchen layout" },
  ],
  "outdoor-kitchen-distance-from-house-and-clearances": [
    { href: "/designs/screened-porch-lanai-kitchen-with-vent-hood", label: "Screened porch lanai kitchen" },
    { href: "/guides/do-you-need-a-permit-for-an-outdoor-kitchen", label: "Do you need a permit for an outdoor kitchen?" },
    { href: "/guides/outdoor-kitchen-vent-hood-and-cover-guide", label: "Vent hood and cover guide" },
    { href: "/guides/outdoor-kitchen-electrical-requirements", label: "Outdoor kitchen electrical and GFCI requirements" },
    { href: "/guides/planning-your-outdoor-kitchen-layout", label: "Planning your outdoor kitchen layout" },
  ],
  "outdoor-kitchen-electrical-requirements": [
    { href: "/guides/do-you-need-a-permit-for-an-outdoor-kitchen", label: "Do you need a permit for an outdoor kitchen?" },
    { href: "/guides/outdoor-fridge-for-outdoor-kitchen", label: "Outdoor fridge guide" },
    { href: "/guides/planning-your-outdoor-kitchen-layout", label: "Planning your outdoor kitchen layout" },
  ],
  "outdoor-kitchen-counter-height-and-depth": [
    { href: "/guides/l-shaped-outdoor-kitchen-dimensions", label: "L-shaped outdoor kitchen dimensions" },
    { href: "/guides/u-shaped-outdoor-kitchen-dimensions", label: "U-shaped outdoor kitchen dimensions" },
    { href: "/designs/outdoor-kitchen-island-with-seating", label: "Freestanding island with bar seating" },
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
