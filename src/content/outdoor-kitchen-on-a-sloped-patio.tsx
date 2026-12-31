/**
 * Guide body: Outdoor kitchen on a sloped patio.
 * Added Dec 31, 2026 (Thursday deep-content run).
 * Same three pieces as the other guides:
 *   1) GuideEntry -> GUIDES in src/content/guides.ts
 *   2) GuideBody  -> GUIDE_BODIES in src/content/guideBodies.tsx
 *   3) Body + TOC -> this file
 * Also add the slug to GUIDE_BODY_SLUGS.
 *
 * Helpers PriceRange, CostTable, DesignLink and Sources are copied from
 * src/content/u-shaped-outdoor-kitchen-dimensions.tsx.
 * Dollar figures are read from src/content/prices.json, never typed in.
 * No new CSS: .prose, .cmp, .check, .srcs, and .zones (layout guide) for the plan drawing.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { GuideLink, MaybeCalc } from "@/components/FindBuilder";
import type { GuideBodyProps } from "./guide-links";
import { getDesign } from "./designs";
import prices from "./prices.json";

const NKBA = "https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf";
const NFPA_GRILL = "https://www.nfpa.org/education-and-research/home-fire-safety/grilling";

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
      <p>Read and checked Dec 31, 2026. Product dimensions change by model and year, and local codes differ, so confirm with the maker&apos;s current manual and your building department before you build.</p>
      <ol className="srcs">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ol>
    </>
  );
}

const SRC_NKBA = <>NKBA, <A href={NKBA}>Kitchen Planning Guidelines checklist</A>: seat width, knee space, work aisle, walkway, landing space and prep area. A summary of the indoor guidelines.</>;
const SRC_NFPA = <>NFPA, <A href={NFPA_GRILL}>Grilling safety</A>: grill placement away from the home, railings, eaves and branches.</>;
const SRC_811 = <>811, <A href="https://call811.com/">Call 811 before you dig</A>: having buried utilities marked before digging.</>;
const SRC_PRICES = <>GetOutdoorKitchen, <Link className="link" href="/cost-calculator#sources">sourced price file</Link>: dated retail and manufacturer prices behind each range.</>;


const TREX_OK = "https://trex-outdoorkitchens.com/wp-content/uploads/2025/07/Installation_Guide.pdf";
const KALAMAZOO = "https://kalamazoogourmet.com/trade-resources/installation-guide/";
const NACHI = "https://www.nachi.org/foundation-load-water.htm";
const R1052 = "https://codes.iccsafe.org/s/IRC2021P3/chapter-1-scope-and-administration/IRC2021P3-Pt01-Ch01-SubCh02-SecR105.2";
const TILE = "https://www.tileletter.com/standards-and-methods-ensure-success-for-exterior-tile-installations/";

const SRC_TREX = <>Trex Outdoor Kitchens (Danver), <A href={TREX_OK}>Installation Guide</A>, 2025: checking pitch in both directions, starting at the highest point, leveling cabinets and utility access holes.</>;
const SRC_KALAMAZOO = <>Kalamazoo Outdoor Gourmet, <A href={KALAMAZOO}>Installation Guide</A>: site preparation on sloping surfaces, settling, gas line sizing, exterior outlets and path lighting.</>;
const SRC_NACHI = <>InterNACHI, <A href={NACHI}>Foundation fundamentals: inspecting load paths and water paths</A>: IRC R401.3 grading and drainage around a foundation.</>;
const SRC_R1052 = <>2021 International Residential Code, <A href={R1052}>R105.2 Work exempt from permit</A>: model-code exemption for retaining walls.</>;
const SRC_TILE = <>TileLetter, <A href={TILE}>Standards and methods for exterior tile installations</A>: exterior floor slopes and drainage.</>;

export const SLOPE_TOC = [
  { id: "a", label: "Building on a sloped patio" },
  { id: "measure", label: "Measure the drop" },
  { id: "options", label: "Three ways to build" },
  { id: "water", label: "Where the water goes" },
  { id: "terrace", label: "Sloped yards and retaining walls" },
  { id: "util", label: "Gas, water and power" },
  { id: "terrace-space", label: "Clearances and steps" },
  { id: "cost", label: "What to price" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

function SlopeDrawing() {
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label="Side view, exaggerated, of a level outdoor kitchen counter above a patio that falls from left to right. The kitchen base is shorter on the high left side and taller on the low right side. Water flows downhill away from the house.">
      <rect x="10" y="30" width="62" height="190" fill="#E6DCCD" stroke="#8A7B66" />
      <text x="41" y="125" fontSize="15" textAnchor="middle">House</text>
      <path d="M72 150 L470 215 L470 280 L72 280 Z" fill="#D8CBB4" />
      <path d="M140 72 L400 72 L400 204 L140 161 Z" fill="#F6F1E8" stroke="#8A7B66" strokeWidth="1.5" />
      <rect x="132" y="60" width="276" height="14" fill="#B5A186" stroke="#8A7B66" />
      <text x="270" y="105" fontSize="17" textAnchor="middle">Level counter</text>
      <text x="158" y="145" fontSize="15">High end</text>
      <text x="382" y="190" fontSize="15" textAnchor="end">Taller base</text>
      <line x1="140" y1="161" x2="400" y2="161" stroke="#6B4F35" strokeDasharray="5 4" />
      <text x="270" y="184" fontSize="15" textAnchor="middle">Drop</text>
      <path d="M80 168 L122 175" stroke="#2E6F95" strokeWidth="3" />
      <path d="M408 222 L466 232" stroke="#2E6F95" strokeWidth="3" />
      <path d="M456 224 L468 233 L453 237" fill="none" stroke="#2E6F95" strokeWidth="2" />
      <text x="270" y="255" fontSize="16" textAnchor="middle">Water runs down the patio →</text>
    </svg>
  );
}

export function SlopeGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Can you put an outdoor kitchen on a sloped patio?</h2>
      <p className="big">Yes, if the patio itself is stable and the difference in height is small enough for your cabinets or base to take up. Leave the patio sloping so rain drains away, and make the cabinets and counter level above it. If the drop is too large, level a dedicated pad or build a terrace.</p>
      <p>Kalamazoo Outdoor Gourmet asks for a patio as near to level as drainage permits. Its components have stainless leveling legs, but on a very large kitchen a sloping surface can exceed what those legs adjust, and footings under the equipment may be needed (<A href={KALAMAZOO}>Kalamazoo installation guide</A>).</p>

      <h2 id="measure"><span className="n">02</span>Measure the drop before you choose a layout</h2>
      <ol className="steps">
        <li>Mark the full footprint with tape, including the space where the cook will stand.</li>
        <li>Check the pitch side to side and front to back, and find the highest point. Trex Outdoor Kitchens says to begin at that point and establish a level line above the floor from it (<A href={TREX_OK}>Trex guide</A>).</li>
        <li>Measure down from that level line to the patio at the other corners. The largest difference is the height your base has to make up.</li>
        <li>Compare that difference with the adjustment limits of the cabinets you plan to buy. Record it on the sketch you send for a countertop or cabinet quote.</li>
      </ol>
      <figure className="zones">
        <SlopeDrawing />
        <figcaption>The patio keeps its drainage slope while the counter stays level. The slope in this drawing is exaggerated.</figcaption>
      </figure>
      <p>The table shows calculated drops for two common grades. Use your own measurements for the actual patio.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Run along the slope</th><th>At 2% fall</th><th>At 1/4 in per ft</th></tr></thead>
          <tbody>
            <tr><td>2.5 ft (the depth of a straight run in our designer)</td><td>0.6 in</td><td>0.63 in</td></tr>
            <tr><td>8 ft</td><td>1.92 in</td><td>2 in</td></tr>
            <tr><td>12 ft</td><td>2.88 in</td><td>3 in</td></tr>
            <tr><td>16 ft</td><td>3.84 in</td><td>4 in</td></tr>
          </tbody>
        </table>
      </div>
      <p>If the patio falls in one direction only, running the long side of the kitchen across the slope, rather than up and down it, leaves less height difference along the cabinets. In the table, a 2.5 ft deep run placed that way covers 0.6 to 0.63 in of fall, while a 16 ft run going up and down the slope covers about 4 in. A corner, L-shape or U-shape extends in both directions, so measure every leg.</p>

      <h2 id="options"><span className="n">03</span>Three ways to build on a slope</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Approach</th><th>When it suits</th><th>Check first</th></tr></thead>
          <tbody>
            <tr><td>Adjustable cabinet legs</td><td>A gentle, even pitch within the cabinet maker&apos;s adjustment range</td><td>Level, square and plumb cabinets; ask how the remaining gap under the toe kick will be closed</td></tr>
            <tr><td>A level base or pad for the kitchen</td><td>A larger drop, or a built-in masonry island</td><td>The base carries the island and does not block drainage around it</td></tr>
            <tr><td>A terraced patio</td><td>A sloped yard with no existing patio</td><td>Retaining wall design, drainage behind the wall and permits</td></tr>
          </tbody>
        </table>
      </div>
      <p>Trex requires every cabinet to be level, square and plumb, checked with a level at least 4 ft long; a 6 or 8 ft level is preferred. For its own cabinets, the legs on the low side should not extend over 5.5 in, and cabinets next to a refrigerator or ice maker should be 34.5 in high, so the toe kick fits without modification. Other makers set their own limits. Kalamazoo says never to install on an unstable surface, because the kitchen can settle. For the choice between block, steel stud and kits, see <GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">how outdoor kitchen frames are built</GuideLink>.</p>
      <p>The counter beside a built-in gas grill must be noncombustible. Check the grill manual before you pick a top for a sloped or terraced run.</p>

      <h2 id="water"><span className="n">04</span>Keep water moving away from the house</h2>
      <p>InterNACHI summarizes the residential code rule in IRC R401.3: the ground next to a foundation should fall at least 6 in within the first 10 ft, and impervious surfaces such as concrete within 10 ft of the foundation should slope at least 2 percent away from the building (<A href={NACHI}>InterNACHI</A>). TileLetter likewise says exterior water must flow away from the structure to the edge of the installation, a gutter or a drain, and that water left on tile in a cold climate can freeze and make the system fail (<A href={TILE}>TileLetter</A>).</p>
      <p>Do not flatten the whole patio just to level the kitchen. If a new pad sits across the path water already takes, have the site work include a drain or another route around it. After a rain, or by watching where runoff goes, note any puddles that stay against the proposed footprint. Compare floor choices in <GuideLink slug="outdoor-kitchen-flooring-and-pavers">outdoor kitchen flooring and pavers</GuideLink>.</p>

      <h2 id="terrace"><span className="n">05</span>Sloped yards and retaining walls</h2>
      <p>On a yard that is too steep for the kitchen and its working space, a terrace gives you a level area. Sketch the whole terrace, not just the island: the counter, the cook&apos;s aisle and any seating all need room on it.</p>
      <p>The 2021 model residential code, in R105.2, exempts from a building permit retaining walls not over 4 ft high, measured from the bottom of the footing to the top of the wall, unless they support a surcharge (<A href={R1052}>IRC R105.2</A>). A heavy kitchen or slab above or beside a wall is a reason to ask your building department whether the wall needs design review. Local rules can be stricter, and gas, plumbing and electrical work have their own permit requirements; see <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">outdoor kitchen permit basics</GuideLink>.</p>

      <h2 id="util"><span className="n">06</span>Gas, water and power on a slope</h2>
      <ul className="check">
        <li><i /><b>Before digging:</b> contact <A href="https://call811.com/">811</A> to have buried utilities marked.</li>
        <li><i /><b>Gas:</b> Kalamazoo says gas pipe size depends on the total BTU of all the gas equipment and the length of the gas line. Give a licensed gas fitter the actual route, including any climb, and keep shutoff valves easy to reach.</li>
        <li><i /><b>Sink drain:</b> ask a licensed plumber where wastewater will go before deciding where the sink sits. The choices are explained in <GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">outdoor kitchen plumbing and drainage</GuideLink>. If the drain route is difficult, a drop-in cooler can replace some of what a sink or fridge would do.</li>
        <li><i /><b>Power:</b> Kalamazoo says all exterior outlets must have ground fault interruption. Have a licensed electrician place the circuits, and keep connections out of places where runoff collects.</li>
        <li><i /><b>Cabinet entries:</b> mark gas, water and electrical entry points against the finished level counter, because the distance from the sloping floor to the counter changes along the run.</li>
      </ul>

      <h2 id="terrace-space"><span className="n">07</span>Clearances, steps and lighting</h2>
      <p>Leave a work aisle of 42 in for one cook or 48 in for two, and make walkways at least 36 in wide, following NKBA&apos;s planning checklist. Put steps between levels outside the space directly behind the cook, so nobody carrying hot food steps straight onto them.</p>
      <p>NFPA advises placing a grill well away from the home and deck railings and out from under eaves and overhanging branches. On an upper terrace, check the distance to railings and to anything on the level above. Kalamazoo also recommends lighting all paths to and from the kitchen, including, on a terraced yard, the steps.</p>
      <p>For a single straight run that can follow the level direction of a terrace, start from <DesignLink slug="southwestern-outdoor-kitchen">Sunset Mesa Taco Cantina</DesignLink>, a 16 ft southwestern kitchen.</p>

      <h2 id="cost"><span className="n">08</span>What to price</h2>
      <p>Price the kitchen itself in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>, and get separate quotes for grading, pads, retaining walls and drainage. These planning ranges are for kitchen parts only.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "The grill only." },
        { id: "cmu-block", material: true, note: "Block for a kitchen core; site work not included." },
        { id: "drop-in-cooler", note: "Cold storage without a water line or drain." },
        { id: "lighting", note: "Task lighting at the kitchen." },
      ]} />
      <p>Grading, excavation, a new level pad, retaining walls and drainage: Get a quote.</p>

      <h2 id="faq"><span className="n">09</span>Sloped patio questions</h2>
      <h3>Can you build an outdoor kitchen on a sloped yard?</h3>
      <p>Yes. A mild slope can be taken up by adjustable cabinets or a level base. A steeper yard usually needs a terrace or another designed foundation, planned with drainage in mind.</p>
      <h3>Should an outdoor kitchen patio be perfectly level?</h3>
      <p>No. The floor needs to drain. The cabinets and counter above it should be level.</p>
      <h3>Which way should an outdoor kitchen face on a slope?</h3>
      <p>Where the site allows, run the longest counter along the direction with the least fall. That reduces the difference in height between the two ends.</p>

      <p className="small muted">This guide was drafted with AI assistance and checked against the linked sources. Combining code summaries, maker instructions and simple measurements helps you plan a sloped site before you build.</p>
      <Sources items={[SRC_KALAMAZOO, SRC_TREX, SRC_NACHI, SRC_TILE, SRC_R1052, SRC_NKBA, SRC_NFPA, SRC_811, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}
