/**
 * Guide body: What fits in a 14 ft outdoor kitchen.
 * Added Dec 22, 2026 (follow-up to the Dec 22 batch, #33).
 * Same three pieces as the other guides:
 *   1) GuideEntry -> GUIDES in src/content/guides.ts (entry text in what-fits-in-a-14-ft-outdoor-kitchen.links.md, "Wiring")
 *   2) GuideBody  -> GUIDE_BODIES in src/content/guideBodies.tsx
 *   3) Body + TOC -> this file
 * Also add the slug to GUIDE_BODY_SLUGS.
 *
 * Helpers PriceRange, CostTable, DesignLink, Sources and the SRC_* constants are copied from
 * src/content/batch-guides-1222.tsx.
 * Dollar figures are read from src/content/prices.json, never typed in.
 * Links to /designs/u-shaped-outdoor-kitchen-with-bar render only once that design is published (DesignLink guard),
 * so this guide can ship before or with the curated design.
 * No new CSS: .prose, .steps, .cmp, .check, .srcs, and .zones (layout guide) for the plan drawings.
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
      <p>Read from the documents already cited on this site, and checked again Dec 22, 2026. Product dimensions change by model and year, and local codes differ, so confirm with the maker&apos;s current manual and your building department before you build.</p>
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

/* ------------------------------------------------------------------ 14 ft */

export const FIT_14_TOC = [
  { id: "a", label: "What fits in 14 ft" },
  { id: "plan", label: "Three ways to use 14 ft" },
  { id: "add", label: "Add up the parts" },
  { id: "shape", label: "Straight vs L-shaped" },
  { id: "util", label: "Utilities and clearances" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

/** Plan drawings. Block widths are the homepage designer's preview widths, drawn to scale along a 14 ft run; real widths come from each manual. */
function StraightPlan() {
  // 1 ft = 40 px. Run 14 ft = 560 px. Preview widths: 36 in grill 3.3 ft, griddle 2.8 ft, sink 2 ft, fridge 2 ft.
  const x0 = 40, s = 40;
  const blocks = [
    { label: "36 in gas grill", w: 3.3, fill: "#E8D9C4" },
    { label: "Landing", w: 1.4, fill: "#F6F1E8" },
    { label: "Flat-top griddle", w: 2.8, fill: "#E8D9C4" },
    { label: "Prep / landing", w: 1.5, fill: "#F6F1E8" },
    { label: "Sink", w: 2.0, fill: "#D6E2EA" },
    { label: "Prep", w: 1.0, fill: "#F6F1E8" },
    { label: "Outdoor fridge", w: 2.0, fill: "#D6E2EA" },
  ];
  let x = x0;
  return (
    <svg viewBox="0 0 640 170" role="img" aria-label="Top view of a 14 ft straight outdoor kitchen: 36 in gas grill, landing counter, flat-top griddle, prep counter, sink, prep counter and outdoor fridge, with a 36 in walkway in front">
      <text x={x0} y={22} fontSize={14} fontWeight={650}>Straight · 14 ft (168 in)</text>
      {blocks.map((b) => {
        const bx = x;
        x += b.w * s;
        return (
          <g key={b.label}>
            <rect x={bx} y={36} width={b.w * s} height={56} fill={b.fill} stroke="#8A7B66" strokeWidth={1.5} />
            <text x={bx + (b.w * s) / 2} y={68} fontSize={11} textAnchor="middle">{b.label}</text>
          </g>
        );
      })}
      <rect x={x0} y={96} width={14 * s} height={48} fill="none" stroke="#8A7B66" strokeDasharray="5 4" />
      <text x={x0 + 7 * s} y={124} fontSize={12} textAnchor="middle">Walkway in front: at least 36 in (NKBA)</text>
    </svg>
  );
}

function LPlan() {
  // Designer split for an L-shape of 14 linear ft: main leg 7.7 ft, return leg 8.8 ft (outside lengths, corner shared).
  const s = 30;
  return (
    <svg viewBox="0 0 640 346" role="img" aria-label="Top view of a 14 linear ft L-shaped outdoor kitchen: main leg about 7.7 ft with grill and side burner, return leg about 8.8 ft with sink, fridge and storage, bar seating on the guest side of the return leg">
      <text x={44} y={22} fontSize={14} fontWeight={650}>L-shaped · 14 linear ft</text>
      <g transform="translate(14 0)">
      {/* return leg, vertical, outside length 8.8 ft, depth 2.5 ft */}
      <rect x={30} y={40} width={2.5 * s} height={8.8 * s} fill="#F6F1E8" stroke="#8A7B66" strokeWidth={1.5} />
      <text x={30 + 1.25 * s} y={40 + 2.2 * s} fontSize={11} textAnchor="middle">Sink</text>
      <text x={30 + 1.25 * s} y={40 + 4.6 * s} fontSize={11} textAnchor="middle">Fridge</text>
      <text x={30 + 1.25 * s} y={40 + 5.9 * s} fontSize={11} textAnchor="middle">Storage</text>
      <text x={12} y={40 + 4.4 * s} fontSize={11} textAnchor="middle" transform={"rotate(-90 12 " + (40 + 4.4 * s) + ")"}>Return / bar leg ≈ 8.8 ft</text>
      {/* main leg, horizontal, outside length 7.7 ft */}
      <rect x={30} y={40 + (8.8 - 2.5) * s} width={7.7 * s} height={2.5 * s} fill="#F6F1E8" stroke="#8A7B66" strokeWidth={1.5} />
      <text x={30 + 4.0 * s} y={40 + (8.8 - 2.5) * s + 36} fontSize={11} textAnchor="middle">36 in gas grill</text>
      <text x={30 + 6.55 * s} y={40 + (8.8 - 2.5) * s + 56} fontSize={10} textAnchor="middle">Side burner</text>
      <text x={30 + 4.6 * s} y={40 + 8.8 * s + 18} fontSize={11} textAnchor="middle">Main leg ≈ 7.7 ft</text>
      {/* bar seats on the guest side of the return leg */}
      {[1.6, 3.6, 5.6].map((f) => (
        <circle key={f} cx={30 + 2.5 * s + 22} cy={40 + f * s} r={11} fill="#E8D9C4" stroke="#8A7B66" />
      ))}
      <text x={30 + 2.5 * s + 44} y={40 + 3.6 * s + 4} fontSize={11}>Bar seats on the guest side</text>
      <text x={30 + 2.5 * s + 44} y={40 + 3.6 * s + 22} fontSize={11}>24 in of width per seat (NKBA)</text>
      </g>
      <text x={30} y={340} fontSize={11}>Leg lengths are how the homepage designer splits 14 linear ft (corner counted once). Draw yours from your cabinet widths.</text>
    </svg>
  );
}

export function Fit14GuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What fits in a 14 ft outdoor kitchen?</h2>
      <p className="big">A 14 ft straight run is 168 in of counter. That is usually enough for a built-in grill, a second cooker such as a flat-top griddle or side burner, a sink and an outdoor fridge, with landing and prep counter between them. As an L-shape, the same 14 linear ft can put the cooking on one leg and the sink, fridge and bar seating on the other.</p>
      <p>Compared with <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">12 ft</GuideLink>, the extra 2 ft (24 in) is what makes a sink plus a second cooker realistic without squeezing the landing space beside each hot appliance. The exact fit still depends on your appliances: a built-in grill needs an opening wider than its cooking grate, and Napoleon&apos;s Prestige Pro 665, for example, needs a grill opening 38 in wide (<A href={NAPOLEON}>manual</A>). Start from the openings in your manuals, not the marketing sizes. To compare this length with other runs, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>. For a 14 ft farmhouse run, see <Link className="link" href="/designs/modern-farmhouse-outdoor-kitchen">a modern farmhouse outdoor kitchen</Link>.</p>

      <h2 id="plan"><span className="n">02</span>Three ways to use 14 ft</h2>
      <figure className="zones plan14">
        <StraightPlan />
        <figcaption>One straight 14 ft run: grill and griddle grouped as the hot zone, then prep counter, sink and fridge. Blocks are drawn with the homepage designer&apos;s preview widths, to scale; your manuals give the real openings.</figcaption>
      </figure>
      <figure className="zones plan14">
        <LPlan />
        <figcaption>The same 14 linear ft as an L-shape, with cooking on the main leg and sink, fridge, storage and bar seating on the return leg.</figcaption>
      </figure>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Layout</th><th>Typical mix at 14 ft</th><th>Best for</th></tr></thead>
          <tbody>
            <tr><td>Straight, cooking focused</td><td>Grill, second cooker (griddle, side burner or pizza oven), sink, fridge, landing space</td><td>One long wall or patio edge, cooks who want everything in reach</td></tr>
            <tr><td>Straight with bar seating</td><td>Grill, sink or fridge, storage, bar overhang on the guest side</td><td>Hosts who want guests at the counter without turning a corner</td></tr>
            <tr><td>L-shaped with bar</td><td>Grill and side burner on the main leg; sink, fridge, storage and bar seats on the return leg</td><td>Corners, and keeping guests away from the hot zone</td></tr>
          </tbody>
        </table>
      </div>

      <h2 id="add"><span className="n">03</span>Add up the parts</h2>
      <p>The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter dimensions guide</GuideLink> explains that a run length is the sum of its cabinets. For a first estimate of a 14 ft run, add:</p>
      <ol className="steps">
        <li><b>The grill opening</b>, from the grill&apos;s manual.</li>
        <li><b>Landing counter beside each hot appliance.</b> NKBA&apos;s checklist asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other. Those figures are for indoor cooktops, so for a grill or griddle defer to its manual.</li>
        <li><b>The second cooker</b>, if you want one, with its own landing space.</li>
        <li><b>A sink and its prep section.</b> NKBA asks for a continuous prep section at least 36 in wide next to a sink.</li>
        <li><b>An outdoor fridge or other cold storage</b>, sized by its manual, with the ventilation the manual asks for.</li>
        <li><b>End walls, fillers and corner cabinets</b>, which take some of the 168 in. Danver builds cabinets in 3 in width steps from 9 in, and Blue Sky lists a 52 in corner cabinet.</li>
      </ol>
      <p>If the sum runs past 168 in, drop the second cooker, move to an L-shape where a corner adds counter on the return leg, or look at a longer run.</p>

      <h2 id="shape"><span className="n">04</span>14 ft straight vs 14 ft L-shaped</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Shape</th><th>How it works</th><th>Watch for</th></tr></thead>
          <tbody>
            <tr><td>Straight</td><td>Everything in one line; the longest continuous counter for prep</td><td>The cook walks along the run; keep landing space beside each hot appliance</td></tr>
            <tr><td>L-shaped</td><td>Cooking on one leg, sink, fridge and seating on the other</td><td>Keep the inside corner reachable; walkway of at least 36 in along the open sides (NKBA)</td></tr>
          </tbody>
        </table>
      </div>
      <p>For bar seating, NKBA gives 24 in of width for each seat and asks for knee space under the overhang: 12 in at a 42 in bar, 15 in at 36 in and 18 in at 30 in. Behind the seats, it asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway. The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> compares all five layouts, including the U-shape, which needs more linear footage and floor space for its aisle.</p>

      <h2 id="util"><span className="n">05</span>Utilities and clearances checklist</h2>
      <ul className="check">
        <li><i />Gas for the grill and any second gas cooker, with the line sized for all of them (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>)</li>
        <li><i />Water supply and a drain plan for the sink, or a no-plumbing ice bin instead (<GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing and sink guide</GuideLink>)</li>
        <li><i />A GFCI-protected outdoor outlet for the fridge (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>)</li>
        <li><i />Grill clearances to siding, railings and anything else that can burn, from the grill&apos;s manual (<GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>)</li>
        <li><i />Walkway in front of the run: NKBA asks for at least 36 in; work aisle of 42 in for one cook and 48 in for two</li>
        <li><i />Deck framing checked if the island sits on a deck (<GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink>)</li>
      </ul>

      <h2 id="designs"><span className="n">06</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: L-shaped, grill and side burner on one leg, sink, fridge and bar seating on the other.</li>
        <li><DesignLink slug="pitmaster-smoker-and-griddle-station" />: a longer straight cooking wall with a kamado, flat-top griddle and grill.</li>
        <li><DesignLink slug="u-shaped-outdoor-kitchen-with-bar">Horseshoe Host&apos;s U-Shaped Bar</DesignLink>: a U-shaped bar for larger patios, if you have the floor space.</li>
        <li><DesignLink slug="wood-fired-pizza-oven-patio" />: a 12 ft straight run with a wood-fired pizza oven and grill.</li>
        <li><DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />: L-shaped poolside grill and cocktail bar, starting from a 14 x 8 ft footprint.</li>
        <li><Link className="link" href="/designs/pellet-grill-and-griddle-outdoor-kitchen">an outdoor kitchen with a pellet grill and griddle</Link>: slow smoking and griddle cooking in one layout.</li>
      </ul>
      <p>Going bigger? See <GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">what fits in a 16 ft outdoor kitchen</GuideLink>. Open the <Link className="link" href="/#designer">kitchen designer</Link>, set the run to 14 ft and move the blocks to see what fits, see <Link className="link" href="/designs">all kitchen designs</Link>, or price a 14 ft plan in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">07</span>What the parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Planning ranges, not quotes.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "The grill only." },
        { id: "flat-top-plancha", note: "Griddle." },
        { id: "side-burner", note: "Side burner." },
        { id: "sink-and-faucet", note: "Sink with faucet; plumbing is separate." },
        { id: "outdoor-refrigerator", note: "Needs a GFCI-protected outlet." },
        { id: "storage-drawers-and-doors", note: "Storage." },
        { id: "dining-set-and-bar-stools", note: "Seating, if you add a bar." },
      ]} />
      <p>Structure, finishes, countertop, and gas line and plumbing installation depend on your site, so those parts are marked “Get a quote” in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> breakdown.</p>

      <h2 id="faq"><span className="n">08</span>14 ft outdoor kitchen questions</h2>
      <h3>Can a 14 ft outdoor kitchen fit a grill, a griddle, a sink and a fridge?</h3>
      <p>Usually, on a straight run, if each hot appliance keeps its landing space and the sink keeps a prep section. Lay out the openings from the manuals first, then fill the gaps with prep and storage.</p>
      <h3>Is 14 ft enough for a U-shaped outdoor kitchen?</h3>
      <p>Usually not comfortably. A U-shape splits its length across three legs, and the gap between the two side legs has to hold a work aisle: NKBA asks for 42 in for one cook and 48 in for two. With less footage the gap gets tight, which is why U-shapes usually need more linear footage and more floor space.</p>
      <h3>What is a good size for an outdoor kitchen?</h3>
      <p>It depends on what you cook and how many people you host. Compare <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">8 ft</GuideLink>, <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">10 ft</GuideLink>, <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">12 ft</GuideLink> and 14 ft, and add up the parts above for your own appliance list.</p>

      <p className="small muted">This guide was drafted with AI assistance and checked against the linked sources. Dimensions come from the maker manuals and planning guidelines cited below.</p>

      <Sources items={[SRC_NAPOLEON, SRC_NKBA, SRC_DANVER, SRC_BLUESKY, SRC_PRICES]} />

      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}
