/**
 * Guide body: Galley outdoor kitchen dimensions and clearances.
 * Added Dec 29, 2026 (Tuesday deep-content run).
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
      <p>Read and checked Dec 29, 2026. Product dimensions change by model and year, and local codes differ, so confirm with the maker&apos;s current manual and your building department before you build.</p>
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
const SRC_BLUESKY = <>Blue Sky Outdoor Living, <A href={BLUESKY}>Specifications for outdoor kitchen cabinets</A>: cabinet widths and depths.</>;
const SRC_NAPOLEON = <>Napoleon, <A href={NAPOLEON}>Prestige Pro 665 built-in manual</A>, page 18: grill opening, ventilation openings, noncombustible enclosure.</>;
const SRC_PRICES = <>GetOutdoorKitchen, <Link className="link" href="/cost-calculator#sources">sourced price file</Link>: dated retail and manufacturer prices behind each range.</>;


// 16 ft galley: 36 in grill + storage on the main run; sink + fridge on the facing run.
const GALLEY_DESIGNER = "/?layout=galley&ft=16&bar=0&seats=0&frame=concrete-block&clad=stone-veneer&top=granite&patio=pavers&cook=built-in-gas-grill&grill=36&store=storage-drawers-and-doors,sink-and-faucet,outdoor-refrigerator&cover=open&comfort=&gfci=1&arr=built-in-gas-grill,storage-drawers-and-doors%7Csink-and-faucet,outdoor-refrigerator#designer";
const GALLEY_CALC = "/cost-calculator?layout=galley&ft=16&cover=open&top=granite&base=stone-veneer&dist=close&fuel=natural-gas&items=built-in-gas-grill,storage-drawers-and-doors,sink-and-faucet,outdoor-refrigerator,electrical-gfci,gas-line,plumbing-and-drain&design=layout%3Dgalley%26ft%3D16%26bar%3D0%26seats%3D0%26frame%3Dconcrete-block%26clad%3Dstone-veneer%26top%3Dgranite%26patio%3Dpavers%26cook%3Dbuilt-in-gas-grill%26grill%3D36%26store%3Dstorage-drawers-and-doors,sink-and-faucet,outdoor-refrigerator%26cover%3Dopen%26comfort%3D%26gfci%3D1%26arr%3Dbuilt-in-gas-grill,storage-drawers-and-doors%257Csink-and-faucet,outdoor-refrigerator";

/* ------------------------------------------------------------------ Galley dimensions */

export const GALLEY_TOC = [
  { id: "a", label: "Galley dimensions" },
  { id: "plan", label: "A 16 ft galley, drawn" },
  { id: "fits", label: "What fits at 12, 16 and 20 ft" },
  { id: "patio", label: "Measuring the whole patio" },
  { id: "doors", label: "Doors, landings and traffic" },
  { id: "bar", label: "Bar seating" },
  { id: "util", label: "Utilities and clearances" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

/** Schematic top view of a 16 linear ft galley with 26 in cabinets. 1 in = 3.4 px. */
function GalleyPlan() {
  const s = 3.4;
  const x = 76, y = 44;
  const len = 96 * s, d = 26 * s, aisle = 42 * s;
  return (
    <svg viewBox="0 0 480 440" role="img" aria-label="Schematic top view of a 16 linear ft galley outdoor kitchen: two facing 8 ft runs, each 26 in deep. Top run has a 36 in grill and storage; bottom run has a sink and outdoor fridge. A 42 in work aisle separates them, and both ends are open.">
      <text x={x} y={26} fontSize={17} fontWeight={650}>Galley · 16 linear ft · two 8 ft runs</text>
      <rect x={x} y={y} width={len} height={d} fill="#E8D9C4" stroke="#8A7B66" strokeWidth={1.5} />
      <rect x={x + 12 * s} y={y + 3 * s} width={36 * s} height={20 * s} fill="#F6F1E8" stroke="#8A7B66" />
      <text x={x + 30 * s} y={y + d / 2 + 5} fontSize={16} textAnchor="middle">36 in grill</text>
      <rect x={x + 63 * s} y={y + 3 * s} width={30 * s} height={20 * s} fill="#F6F1E8" stroke="#8A7B66" strokeDasharray="4 3" />
      <text x={x + 78 * s} y={y + d / 2 + 5} fontSize={16} textAnchor="middle">Storage</text>

      <rect x={x} y={y + d + 3} width={len} height={aisle - 6} fill="none" stroke="#8A7B66" strokeDasharray="5 4" />
      <text x={x + len / 2} y={y + d + aisle / 2 - 10} fontSize={18} fontWeight={650} textAnchor="middle">42 in work aisle</text>
      <text x={x + len / 2} y={y + d + aisle / 2 + 13} fontSize={16} textAnchor="middle">48 in for two cooks</text>
      <text x={x + len / 2} y={y + d + aisle / 2 + 35} fontSize={16} textAnchor="middle">Both ends open</text>

      <rect x={x} y={y + d + aisle} width={len} height={d} fill="#F6F1E8" stroke="#8A7B66" strokeWidth={1.5} />
      <rect x={x + 6 * s} y={y + d + aisle + 3 * s} width={20 * s} height={20 * s} fill="#FFFFFF" stroke="#8A7B66" />
      <text x={x + 16 * s} y={y + d + aisle + d / 2 + 5} fontSize={16} textAnchor="middle">Sink</text>
      <text x={x + 48 * s} y={y + d + aisle + d / 2 + 5} fontSize={16} textAnchor="middle">Prep</text>
      <rect x={x + 70 * s} y={y + d + aisle + 3 * s} width={22 * s} height={20 * s} fill="#FFFFFF" stroke="#8A7B66" />
      <text x={x + 81 * s} y={y + d + aisle + d / 2 + 5} fontSize={16} textAnchor="middle">Fridge</text>

      <line x1={x - 18} y1={y} x2={x - 18} y2={y + 2 * d + aisle} stroke="#8A7B66" strokeWidth={1.5} />
      <line x1={x - 24} y1={y} x2={x - 12} y2={y} stroke="#8A7B66" strokeWidth={1.5} />
      <line x1={x - 24} y1={y + 2 * d + aisle} x2={x - 12} y2={y + 2 * d + aisle} stroke="#8A7B66" strokeWidth={1.5} />
      <text x={x - 30} y={y + d + aisle / 2} fontSize={16} textAnchor="middle" transform={"rotate(-90 " + (x - 30) + " " + (y + d + aisle / 2) + ")"}>94 in outside to outside</text>
      <text x={x + len + 8} y={y + d / 2 + 5} fontSize={15}>26 in</text>
      <text x={x + len + 8} y={y + d + aisle + d / 2 + 5} fontSize={15}>26 in</text>
      <text x={x + len / 2} y={y + 2 * d + aisle + 25} fontSize={16} textAnchor="middle">Each run: 8 ft (96 in)</text>
      <text x={16} y={414} fontSize={15}>Schematic: planning zones, not fixed appliance positions.</text>
      <text x={16} y={434} fontSize={15}>Measure between finished counter edges on your patio.</text>
    </svg>
  );
}

export function GalleyGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What dimensions does a galley outdoor kitchen need?</h2>
      <p className="big">A galley outdoor kitchen is two parallel runs facing each other, with the cook working in the aisle between them. NKBA&apos;s checklist asks for a work aisle of 42 in for one cook and 48 in for two. With 26 in deep cabinets on both sides, that is 26 + 42 + 26 = <b>94 in</b> (7 ft 10 in) across the outside for one cook, or 26 + 48 + 26 = <b>100 in</b> (8 ft 4 in) for two. Those totals are our arithmetic; the 26 in depth is Blue Sky Outdoor Living&apos;s standard cabinet.</p>
      <p>That width stays the same whether the galley is short or long. What changes with linear footage is the length of each run and the appliances it holds. In the homepage designer, a galley&apos;s linear footage is split into two equal runs. To compare this shape with other sizes, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>

      <h2 id="plan"><span className="n">02</span>A 16 ft galley outdoor kitchen, drawn</h2>
      <figure className="zones">
        <GalleyPlan />
        <figcaption>A 16 linear ft galley: two 8 ft runs of 26 in cabinets with a 42 in aisle. The grill and storage are on one run; the sink, prep counter and fridge face them on the other. The drawing shows zones, so check the manufacturer&apos;s spec sheet for cut-outs and clearances.</figcaption>
      </figure>

      <h2 id="fits"><span className="n">03</span>What fits in a 12, 16 or 20 ft galley</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Total linear ft</th><th>Each run in the designer</th><th>An arrangement the designer places</th></tr></thead>
          <tbody>
            <tr><td>12 ft</td><td>6 ft + 6 ft</td><td>30 in gas grill on the main run; sink and outdoor fridge on the facing run</td></tr>
            <tr><td>16 ft</td><td>8 ft + 8 ft</td><td>36 in gas grill and storage drawers &amp; doors on the main run; sink and outdoor fridge on the facing run</td></tr>
            <tr><td>20 ft</td><td>10 ft + 10 ft</td><td>36 in gas grill, side burner and storage drawers &amp; doors on the main run; sink, trash pull-out and outdoor fridge on the facing run</td></tr>
          </tbody>
        </table>
      </div>
      <p>These are arrangements the designer can draw, with no warning about missing counter. Still check the landing space before you build. NKBA asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to the grill manual). A 30 in grill plus those two landings is 30 + 15 + 12 = 57 in, which leaves 15 in of a 72 in run. A 36 in grill plus the same landings is 63 in, which leaves 33 in of a 96 in run. Use the real opening too: Napoleon&apos;s Prestige Pro 665 needs an opening 38 in wide (<A href={NAPOLEON}>manual</A>), and our <GuideLink slug="built-in-grill-cutout-dimensions">built-in grill cutout guide</GuideLink> explains the difference. Check the manufacturer&apos;s spec sheet for cut-outs and clearances. The counter beside a built-in gas grill must be noncombustible. NKBA also asks for a continuous prep section 36 in wide and at least 24 in deep next to the sink. The drawing uses a 20 in sink and a 22 in fridge. On the 12 ft galley in the table, each run is 6 ft (72 in). With that sink and fridge on the facing run, 72 - 20 - 22 = 30 in remains. That is our arithmetic, and 30 in is short of the 36 in prep section. Use a longer run, or move the fridge off that run.</p>
      <p>The opposite run is where this layout earns its space. NKBA says a single sink should sit between or across from the cooking surface and the refrigerator, and it asks for a continuous prep section 36 in wide and at least 24 in deep next to the sink. On a run long enough for that prep, keep the prep counter across the aisle by putting cold storage there. Putting the fridge right beside the grill also makes the designer tip you to separate them.</p>
      <p>Your two runs do not have to match. Our galley chef design describes a 12 ft cook wall and a 10 ft serving island, while the designer draws its 22 linear ft as two 11 ft runs. If you want unequal runs, draw them from your cabinet widths or split them in the plan you give your fabricator.</p>

      <h2 id="patio"><span className="n">04</span>Measure the whole patio, not just the cabinets</h2>
      <p>Measure the work aisle between the facing finished edges of the counters or cabinets, and take the same measurement at both ends. Then add the space guests use to get in and around. NKBA asks for walkways at least 36 in wide. The examples below are our arithmetic for the 16 linear ft galley above.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Setup</th><th>Across the two runs</th><th>Along the runs</th></tr></thead>
          <tbody>
            <tr><td>Kitchen only, one cook</td><td>94 in</td><td>96 in (8 ft)</td></tr>
            <tr><td>One run backed by a wall, one outside walkway</td><td>94 + 36 = 130 in (10 ft 10 in)</td><td>96 + 36 + 36 = 168 in (14 ft) with a walkway at both ends</td></tr>
            <tr><td>Both runs freestanding, outside walkways on both sides</td><td>94 + 36 + 36 = 166 in (13 ft 10 in)</td><td>168 in (14 ft) with a walkway at both ends</td></tr>
            <tr><td>Two cooks</td><td>Add 6 in to any of the widths above</td><td>Unchanged</td></tr>
          </tbody>
        </table>
      </div>
      <p>Tape the outline on the patio and stand in it before you order. If the width is not there, a straight run or an L-shape may suit the patio better: compare <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped outdoor kitchen dimensions</GuideLink> and <GuideLink slug="u-shaped-outdoor-kitchen-dimensions">U-shaped outdoor kitchen dimensions</GuideLink>, or read <GuideLink slug="planning-your-outdoor-kitchen-layout">how to plan an outdoor kitchen layout</GuideLink>.</p>
      <p>The designer draws counters 2.5 ft (30 in) deep with a 42 in aisle, so its galley is 102 in (8.5 ft) from outside to outside. That is the designer&apos;s drawing, not a building rule; a real build follows your cabinets and counter edges.</p>

      <h2 id="doors"><span className="n">05</span>Doors, landings and the path through</h2>
      <ul className="check">
        <li><i />Avoid putting a fridge door and a drawer directly opposite each other. NKBA asks that no entry, appliance or cabinet door interfere with another.</li>
        <li><i />Check each appliance manual for how far its door or lid opens into the aisle, and widen the aisle to 48 in if two people cook together.</li>
        <li><i />NKBA asks for at least 15 in of counter next to, above or across from the refrigerator, so the opposite run can serve as a fridge landing.</li>
        <li><i />Keep a main route from the back door to the yard out of the cooking aisle. NKBA asks that no major traffic flow pass through the work triangle.</li>
        <li><i />Where the patio allows, add a separate walkway outside the runs so guests do not need to pass behind the cook.</li>
      </ul>

      <h2 id="bar"><span className="n">06</span>Adding bar seating to a galley</h2>
      <p>Put any bar on the outside edge of the serving run, so guests sit out of the cooking aisle. NKBA gives 24 in of width per seat and 12 in of knee space at a 42 in bar (15 in at 36 in, 18 in at 30 in). Behind the seats it asks for 32 in from the counter edge with no traffic, 36 in if someone edges past and 44 in if there is a walkway.</p>
      <p>For a one-cook galley with 26 in cabinets, adding a 12 in bar overhang and a 44 in walkway behind the seats gives 94 + 12 + 44 = <b>150 in</b> (12 ft 6 in) across, before any walkway on the other side. Four seats need 4 × 24 = 96 in of bar, a full 8 ft run. See the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height and depth guide</GuideLink> for bar heights and knee space.</p>

      <h2 id="util"><span className="n">07</span>Utilities and grill clearances</h2>
      <ul className="check">
        <li><i />Gas for the grill and any side burner, sized for every gas appliance on the plan (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>).</li>
        <li><i />Water and a drain routed to the run that holds the sink (<GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing and sink guide</GuideLink>).</li>
        <li><i />A GFCI-protected outlet for the fridge on its run (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>).</li>
        <li><i />Plan the routes to both runs before the patio is finished, and contact <A href="https://call811.com/">811</A> before any digging so buried utilities can be marked.</li>
        <li><i />Place the grill well away from the home, deck railings, eaves and overhanging branches (NFPA), and check the manufacturer&apos;s spec sheet for cut-outs and clearances (<GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>).</li>
        <li><i />Do not store a propane tank below the grill; Napoleon&apos;s manual forbids it for the Prestige Pro 665.</li>
      </ul>

      <h2 id="designs"><span className="n">08</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="galley-two-wall-chef-outdoor-kitchen" />: a 22 linear ft galley with a cook wall and a serving island with four bar seats.</li>
        <li><DesignLink slug="outdoor-kitchen-island-with-seating" />: a 12 ft freestanding island, if one run is enough.</li>
        <li><DesignLink slug="u-shaped-outdoor-kitchen-with-bar" />: three connected runs around the cook.</li>
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: an L-shape for a corner patio.</li>
        <li><Link className="link" href="/designs/wok-burner-outdoor-kitchen-station">Wok Hei Fire Station</Link>: a single run for stir-frying, if two parallel counters will not fit.</li>
      </ul>
      <p>Open the <Link className="link" href={GALLEY_DESIGNER}>kitchen designer with a 16 ft galley</Link> to move the appliances around, see <Link className="link" href="/designs">all kitchen designs</Link>, or price the same galley in the <Link className="link" href={GALLEY_CALC}>cost calculator</Link>.</p>

      <h2 id="cost"><span className="n">09</span>What the parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Planning ranges, not quotes.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "Main cooker on the first run." },
        { id: "storage-drawers-and-doors", note: "Storage beside the grill." },
        { id: "sink-and-faucet", note: "Prep run across the aisle." },
        { id: "outdoor-refrigerator", note: "Cold storage away from the grill." },
        { id: "cmu-block", material: true, note: "Block core, if you build in concrete block." },
      ]} />
      <p>Cladding, countertop, gas line and plumbing, and the patio base: Get a quote. Those parts depend on your finishes and your site.</p>

      <h2 id="faq"><span className="n">10</span>Galley outdoor kitchen questions</h2>
      <h3>How far apart should the two runs of a galley outdoor kitchen be?</h3>
      <p>NKBA asks for 42 in for one cook and 48 in for two. Measure between the facing edges and allow for doors and drawers that open into the aisle.</p>
      <h3>What is the total width of a galley outdoor kitchen?</h3>
      <p>With two runs of 26 in cabinets, 94 in for one cook or 100 in for two, before walkways and bar seating.</p>
      <h3>Can a small patio have a galley outdoor kitchen?</h3>
      <p>A short galley still needs the full aisle. If your patio cannot hold the two counters and that aisle, start with a straight run, such as the one in <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">what fits in a 12 ft outdoor kitchen</GuideLink>.</p>
      <h3>Is a galley or a U-shape better?</h3>
      <p>A galley is open at both ends and has no corners. A U-shape joins its runs and closes one end, adding counter within reach of the cook.</p>

      <p className="small muted">This guide was drafted with AI assistance and checked against the linked sources. Dimensions come from the maker manuals and planning guidelines cited below.</p>

      <Sources items={[SRC_NKBA, SRC_BLUESKY, SRC_NAPOLEON, SRC_NFPA, SRC_811, SRC_PRICES]} />

      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}
