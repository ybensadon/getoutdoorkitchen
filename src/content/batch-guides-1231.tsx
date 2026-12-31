/**
 * Seven guides from the Dec 31, 2026 search-validated batch:
 *   what size an outdoor kitchen should be (hub for the what-fits and dimensions guides),
 *   whether an outdoor kitchen is worth it, DIY scope, kits vs custom, stucco vs stone veneer,
 *   maintenance and cleaning, and materials for hot, humid and coastal climates.
 * Same pieces as the other guides: GUIDES entry, GUIDE_BODIES entry, body + TOC here.
 * Numbers come from documents the site already cites or from src/content/prices.json.
 * No resale or ROI figures. No brands, retailers or affiliate links.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { GuideLink, MaybeCalc } from "@/components/FindBuilder";
import type { GuideBodyProps } from "./guide-links";
import { getDesign } from "./designs";
import prices from "./prices.json";
import { TRAEGER_BUILD_IN } from "./guide-links";

const NKBA = "https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf";
const DANVER = "https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf";
const BLUESKY = "https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets";
const NAPOLEON = "https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html";
const NFPA_GRILL = "https://www.nfpa.org/education-and-research/home-fire-safety/grilling";
const IRC_R105 = "https://codes.iccsafe.org/content/IRC2021P2/chapter-1-scope-and-administration";
const TILELETTER = "https://www.tileletter.com/standards-and-methods-ensure-success-for-exterior-tile-installations/";
const ASSDA = "https://www.assda.asn.au/images/Resources/FAQs/Technical%20FAQ%206%20-%20Preventing%20Coastal%20Corrosion.pdf";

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
      <p>Read from the documents already cited on this site, and checked again Dec 31, 2026. Product dimensions change by model and year, and local codes differ, so confirm with the maker&apos;s current manual and your building department before you build.</p>
      <ol className="srcs">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ol>
    </>
  );
}

const SRC_NKBA = <>NKBA, <A href={NKBA}>Kitchen Planning Guidelines checklist</A>: seat width, knee space, work aisle, walkway, landing space and prep area. A summary of the indoor guidelines.</>;
const SRC_DANVER = <>Danver, <A href={DANVER}>Product Specifications</A>: 304 stainless standard, 316 marine-grade upgrade, cabinet widths, heights and depths.</>;
const SRC_BLUESKY = <>Blue Sky Outdoor Living, <A href={BLUESKY}>Specifications for outdoor kitchen cabinets</A>: cabinet widths and depths.</>;
const SRC_NAPOLEON = <>Napoleon, <A href={NAPOLEON}>Prestige Pro 665 built-in manual</A>, page 18: grill opening, ventilation openings, noncombustible enclosure.</>;
const SRC_TRAEGER = <>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline build-in instructions</A>: combustibles, enclosed spaces, GFCI, counter depth.</>;
const SRC_NFPA = <>NFPA, <A href={NFPA_GRILL}>Grilling safety</A>: grill placement, leak checks, cleaning, ash disposal.</>;
const SRC_IRC = <>International Residential Code, <A href={IRC_R105}>IRC R105.1</A>: permits for electrical, gas, mechanical and plumbing work.</>;
const SRC_TILE = <>TileLetter, <A href={TILELETTER}>Standards and methods for exterior tile installations</A>: porcelain absorption, freeze-thaw, slope and drainage.</>;
const SRC_ASSDA = <>ASSDA, <A href={ASSDA}>Technical FAQ 6: Preventing coastal corrosion</A>: 316 stainless near surf, tea staining.</>;
const SRC_PRICES = <>GetOutdoorKitchen, <Link className="link" href="/cost-calculator#sources">sourced price file</Link>: dated retail and manufacturer prices behind each range.</>;
const AI_LINE = <p className="small muted">This guide was drafted with AI assistance and checked against the linked sources. Dimensions come from the maker manuals and planning guidelines cited below.</p>;

/* ------------------------------------------------------------------ size hub */

export const SIZE_TOC = [
  { id: "a", label: "What size should it be" },
  { id: "ladder", label: "Size ladder" },
  { id: "shapes", label: "L, U and galley" },
  { id: "land", label: "Landing space and seating" },
  { id: "guides", label: "What-fits and dimensions guides" },
  { id: "designs", label: "Designs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function SizeGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What size should an outdoor kitchen be?</h2>
      <p className="big">Start from the patio, then from what you cook. A good size is the shortest run that holds the grill, landing space on both sides of the grate, and the cold or wet pieces you will actually use, with walkways left around the island. NKBA asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to the grill manual), a continuous prep section at least 36 in wide next to a sink, and walkways at least 36 in wide.</p>
      <p>Linear footage is the counter run, not the patio. A 12 ft straight run is 144 in of counter. An L, a U or a galley splits that footage across legs. Draw the pieces from the openings on each manufacturer&apos;s spec sheet, then add the walkways. The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> covers zones and smoke.</p>

      <h2 id="ladder"><span className="n">02</span>Size ladder: 6, 8, 10, 12, 14 and 16 ft</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Run</th><th>Counter</th><th>What that length usually holds</th><th>Guide</th></tr></thead>
          <tbody>
            <tr><td>6 ft</td><td>72 in</td><td>A grill with landing on both sides, with little room left</td><td><GuideLink slug="what-fits-in-a-6-ft-outdoor-kitchen">6 ft</GuideLink></td></tr>
            <tr><td>8 ft</td><td>96 in</td><td>One grill, landing space, and a compact fridge or ice bin</td><td><GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">8 ft</GuideLink></td></tr>
            <tr><td>10 ft</td><td>120 in</td><td>Grill, cold storage, often a sink or bar seating</td><td><GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">10 ft</GuideLink></td></tr>
            <tr><td>12 ft</td><td>144 in</td><td>Grill, a second cooker or sink, fridge, straight or L-shaped</td><td><GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">12 ft</GuideLink></td></tr>
            <tr><td>14 ft</td><td>168 in</td><td>Grill, second cooker, sink and fridge</td><td><GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">14 ft</GuideLink></td></tr>
            <tr><td>15 ft</td><td>180 in</td><td>Sits between 14 and 16 ft: use the same add-up, then see whether the extra inches buy a second cooker or more landing</td><td><GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">16 ft</GuideLink></td></tr>
            <tr><td>16 ft</td><td>192 in</td><td>Grill, second cooker, sink, fridge and trash pull-out</td><td><GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">16 ft</GuideLink></td></tr>
          </tbody>
        </table>
      </div>
      <p>A 20 ft L-shape is the size of the four-fire design on this site: grill, griddle, kamado and pizza oven with landing between them. Check the manufacturer&apos;s spec sheet for cut-outs and clearances. The counter beside a built-in gas grill must be noncombustible.</p>

      <h2 id="shapes"><span className="n">03</span>When an L, a U or a galley fits better</h2>
      <p>A straight run is the simplest. An L uses a corner. A U wraps three runs around the cook. A galley is two parallel runs with an aisle between them. Compare <GuideLink slug="straight-vs-l-shaped-outdoor-kitchen">straight vs L-shaped</GuideLink>, <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped dimensions</GuideLink>, <GuideLink slug="u-shaped-outdoor-kitchen-dimensions">U-shaped dimensions</GuideLink> and <GuideLink slug="galley-outdoor-kitchen-dimensions">galley dimensions</GuideLink>. Counter height, depth, bar knee space and island size are in the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter dimensions guide</GuideLink>.</p>

      <h2 id="land"><span className="n">04</span>Landing space, seating depth and walkways</h2>
      <ul className="check">
        <li><i />Leave landing counter beside each hot appliance before you add cold storage.</li>
        <li><i />NKBA gives 24 in of width per bar seat, and 12 in of knee space at a 42 in bar (15 in at 36 in).</li>
        <li><i />Behind the seats, NKBA asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway.</li>
        <li><i />A work aisle is 42 in for one cook and 48 in for two.</li>
      </ul>

      <h2 id="guides"><span className="n">05</span>What-fits and dimensions guides</h2>
      <ul className="srcs">
        <li><GuideLink slug="what-fits-in-a-6-ft-outdoor-kitchen">What fits in a 6 ft outdoor kitchen</GuideLink></li>
        <li><GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">What fits in an 8 ft outdoor kitchen</GuideLink></li>
        <li><GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">What fits in a 10 ft outdoor kitchen</GuideLink></li>
        <li><GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">What fits in a 12 ft outdoor kitchen</GuideLink></li>
        <li><GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">What fits in a 14 ft outdoor kitchen</GuideLink></li>
        <li><GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">What fits in a 16 ft outdoor kitchen</GuideLink></li>
        <li><GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped outdoor kitchen dimensions</GuideLink></li>
        <li><GuideLink slug="u-shaped-outdoor-kitchen-dimensions">U-shaped outdoor kitchen dimensions</GuideLink></li>
        <li><GuideLink slug="galley-outdoor-kitchen-dimensions">Galley outdoor kitchen dimensions</GuideLink></li>
        <li><GuideLink slug="outdoor-kitchen-counter-height-and-depth">Outdoor kitchen counter height, depth and dimensions</GuideLink></li>
        <li><GuideLink slug="straight-vs-l-shaped-outdoor-kitchen">Straight vs L-shaped outdoor kitchen</GuideLink></li>
      </ul>

      <h2 id="designs"><span className="n">06</span>Designs by size</h2>
      <ul className="srcs">
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: 8 ft grill island.</li>
        <li><DesignLink slug="small-10-ft-grill-bar" />: 10 ft grill bar.</li>
        <li><DesignLink slug="corner-outdoor-kitchen" />: compact corner L.</li>
        <li><DesignLink slug="grill-griddle-smoker-and-pizza-oven-outdoor-kitchen" />: 20 ft L with four fire stations.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link> or price a run in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="faq"><span className="n">07</span>Outdoor kitchen size questions</h2>
      <h3>What is a good size for an outdoor kitchen?</h3>
      <p>The shortest run that holds the grill, landing space, and the pieces you will use, with walkways left around it. Use the size ladder above, then the matching what-fits guide.</p>
      <h3>Is an 8 foot outdoor kitchen big enough?</h3>
      <p>An 8 ft run can hold one grill, landing space and a compact cold piece. A sink plus a second cooker usually needs more length. See the 8 ft guide.</p>
      <h3>How big is a 10 foot outdoor kitchen?</h3>
      <p>A 10 ft run is 120 in of counter. That is often enough for a grill, cold storage, and sometimes a sink or bar seating.</p>
      {AI_LINE}
      <Sources items={[SRC_NKBA, SRC_NAPOLEON, SRC_BLUESKY, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ worth it */

export const WORTH_TOC = [
  { id: "a", label: "Is it worth it" },
  { id: "use", label: "How often you cook" },
  { id: "climate", label: "Climate and season" },
  { id: "cost", label: "What drives cost" },
  { id: "phase", label: "A phased build" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function WorthGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Is an outdoor kitchen worth it?</h2>
      <p className="big">It depends on how you cook outside, how long your season is, and whether the patio can take the utilities. This guide does not publish resale or return-on-investment figures. Those numbers vary by market, and this site has no sourced dataset for them. Decide from use, climate and a priced parts list, not from a promised payback.</p>
      <p>If you already grill most weeks, a built-in run can put the grate, a landing counter and cold storage in one place. If you grill a few times a year, a freestanding grill may be enough. Price the parts in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> before you commit to masonry.</p>

      <h2 id="use"><span className="n">02</span>How often you would use it</h2>
      <p>Count the meals you already cook outside, including weeknights. A kitchen that sits unused still needs covers, cleaning and, in cold climates, winterizing. The <GuideLink slug="outdoor-kitchen-maintenance-and-cleaning">maintenance guide</GuideLink> lists the seasonal work. A sink is worth planning only if you will run water and a drain, or accept a plan for the waste water; see the <GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing guide</GuideLink>.</p>

      <h2 id="climate"><span className="n">03</span>Climate and season length</h2>
      <p>A short cooking season still works if the kitchen is easy to cover and start up. Cold climates need freeze-thaw counters and drained water lines (<GuideLink slug="winterizing-an-outdoor-kitchen-for-cold-climates">winterizing guide</GuideLink>). Hot, humid and coastal sites need materials rated for sun, moisture and salt (<GuideLink slug="outdoor-kitchen-materials-for-hot-humid-and-coastal-climates">climate materials guide</GuideLink>). A cover changes smoke and clearances; see the <GuideLink slug="outdoor-kitchen-vent-hood-and-cover-guide">vent hood and cover guide</GuideLink>.</p>

      <h2 id="cost"><span className="n">04</span>What drives cost</h2>
      <p>Cost follows the run length, the appliances, the finish, the cover, and the gas, power and water you bring to the island. Dollar figures on this site come only from the sourced price file. Unpriced work is marked Get a quote. Size the run with <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>, then price it. Permits for gas, electrical and plumbing are covered in the <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">permit guide</GuideLink>.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "Main cooker on most plans." },
        { id: "outdoor-refrigerator", note: "Needs a GFCI-protected outlet." },
        { id: "sink-and-faucet", note: "Needs water and a drain." },
        { id: "modular-island-kit", note: "A kit island, if you start smaller." },
      ]} />

      <h2 id="phase"><span className="n">05</span>A phased build path</h2>
      <ol>
        <li>Draw the footprint and leave the utility routes, even if you add appliances later.</li>
        <li>Build the island and the grill first. A compact start is the <DesignLink slug="budget-diy-8-ft-grill-island" /> or the <DesignLink slug="small-10-ft-grill-bar" />.</li>
        <li>Add a fridge, sink or second cooker when the run and the circuits can take them.</li>
        <li>Add a cover only after the grill manual&apos;s overhead clearance is known.</li>
      </ol>
      <p>Gas, electrical and plumbing hookups belong with a licensed pro. Read <GuideLink slug="planning-your-outdoor-kitchen-layout">how to plan an outdoor kitchen layout</GuideLink> before the first course goes down.</p>

      <h2 id="faq"><span className="n">06</span>Worth-it questions</h2>
      <h3>Does an outdoor kitchen add value to a home?</h3>
      <p>This site does not publish resale or ROI figures. Ask a local appraiser or agent if you need a market opinion. Plan the kitchen for how you cook.</p>
      <h3>Is an outdoor kitchen sink worth it?</h3>
      <p>A sink helps prep and cleanup if you can bring water and a drain, or handle the waste water. On a short run, a drop-in ice bin needs no plumbing.</p>
      {AI_LINE}
      <Sources items={[SRC_PRICES, SRC_IRC, SRC_NFPA]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ DIY */

export const DIY_TOC = [
  { id: "a", label: "Can you build it yourself" },
  { id: "diy", label: "DIY-friendly work" },
  { id: "pro", label: "Licensed work" },
  { id: "order", label: "Build order" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function DiyGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Can you build your own outdoor kitchen?</h2>
      <p className="big">Yes for the island itself, if you can lay a level base, build a noncombustible frame, and follow each appliance manual. Gas, electrical and plumbing hookups are licensed work in most places. Traeger recommends a licensed contractor to build its grill into an outdoor kitchen. Napoleon says a built-in grill must be installed and serviced by a qualified installer to local codes.</p>
      <p>Start with a compact plan such as the <DesignLink slug="budget-diy-8-ft-grill-island" />. Price parts in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. This is a scope map, not a hire-a-builder pitch.</p>

      <h2 id="diy"><span className="n">02</span>Which parts are DIY-friendly</h2>
      <ul className="check">
        <li><i />Layout, measuring and taping the footprint (<GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>).</li>
        <li><i />A concrete-block or steel-stud and cement-board frame, if you can keep it level and noncombustible (<GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">framing guide</GuideLink>).</li>
        <li><i />Cladding and a noncombustible countertop beside a built-in gas grill. Check the manufacturer&apos;s spec sheet for cut-outs and clearances (<GuideLink slug="built-in-grill-cutout-dimensions">cut-out guide</GuideLink>).</li>
        <li><i />Setting access doors, drawers and a drop-in cooler that needs no power or plumbing.</li>
      </ul>
      <p>Can you build an outdoor kitchen with wood? Wood can dress a storage bay away from the firebox. Napoleon says not to use wood or drywall around a built-in gas grill. The cabinet frame, cabinet and countertop must be noncombustible.</p>

      <h2 id="pro"><span className="n">03</span>Which parts need a licensed pro</h2>
      <ul className="check">
        <li><i />Gas line or a hard-piped propane supply: a licensed gas fitter (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>).</li>
        <li><i />Circuits, GFCI protection and outdoor wiring: a licensed electrician (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>).</li>
        <li><i />Water supply and drain: a licensed plumber (<GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing guide</GuideLink>).</li>
        <li><i />Permits for those systems, and often for a roof (<GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">permit guide</GuideLink>).</li>
      </ul>
      <p>Under the model residential code, a permit is needed to install or alter electrical, gas, mechanical and plumbing systems regulated by the code (IRC R105.1).</p>

      <h2 id="order"><span className="n">04</span>Build order and tools</h2>
      <ol>
        <li>Confirm setbacks, HOA rules and the grill manual&apos;s clearances.</li>
        <li>Call 811 before you dig.</li>
        <li>Pour or confirm the base. On a deck, check the framing for weight first.</li>
        <li>Run conduit, gas and water sleeves before the base is closed.</li>
        <li>Build the frame, mark cut-outs from the spec sheets, then clad and set the top.</li>
        <li>Have the licensed trades make the final connections and inspections.</li>
      </ol>
      <p>A first island can stay simple: see the <DesignLink slug="brick-outdoor-kitchen" /> for a longer masonry example, and the 8 ft DIY island for a short one. Time depends on the finish and the inspections; this site does not publish a single build-time figure.</p>

      <h2 id="faq"><span className="n">05</span>DIY questions</h2>
      <h3>Can I install the gas grill myself?</h3>
      <p>You can often set the grill in the opening. The gas connection and leak check belong with a licensed gas fitter where local rules require it. Follow the grill manual.</p>
      <h3>Do I need a permit to build my own outdoor kitchen?</h3>
      <p>Often yes for gas, power, water or a roof. Ask your building department. Finish work on an existing patio is a different question from a new circuit or gas line.</p>
      {AI_LINE}
      <Sources items={[SRC_NAPOLEON, SRC_TRAEGER, SRC_IRC, SRC_NFPA, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ kits */

export const KITS_TOC = [
  { id: "a", label: "Kits vs custom" },
  { id: "in", label: "What a kit includes" },
  { id: "out", label: "What a kit leaves out" },
  { id: "fit", label: "Footprint and utilities" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function KitsGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Outdoor kitchen kits vs custom-built</h2>
      <p className="big">A kit or modular island is a factory frame with a set width, depth and door layout. A custom-built kitchen is framed on site to your patio, appliances and finish. Neither path skips the grill manual, the noncombustible surround, or licensed hookups. This guide names no products and links to no retailers.</p>
      <p>Compare cabinet materials in the <GuideLink slug="outdoor-kitchen-cabinet-materials">cabinet materials guide</GuideLink>, and DIY scope in <GuideLink slug="can-you-build-your-own-outdoor-kitchen">can you build your own outdoor kitchen</GuideLink>. Size the run with <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>

      <h2 id="in"><span className="n">02</span>What a kit usually includes</h2>
      <p>Modular island kits in the sourced price file are sold as a frame with panels, doors and a top, in a fixed length. Some listings include a grill cut-out; others do not. Read the kit sheet for the opening, the weight, and whether the top is included. The sourced range for a modular island kit is <PriceRange id="modular-island-kit" />.</p>

      <h2 id="out"><span className="n">03</span>What a kit often leaves out</h2>
      <ul className="check">
        <li><i />The grill, unless the listing says it is included. A built-in grill is a separate priced item.</li>
        <li><i />A sink, faucet, water line and drain. Kits with a sink still need plumbing.</li>
        <li><i />Gas piping, a shutoff, and a leak check.</li>
        <li><i />A GFCI-protected circuit for a fridge or lights.</li>
        <li><i />A cover, vent hood, or site work such as a slab or paver base.</li>
      </ul>
      <p>Outdoor kitchen kits with a sink, kits without a grill, and prefab islands with a sink are the same comparison: list every piece, then check whether the kit opening matches the grill spec sheet. Check the manufacturer&apos;s spec sheet for cut-outs and clearances. The counter beside a built-in gas grill must be noncombustible.</p>

      <h2 id="fit"><span className="n">04</span>Footprint, utilities and finishes</h2>
      <p>A kit has a fixed length. If the patio cannot take that length plus walkways, a custom frame is the way to fit the space. Utilities still have to reach the island: plan conduit, gas and water before the patio is finished. Finishes on a kit are whatever the maker offers; a custom island can take stucco, stone veneer, brick or tile over a noncombustible core.</p>
      <p>Deck kits still need a load check (<GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink>). Examples: <DesignLink slug="small-deck-grill-and-prep-station" /> and <DesignLink slug="budget-diy-8-ft-grill-island" />. Price the pieces in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>
      <CostTable rows={[
        { id: "modular-island-kit", note: "Kit frame. Confirm what the listing includes." },
        { id: "built-in-gas-grill", note: "Often sold separately from the kit." },
        { id: "sink-and-faucet", note: "Needs water and a drain." },
        { id: "outdoor-refrigerator", note: "Needs a GFCI-protected outlet." },
      ]} />

      <h2 id="faq"><span className="n">05</span>Kit questions</h2>
      <h3>Do outdoor kitchen kits include a grill?</h3>
      <p>Some listings do and some do not. Read the kit sheet. A built-in grill still needs the opening on its own spec sheet.</p>
      <h3>Can a kit include a sink?</h3>
      <p>Some kits leave a sink bay. The faucet, supply and drain are still plumbing work.</p>
      {AI_LINE}
      <Sources items={[SRC_PRICES, SRC_NAPOLEON, SRC_DANVER]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ stucco vs stone */

export const STUCCO_TOC = [
  { id: "a", label: "Stucco vs stone" },
  { id: "weight", label: "Weight on the frame" },
  { id: "weather", label: "Cracks, freeze and water" },
  { id: "finish", label: "Finish and color" },
  { id: "care", label: "Maintenance" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function StuccoGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Outdoor kitchen stucco vs stone veneer</h2>
      <p className="big">Stucco is a cement coating over lath or cement board. Stone veneer is a heavier facing, adhered or anchored to the same kind of noncombustible wall. Brick is a third masonry finish. All three can clad an outdoor kitchen if the frame, the weather barrier and the grill surround follow the manuals. Napoleon says finishing materials around a built-in grill must be noncombustible, certified to ASTM E-136, such as steel studs, cement board, ceramic tile or marble. Do not use wood or drywall.</p>
      <p>The framing guide compares block with steel studs and cement board: <GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">cinder block and cement board framing</GuideLink>. Countertops are a separate choice: <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials</GuideLink>. Backsplash height behind the grill is in the <GuideLink slug="outdoor-kitchen-backsplash-height-and-materials">backsplash guide</GuideLink>.</p>

      <h2 id="weight"><span className="n">02</span>Weight on the frame</h2>
      <p>Stucco is a coating. Stone veneer is heavier. The calculator prices 8x8x16 concrete block for a block core; stucco, stone veneer and brick finish hours have no public source, so those finishes are Get a quote. On a deck, have the framing checked for the weight of masonry before you clad. A modular kit is lighter than a block-and-stone island, but the deck still needs a load check.</p>

      <h2 id="weather"><span className="n">03</span>Cracks, freeze-thaw and water</h2>
      <p>Any cement finish can crack if the frame moves or water sits in the wall. Where winters freeze masonry while it is wet, ask the supplier for a grade rated for that exposure. TileLetter says porcelain that meets ANSI A137.1 (0.50% absorption or less) is safe in exterior freeze-thaw locations; that figure is for porcelain tile, not for every stucco mix. Ask the stucco or veneer maker for outdoor and freeze-thaw data in writing. Keep water off the wall with a sloped top, a drip edge, and flashing the finish maker specifies.</p>

      <h2 id="finish"><span className="n">04</span>Finish, colors and the grill surround</h2>
      <p>Stucco takes a color coat. Stone veneer shows the stone. Brick shows the unit and the joint. Behind a grill, the backsplash still has to follow the grill manual&apos;s exhaust gap and lid clearance. Traeger&apos;s Timberline build-in instructions list a maximum backsplash height for that model; use the sheet for the grill you buy. The counter beside a built-in gas grill must be noncombustible. Check the manufacturer&apos;s spec sheet for cut-outs and clearances.</p>
      <p>Examples: <DesignLink slug="mediterranean-outdoor-kitchen" /> uses stucco; <DesignLink slug="rustic-stone-outdoor-kitchen-with-charcoal-and-gas-grill" /> uses stone veneer; <DesignLink slug="brick-outdoor-kitchen" /> uses brick. Price the island in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="care"><span className="n">05</span>Maintenance</h2>
      <p>Rinse grease off the finish. Recoat or reseal only as the finish maker directs. Hairline cracks that stay dry are a different problem from cracks that take water; ask the installer if water is getting behind the facing. Seasonal cleaning is in the <GuideLink slug="outdoor-kitchen-maintenance-and-cleaning">maintenance guide</GuideLink>.</p>

      <h2 id="faq"><span className="n">06</span>Stucco and stone questions</h2>
      <h3>Can I stucco an outdoor kitchen myself?</h3>
      <p>A skilled DIYer can coat a sound cement-board wall. The grill surround still has to be noncombustible, and gas, power and water hookups stay licensed work.</p>
      <h3>Is stone veneer better than stucco outdoors?</h3>
      <p>Neither is always better. Stone is heavier. Stucco is a coating that needs a sound base. Pick the finish the maker rates for your climate, and keep both off a combustible grill surround.</p>
      {AI_LINE}
      <Sources items={[SRC_NAPOLEON, SRC_TRAEGER, SRC_TILE, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ maintenance */

export const MAINT_TOC = [
  { id: "a", label: "Seasonal checklist" },
  { id: "steel", label: "Stainless care" },
  { id: "tops", label: "Stone and concrete tops" },
  { id: "gas", label: "Gas leak checks" },
  { id: "water", label: "Sink and drain" },
  { id: "cover", label: "Covers and spring start-up" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function MaintGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Outdoor kitchen maintenance and cleaning</h2>
      <p className="big">Keep grease off the grate and the finish, keep water out of lines that can freeze, and check gas connections before the season starts. NFPA says to keep a grill clean by removing grease or fat buildup from the grates and the trays below, and, for propane grills, to check the gas tank for leaks. This guide is a homeowner checklist, not a repair-service listing.</p>
      <p>Cold-climate shutdown is in the <GuideLink slug="winterizing-an-outdoor-kitchen-for-cold-climates">winterizing guide</GuideLink>. Counter sealing questions start in the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>. Covers and hoods are in the <GuideLink slug="outdoor-kitchen-vent-hood-and-cover-guide">vent hood and cover guide</GuideLink>.</p>

      <h2 id="steel"><span className="n">02</span>Stainless steel care</h2>
      <p>Wipe grease with a cleaner the appliance maker allows, in the direction of the grain if the maker says so. Near salt water, ASSDA says tea staining is most common within about five kilometres of the surf; rinse salt deposits. Grade 316, or equivalent, is the minimum ASSDA names for that distance. Cabinet doors and hardware follow the same grade rule. See <GuideLink slug="outdoor-kitchen-cabinet-materials">cabinet materials</GuideLink>.</p>

      <h2 id="tops"><span className="n">03</span>Sealing stone and concrete tops</h2>
      <p>Some stone and concrete tops need a sealer; porcelain and many granites may not. Use only a product the fabricator names for that slab, and recoat on the schedule the sealer maker gives. This site does not publish a single reseal interval. TileLetter covers exterior tile slope and drainage if the top is tile. Pavers under the island are in the <GuideLink slug="outdoor-kitchen-flooring-and-pavers">flooring and pavers guide</GuideLink>.</p>

      <h2 id="gas"><span className="n">04</span>Gas leak checks</h2>
      <p>NFPA describes a soapy-water check on the hose, regulator and burner connections with the cylinder on: bubbles mean a leak, and the cylinder should be turned off at once. A built-in natural-gas line should be checked by a licensed gas fitter if you smell gas or after any work on the line. Do not use a flame to look for a leak.</p>

      <h2 id="water"><span className="n">05</span>Sink and drain flush</h2>
      <p>Run the faucet, clear the strainer, and make sure the drain still takes water. Before freezing weather, shut off and drain outdoor water lines as the winterizing guide describes. A drop-in ice bin is emptied by hand and needs no plumbing.</p>

      <h2 id="cover"><span className="n">06</span>Covers and spring start-up</h2>
      <p>On an open kitchen, a fitted grill or island cover keeps rain and debris off between cooks. Use a cover the appliance maker allows, and do not cover a grill that is still hot. In spring, uncover, clean the trays, check the gas connections, restore water if it was shut, and confirm GFCI outlets trip and reset. Coastal kitchens should rinse salt spray more often; see <GuideLink slug="outdoor-kitchen-materials-for-hot-humid-and-coastal-climates">hot, humid and coastal materials</GuideLink> and the <DesignLink slug="coastal-outdoor-kitchen" />. A modern open run is the <DesignLink slug="modern-outdoor-kitchen" />. Price replacement covers in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>
      <CostTable rows={[
        { id: "grill-and-cabinet-covers", note: "Fitted covers for an open kitchen." },
        { id: "thermometers-and-probes", note: "A probe does not replace cleaning the grate." },
      ]} />

      <h2 id="faq"><span className="n">07</span>Maintenance questions</h2>
      <h3>How do I clean an outdoor kitchen?</h3>
      <p>Start with grease on the grate and trays, then the counter and cabinet faces, using cleaners the makers allow. Rinse salt and pollen. Do not flood electrical outlets.</p>
      <h3>Do outdoor kitchen concrete countertops need a sealer?</h3>
      <p>Ask the fabricator. Some concrete tops are sealed; the product and the interval come from that fabricator, not from a single rule.</p>
      {AI_LINE}
      <Sources items={[SRC_NFPA, SRC_ASSDA, SRC_DANVER, SRC_TILE, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ climate materials */

export const CLIMATE_TOC = [
  { id: "a", label: "Heat, humidity and salt" },
  { id: "cabs", label: "Cabinets and stainless" },
  { id: "tops", label: "Countertops" },
  { id: "fast", label: "Fasteners and drainage" },
  { id: "dry", label: "Hot and dry climates" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function ClimateGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Best materials for an outdoor kitchen in heat, humidity and salt air</h2>
      <p className="big">Hot, humid and coastal sites punish cabinets, fasteners and tops that were chosen for a dry inland patio. Pick materials the maker rates for outdoors, match stainless grade to salt exposure, and give water a way off the island. This guide is the warm-climate companion to the <GuideLink slug="winterizing-an-outdoor-kitchen-for-cold-climates">winterizing and cold-climate guide</GuideLink>.</p>
      <p>Florida, Gulf and beach sites share the same questions: sun, humidity, rain and salt. Rain protection is also a cover question; see the <GuideLink slug="outdoor-kitchen-vent-hood-and-cover-guide">vent hood and cover guide</GuideLink>. Cabinet types are compared in <GuideLink slug="outdoor-kitchen-cabinet-materials">cabinet materials</GuideLink>. Tops are compared by climate in <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials</GuideLink>.</p>

      <h2 id="cabs"><span className="n">02</span>Cabinet types and stainless grades</h2>
      <p>Danver&apos;s outdoor cabinets are standard 304 stainless, with 316 marine grade as an upgrade. ASSDA says grade 316, or a grade with equivalent corrosion resistance, should be the minimum within about five kilometres of the surf. Grade 304 will probably become tea stained in a marine environment; tea staining is cosmetic and does not affect the metal&apos;s structure. Polymer and masonry islands with stainless doors are other paths; ask for the outdoor warranty and the fastener metal. Coastal cabinet searches often mean this grade question, not a different island shape. See the <DesignLink slug="coastal-outdoor-kitchen" />.</p>

      <h2 id="tops"><span className="n">03</span>Countertop heat and UV</h2>
      <p>In hot sun, pick a top whose maker states it is UV-stable outdoors, and ask for that statement in writing. The countertop guide cites makers that publish outdoor UV or temperature-range notes. The counter beside a built-in gas grill must be noncombustible. Porcelain tile that meets ANSI A137.1 absorbs 0.50% of its weight in water or less, which matters when humidity and rain keep surfaces wet. Check the manufacturer&apos;s spec sheet for cut-outs and clearances.</p>

      <h2 id="fast"><span className="n">04</span>Fasteners, drainage and rain</h2>
      <p>Ask the cabinet maker which fasteners they specify for coastal air. Keep vents the grill manual requires unobstructed. Slope the patio so water leaves the island, and keep electrical boxes and cable rated for wet locations. A cover or a screened porch can cut rain and spray, but a grill under a cover still needs the overhead clearance in its manual. See the <DesignLink slug="screened-porch-lanai-kitchen-with-vent-hood" /> and the <DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />. Price cabinets and tops in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>
      <CostTable rows={[
        { id: "outdoor-refrigerator", note: "Use a unit the maker rates for outdoor heat." },
        { id: "grill-and-cabinet-covers", note: "Covers for rain between cooks." },
      ]} />

      <h2 id="dry"><span className="n">05</span>Hot and dry climates</h2>
      <p>A dry climate still has strong sun and, in some places, freeze at night. UV stability still matters. Freeze-thaw data matters if the site freezes while surfaces are wet. Ask the top maker for both. This site does not publish a separate dry-climate ranking beyond the countertop guide&apos;s climate notes.</p>

      <h2 id="faq"><span className="n">06</span>Climate materials questions</h2>
      <h3>What is the best material for an outdoor kitchen in Florida?</h3>
      <p>There is no single winner. Use cabinets and stainless rated for humidity and, near the coast, salt; pick a top with written outdoor UV data; and plan drainage. Confirm each maker&apos;s outdoor rating.</p>
      <h3>How do I protect an outdoor kitchen from rain?</h3>
      <p>Use outdoor-rated cabinets and appliances, keep water draining off the island, and add a cover or fitted covers if the grill manual allows the overhead clearance. See the cover guide.</p>
      {AI_LINE}
      <Sources items={[SRC_DANVER, SRC_ASSDA, SRC_TILE, SRC_TRAEGER, SRC_NFPA, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}
