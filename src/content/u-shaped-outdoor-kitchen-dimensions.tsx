/**
 * Guide body: U-shaped outdoor kitchen dimensions and clearances.
 * Added Dec 24, 2026 (Thursday deep-content run).
 * Same three pieces as the other guides:
 *   1) GuideEntry -> GUIDES in src/content/guides.ts
 *   2) GuideBody  -> GUIDE_BODIES in src/content/guideBodies.tsx
 *   3) Body + TOC -> this file
 * Also add the slug to GUIDE_BODY_SLUGS.
 *
 * Helpers PriceRange, CostTable, DesignLink, Sources and the SRC_* constants are copied from
 * src/content/what-fits-in-a-14-ft-outdoor-kitchen.tsx, which copied them from batch-guides-1222.tsx.
 * Dollar figures are read from src/content/prices.json, never typed in.
 * Links to /designs/outdoor-kitchen-island-with-seating render only once that design is published (DesignLink guard).
 * No new CSS: .prose, .steps, .cmp, .check, .srcs, and .zones (layout guide) for the plan drawing.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { GuideLink, MaybeCalc } from "@/components/FindBuilder";
import type { GuideBodyProps } from "./guide-links";
import { getDesign } from "./designs";
import prices from "./prices.json";

const NKBA = "https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf";
const DANVER = "https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf";
const BLUESKY = "https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets";
const NAPOLEON = "https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html";

type PriceItem = { label: string; low: number; high: number; unit?: string; method: string; checkedAt: string; source: string };
type PriceShape = { items: Record<string, PriceItem>; materials: Record<string, PriceItem> };
const P = prices as unknown as PriceShape;
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} rel="noopener noreferrer">
      {children}
    </a>
  );
}

/** Sourced range from prices.json, or "Get a quote" when the item has no sourced price. */
function PriceRange({ id, material = false }: { id: string; material?: boolean }) {
  const p = material ? P.materials[id] : P.items[id];
  if (!p) return <>Get a quote</>;
  return (
    <>
      {usd(p.low)} to {usd(p.high)}
      {p.unit ? " " + p.unit : ""} <span className="muted">({p.method}; {p.source}; checked {p.checkedAt})</span>
    </>
  );
}

function CostTable({ rows }: { rows: { id: string; material?: boolean; note: string }[] }) {
  return (
    <div className="cmp-wrap">
      <table className="cmp">
        <thead>
          <tr><th>Item</th><th>Sourced range</th><th>What it covers</th></tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const p = r.material ? P.materials[r.id] : P.items[r.id];
            return (
              <tr key={r.id}>
                <td>{p?.label ?? r.id}</td>
                <td><PriceRange id={r.id} material={r.material} /></td>
                <td>{r.note}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Link to a curated design, only while that design is published. */
function DesignLink({ slug, children }: { slug: string; children?: ReactNode }) {
  const d = getDesign(slug);
  if (!d) return <>{children ?? slug}</>;
  return (
    <Link className="link" href={"/designs/" + slug}>
      {children ?? d.title}
    </Link>
  );
}

function Sources({ items }: { items: ReactNode[] }) {
  return (
    <>
      <h2 id="sources"><span className="n">S</span>Sources</h2>
      <p>Read from the documents already cited on this site, and checked again Dec 24, 2026. Product dimensions change by model and year, and local codes differ, so confirm with the maker&apos;s current manual and your building department before you build.</p>
      <ol className="srcs">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ol>
    </>
  );
}

const SRC_NKBA = <>NKBA, <A href={NKBA}>Kitchen Planning Guidelines checklist</A>: seat width, knee space, work aisle, walkway, landing space and prep area. A summary of the indoor guidelines.</>;
const SRC_DANVER = <>Danver, <A href={DANVER}>Product Specifications</A>: cabinet widths, heights and depths.</>;
const SRC_BLUESKY = <>Blue Sky Outdoor Living, <A href={BLUESKY}>Specifications for outdoor kitchen cabinets</A>: cabinet widths and depths.</>;
const SRC_NAPOLEON = <>Napoleon, <A href={NAPOLEON}>Prestige Pro 665 built-in manual</A>, page 18: grill opening, ventilation openings, noncombustible enclosure.</>;
const SRC_PRICES = <>GetOutdoorKitchen, <Link className="link" href="/cost-calculator#sources">sourced price file</Link>: dated retail and manufacturer prices behind each range.</>;


/* ------------------------------------------------------------------ U-shaped dimensions */

export const U_SHAPE_TOC = [
  { id: "a", label: "U-shaped dimensions" },
  { id: "plan", label: "A 22 ft U, drawn" },
  { id: "split", label: "How linear feet split" },
  { id: "aisle", label: "The aisle between the legs" },
  { id: "fits", label: "What fits on each leg" },
  { id: "bar", label: "Bar seating and corners" },
  { id: "compare", label: "U vs L vs galley" },
  { id: "util", label: "Utilities and clearances" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

/**
 * Plan drawing of the homepage designer's 22 ft U-shape. Geometry from src/lib/designer/engine.js:
 * back run m = ft x 0.42 = 9.24 ft; side legs = (ft - m + 5) / 2 = 8.88 ft; counter depth 2.5 ft;
 * gap between the legs = m - 5 = 4.24 ft (about 51 in). 1 ft = 26 px.
 */
function UPlan() {
  const s = 26;
  const x = 118, y = 44;
  const back = 9.24, side = 8.88, d = 2.5;
  return (
    <svg viewBox="0 0 480 356" role="img" aria-label="Top view of a U-shaped outdoor kitchen of 22 linear ft: back run about 9.2 ft with grill and side burner, left leg about 8.9 ft with sink and trash pull-out, right leg about 8.9 ft with fridge and storage, a gap of about 51 in between the legs, and bar seats on the outside of both legs">
      <text x={x} y={24} fontSize={16} fontWeight={650}>U-shaped · 22 linear ft · open end at the top</text>
      {/* left leg */}
      <rect x={x} y={y} width={d * s} height={side * s} fill="#F6F1E8" stroke="#8A7B66" strokeWidth={1.5} />
      <text x={x + (d * s) / 2} y={y + 2.6 * s} fontSize={13} textAnchor="middle">Sink</text>
      <text x={x + (d * s) / 2} y={y + 4.6 * s} fontSize={13} textAnchor="middle">Trash</text>
      {/* right leg */}
      <rect x={x + (back - d) * s} y={y} width={d * s} height={side * s} fill="#F6F1E8" stroke="#8A7B66" strokeWidth={1.5} />
      <text x={x + (back - d / 2) * s} y={y + 2.6 * s} fontSize={13} textAnchor="middle">Fridge</text>
      <text x={x + (back - d / 2) * s} y={y + 4.6 * s} fontSize={13} textAnchor="middle">Storage</text>
      {/* back run */}
      <rect x={x} y={y + (side - d) * s} width={back * s} height={d * s} fill="#E8D9C4" stroke="#8A7B66" strokeWidth={1.5} />
      <text x={x + (back / 2) * s} y={y + (side - d / 2) * s - 2} fontSize={13} textAnchor="middle">36 in gas grill + side burner</text>
      {/* aisle */}
      <rect x={x + d * s + 3} y={y + 4} width={(back - 2 * d) * s - 6} height={(side - d) * s - 8} fill="none" stroke="#8A7B66" strokeDasharray="5 4" />
      <text x={x + (back / 2) * s} y={y + 2.4 * s} fontSize={13} textAnchor="middle">Gap ≈ 51 in</text>
      <text x={x + (back / 2) * s} y={y + 2.4 * s + 16} fontSize={12} textAnchor="middle">NKBA work aisle:</text>
      <text x={x + (back / 2) * s} y={y + 2.4 * s + 30} fontSize={12} textAnchor="middle">42 in one cook,</text>
      <text x={x + (back / 2) * s} y={y + 2.4 * s + 44} fontSize={12} textAnchor="middle">48 in two</text>
      {/* leg labels */}
      <text x={x - 12} y={y + (side / 2) * s} fontSize={13} textAnchor="middle" transform={"rotate(-90 " + (x - 12) + " " + (y + (side / 2) * s) + ")"}>Left leg ≈ 8.9 ft</text>
      <text x={x + back * s + 14} y={y + (side / 2) * s} fontSize={13} textAnchor="middle" transform={"rotate(90 " + (x + back * s + 14) + " " + (y + (side / 2) * s) + ")"}>Right leg ≈ 8.9 ft</text>
      <text x={x + (back / 2) * s} y={y + side * s + 20} fontSize={13} textAnchor="middle">Back run ≈ 9.2 ft (outside width of the U)</text>
      {/* bar seats */}
      {[1.4, 3.2].map((f) => (
        <circle key={"l" + f} cx={x + back * s + 40} cy={y + f * s} r={11} fill="#E8D9C4" stroke="#8A7B66" />
      ))}
      {[1.4, 3.2].map((f) => (
        <circle key={"r" + f} cx={x - 40} cy={y + f * s} r={11} fill="#E8D9C4" stroke="#8A7B66" />
      ))}
      <text x={x + back * s + 34} y={y + 4.8 * s} fontSize={12}>Bar seats</text>
      <text x={x + back * s + 34} y={y + 4.8 * s + 14} fontSize={12}>outside</text>
      <text x={6} y={y + 2.3 * s} fontSize={12}>Bar seats</text>
      <text x={6} y={y + 2.3 * s + 14} fontSize={12}>outside</text>
      <text x={16} y={332} fontSize={12}>Lengths are the homepage designer&apos;s split of 22 linear ft</text>
      <text x={16} y={348} fontSize={12}>(corners counted once). Draw yours from your cabinet widths.</text>
    </svg>
  );
}

export function UShapeGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What dimensions does a U-shaped outdoor kitchen need?</h2>
      <p className="big">A U-shaped outdoor kitchen is three runs: a back run and two side legs, with the cook standing inside. Four numbers set its size: the total linear footage, how that footage splits across the three runs, the counter depth, and the gap between the two side legs, which is the cook&apos;s work aisle. NKBA&apos;s checklist asks for a work aisle of 42 in for one cook and 48 in for two, so the gap usually decides whether a U-shape works at all.</p>
      <p>The homepage designer splits a U-shape&apos;s linear footage into a back run of 42% of the total and two equal side legs, counting each shared corner once. At 22 linear ft that draws a back run of about 9.2 ft and side legs of about 8.9 ft, with a gap of about 4.2 ft (about 51 in) between the legs. Use those numbers to picture the shape, then draw your own from your cabinet widths. To compare this shape with other sizes, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>

      <h2 id="plan"><span className="n">02</span>A 22 ft U-shaped outdoor kitchen, drawn</h2>
      <figure className="zones">
        <UPlan />
        <figcaption>A 22 linear ft U-shape in the homepage designer: grill and side burner on the back run, sink and trash pull-out on the left leg, fridge and storage on the right leg, and bar seats on the outside of the legs. Lengths are the designer&apos;s split, to scale.</figcaption>
      </figure>

      <h2 id="split"><span className="n">03</span>How linear feet split across the three runs</h2>
      <p>In the designer, the back run is 0.42 × the linear footage, and each side leg is (linear footage − back run + 5 ft) ÷ 2, because the 2.5 ft counter depth of each leg adds to the outside length. The gap between the legs is the back run minus 5 ft. These are the designer&apos;s proportions, not a rule for your build.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Linear ft</th><th>Back run</th><th>Each side leg</th><th>Gap between the legs</th><th>Work aisle check (NKBA)</th></tr></thead>
          <tbody>
            <tr><td>18 ft</td><td>≈ 7.6 ft</td><td>≈ 7.7 ft</td><td>≈ 31 in</td><td>Too tight: below 42 in</td></tr>
            <tr><td>20 ft</td><td>≈ 8.4 ft</td><td>≈ 8.3 ft</td><td>≈ 41 in</td><td>Just under 42 in</td></tr>
            <tr><td>21 ft</td><td>≈ 8.8 ft</td><td>≈ 8.6 ft</td><td>≈ 46 in</td><td>One cook (42 in), not two (48 in)</td></tr>
            <tr><td>22 ft</td><td>≈ 9.2 ft</td><td>≈ 8.9 ft</td><td>≈ 51 in</td><td>One or two cooks</td></tr>
            <tr><td>24 ft</td><td>≈ 10.1 ft</td><td>≈ 9.5 ft</td><td>≈ 61 in</td><td>One or two cooks, room to pass</td></tr>
          </tbody>
        </table>
      </div>
      <p>The outside footprint follows from the same split: at 22 ft the U is about 9.2 ft wide and 8.9 ft deep, before the walkways and any bar seating around the outside. Add NKBA&apos;s walkway of at least 36 in on each open side, and more behind stools.</p>

      <h2 id="aisle"><span className="n">04</span>The aisle between the legs</h2>
      <p>The gap between the two side legs is where the cook stands, turns and opens appliance doors. NKBA&apos;s checklist asks for 42 in for one cook and 48 in for two. The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> works this out with cabinet depth: with 26 in cabinets (Blue Sky) on both sides, the U needs 26 + 42 + 26 = 94 in across the outside for one cook, or 100 in for two. That is our arithmetic from the published figures.</p>
      <ul className="check">
        <li><i />Measure the gap between the inside faces of the legs, not the outside of the U.</li>
        <li><i />Allow for open grill lids, drawers and fridge doors that swing into the aisle; check each manual.</li>
        <li><i />If the gap is under 42 in, lengthen the back run, drop a leg to make an L-shape, or move to a straight run.</li>
      </ul>

      <h2 id="fits"><span className="n">05</span>What fits on each leg</h2>
      <p>Each leg has to hold its appliances plus landing space. NKBA asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to the grill manual), and a prep section at least 36 in wide next to a sink. A built-in grill needs an opening wider than its grate: Napoleon&apos;s Prestige Pro 665 needs a grill opening 38 in wide (<A href={NAPOLEON}>manual</A>).</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Run</th><th>Typical job</th><th>Watch for</th></tr></thead>
          <tbody>
            <tr><td>Back run</td><td>The grill, with landing counter on both sides</td><td>Smoke and heat behind the cook; check clearances to any wall or cover (<GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>)</td></tr>
            <tr><td>One side leg</td><td>Sink and prep, trash pull-out</td><td>Prep section of at least 36 in beside the sink (NKBA); water and drain</td></tr>
            <tr><td>Other side leg</td><td>Outdoor fridge, storage, drinks</td><td>Fridge ventilation from its manual and a GFCI outlet (<GuideLink slug="outdoor-fridge-for-outdoor-kitchen">outdoor fridge guide</GuideLink>)</td></tr>
            <tr><td>Corners</td><td>Shared counter, often a corner cabinet</td><td>Hard to reach; do not put a grill or sink in a corner. Blue Sky lists a 52 in corner cabinet</td></tr>
          </tbody>
        </table>
      </div>
      <p>A second cooker, such as a side burner, griddle or pizza oven, usually goes on the back run or a side leg beside the grill&apos;s landing space. For how a single run adds up, compare <GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">what fits in a 16 ft outdoor kitchen</GuideLink>.</p>

      <h2 id="bar"><span className="n">06</span>Bar seating, overhangs and corners</h2>
      <p>In a U-shape, guests usually sit on the outside of the legs or behind the back run, facing away from the cook&apos;s aisle. NKBA gives 24 in of width per seat and knee space under the overhang: 12 in at a 42 in bar, 15 in at 36 in and 18 in at 30 in. Behind the seats it asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway. The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions guide</GuideLink> lists these figures with sources.</p>
      <p>Corners take counter but are awkward to use. Danver builds cabinets in 3 in width steps from 9 in, so corners and fillers can be planned in small steps. Count each shared corner once when you add up linear feet, the way the designer does. For the same corner math on two legs, see <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped outdoor kitchen dimensions</GuideLink>.</p>

      <h2 id="compare"><span className="n">07</span>U-shaped vs L-shaped vs galley</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Shape</th><th>Counter</th><th>Space it needs</th><th>Best for</th></tr></thead>
          <tbody>
            <tr><td>L-shaped</td><td>Two legs and one corner</td><td>A corner of the patio; open on two sides</td><td>Corners, and guests on the outside of the return</td></tr>
            <tr><td>U-shaped</td><td>Three runs and two corners</td><td>A gap between the legs of 42 in or more, plus walkways outside</td><td>Serious cooks who want everything within a step or two</td></tr>
            <tr><td>Galley</td><td>Two parallel runs</td><td>The same 42 or 48 in aisle between the runs</td><td>A cook wall plus a serving run, with guests kept out of the aisle</td></tr>
          </tbody>
        </table>
      </div>
      <p>The <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped dimensions guide</GuideLink> compares 8x8, 10x8 and 12x8 ft L-shapes and explains when to move up to a U or galley. To compare a straight run with an L-shape first, see <GuideLink slug="straight-vs-l-shaped-outdoor-kitchen">straight vs L-shaped outdoor kitchen</GuideLink>. If you prefer a kitchen that is open at both ends, see <GuideLink slug="galley-outdoor-kitchen-dimensions">how much patio two parallel runs need</GuideLink>.</p>

      <h2 id="util"><span className="n">08</span>Utilities and clearances checklist</h2>
      <ul className="check">
        <li><i />Gas for the grill and any second gas cooker, sized for all of them (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>)</li>
        <li><i />Water supply and a drain for the sink (<GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing and sink guide</GuideLink>)</li>
        <li><i />GFCI-protected outlets for the fridge and any lighting (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>)</li>
        <li><i />Routes under the slab planned before it is poured, because a U wraps around the cook on three sides</li>
        <li><i />Permits for gas, power, water or a roof, checked with your building department (<GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">permit guide</GuideLink>)</li>
        <li><i />A vent hood if the U sits under a solid cover (<GuideLink slug="outdoor-kitchen-vent-hood-and-cover-guide">vent hood and cover guide</GuideLink>)</li>
      </ul>

      <h2 id="designs"><span className="n">09</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="u-shaped-outdoor-kitchen-with-bar" />: a 22 linear ft U with a bar, grill, side burner, sink and fridge.</li>
        <li><DesignLink slug="galley-two-wall-chef-outdoor-kitchen" />: two parallel runs with a chef&apos;s aisle.</li>
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: an L-shape with bar seating, if the gap for a U is too tight.</li>
        <li><DesignLink slug="outdoor-kitchen-island-with-seating">Gather-Round Island Bar</DesignLink>: a freestanding island with seating on the guest side.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link>, choose the U-shape and change the linear footage to see the gap between the legs, see <Link className="link" href="/designs">all kitchen designs</Link>, or price a U-shaped plan in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">10</span>What the parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Planning ranges, not quotes.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "Main cooker on the back run." },
        { id: "side-burner", note: "Second cooker, if you add one." },
        { id: "sink-and-faucet", note: "Prep and cleanup leg." },
        { id: "outdoor-refrigerator", note: "Cold storage on a side leg." },
        { id: "trash-pull-out", note: "Cleanup." },
        { id: "storage-drawers-and-doors", note: "Storage." },
        { id: "dining-set-and-bar-stools", note: "Seating, if you add a bar." },
        { id: "cmu-block", material: true, note: "Block core, if you build in concrete block." },
      ]} />
      <p>Structure finishes, countertop, and gas line and plumbing installation depend on your site, so those parts are marked “Get a quote” in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> breakdown.</p>

      <h2 id="faq"><span className="n">11</span>U-shaped outdoor kitchen questions</h2>
      <h3>What are typical U-shaped outdoor kitchen dimensions?</h3>
      <p>There is no single standard. The size that matters is the gap between the legs: NKBA asks for 42 in for one cook and 48 in for two. In the homepage designer, a U-shape reaches about 42 in between the legs at about 21 linear ft, and about 51 in at 22 linear ft.</p>
      <h3>Can a small patio fit a U-shaped outdoor kitchen?</h3>
      <p>Often an L-shape fits better. A U-shape splits its length across three runs, so a short total leaves a narrow gap between the legs: in the designer, 18 linear ft leaves about 31 in.</p>
      <h3>How wide should the opening of a U-shaped outdoor kitchen be?</h3>
      <p>Wide enough for the cook to work: 42 in for one cook and 48 in for two (NKBA), measured between the inside faces of the legs, with room for open doors and drawers.</p>
      <h3>Where does bar seating go on a U-shaped outdoor kitchen?</h3>
      <p>Usually on the outside faces, so guests are not standing in the cook&apos;s aisle. Allow 24 in of width per seat and 32 to 44 in behind the seats (NKBA).</p>

      <p className="small muted">This guide was drafted with AI assistance and checked against the linked sources. Dimensions come from the maker manuals and planning guidelines cited below.</p>

      <Sources items={[SRC_NKBA, SRC_DANVER, SRC_BLUESKY, SRC_NAPOLEON, SRC_PRICES]} />

      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}
