/**
 * Seven guides from the Dec 24, 2026 search-validated batch:
 *   what fits in a 16 ft outdoor kitchen, L-shaped dimensions, permits, vent hoods and covers,
 *   outdoor fridges, winterizing, and cinder-block / cement-board framing.
 * Same pieces as the other guides: GUIDES entry, GUIDE_BODIES entry, body + TOC here.
 * Numbers come from documents the site already cites (NKBA, Danver, Blue Sky, Napoleon, Weber,
 * Traeger, NFPA, IRC, Trex, TileLetter, ASSDA) or from src/content/prices.json. No new figures are introduced.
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
const WEBER = "https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3";
const NFPA_GRILL = "https://www.nfpa.org/education-and-research/home-fire-safety/grilling";
const IRC_R105 = "https://codes.iccsafe.org/content/IRC2021P2/chapter-1-scope-and-administration";
const TREX_DECK = "https://cdn.shopify.com/s/files/1/0679/8937/3105/files/2026_Trex_Decking_Installation_Guide.pdf?v=1774377844";
const TRAEGER = "https://cdn.shopify.com/s/files/1/1848/5313/files/New_Timberline-Build-In-Instructions.pdf?v=1667552912";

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
const SRC_WEBER = <>Weber, <A href={WEBER}>Summit built-in installation manual</A>, page 3: noncombustible countertop, dimensions to finished surfaces.</>;
const SRC_TRAEGER = <>Traeger, <A href={TRAEGER}>Timberline build-in instructions</A>: combustibles, enclosed spaces, counter depth.</>;
const SRC_NFPA = <>NFPA, <A href={NFPA_GRILL}>Grilling safety</A>: grill placement, children and pets, ash disposal.</>;
const SRC_IRC = <>International Residential Code, <A href={IRC_R105}>IRC R105.1 and R105.2</A>: permits and exemptions.</>;
const SRC_PRICES = <>GetOutdoorKitchen, <Link className="link" href="/cost-calculator#sources">sourced price file</Link>: dated retail and manufacturer prices behind each range.</>;

const AI_LINE = <p className="small muted">This guide was drafted with AI assistance and checked against the linked sources. Dimensions come from the maker manuals and planning guidelines cited below.</p>;

/* ------------------------------------------------------------------ 16 ft */

export const FIT_16_TOC = [
  { id: "a", label: "What fits in 16 ft" },
  { id: "plan", label: "Straight and L-shaped" },
  { id: "add", label: "Add up the parts" },
  { id: "util", label: "Utilities and walkways" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

function Straight16Plan() {
  const x0 = 24, s = 36;
  const blocks = [
    { label: "36 in grill", w: 3.3, fill: "#E8D9C4" },
    { label: "Landing", w: 1.4, fill: "#F6F1E8" },
    { label: "Pizza oven / griddle", w: 3.2, fill: "#E8D9C4" },
    { label: "Prep", w: 2.1, fill: "#F6F1E8" },
    { label: "Sink", w: 2.0, fill: "#D6E2EA" },
    { label: "Prep", w: 1.0, fill: "#F6F1E8" },
    { label: "Fridge", w: 2.0, fill: "#D6E2EA" },
    { label: "Trash", w: 1.0, fill: "#F6F1E8" },
  ];
  let x = x0;
  return (
    <svg viewBox="0 0 640 170" role="img" aria-label="Top view of a 16 ft straight outdoor kitchen: 36 in gas grill, landing, second cooker, prep, sink, prep, fridge and trash pull-out, with a 36 in walkway in front">
      <text x={x0} y={22} fontSize={14} fontWeight={650}>Straight · 16 ft (192 in)</text>
      {blocks.map((b) => {
        const bx = x;
        x += b.w * s;
        return (
          <g key={b.label}>
            <rect x={bx} y={36} width={b.w * s} height={56} fill={b.fill} stroke="#8A7B66" strokeWidth={1.5} />
            <text x={bx + (b.w * s) / 2} y={68} fontSize={10} textAnchor="middle">{b.label}</text>
          </g>
        );
      })}
      <rect x={x0} y={96} width={16 * s} height={48} fill="none" stroke="#8A7B66" strokeDasharray="5 4" />
      <text x={x0 + 8 * s} y={124} fontSize={12} textAnchor="middle">Walkway in front: at least 36 in (NKBA)</text>
    </svg>
  );
}

export function Fit16GuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What fits in a 16 ft outdoor kitchen?</h2>
      <p className="big">A 16 ft straight run is 192 in of counter. That is usually enough for a built-in grill, a second cooker such as a wood-fired pizza oven, smoker or flat-top griddle, a full sink, a 24 in outdoor fridge, a trash pull-out and generous prep zones. As an L-shape, the same footage can split cooking from serving. A 15 ft run sits between 14 ft and 16 ft: start with the same add-up, then see whether the extra inches buy a second cooker or more landing space.</p>
      <p>Compared with <GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">14 ft</GuideLink>, the extra 2 ft (24 in) is what makes a trash pull-out and wider prep realistic without squeezing landing space. The exact fit still depends on your appliances: Napoleon&apos;s Prestige Pro 665, for example, needs a grill opening 38 in wide (<A href={NAPOLEON}>manual</A>). To compare this length with other runs, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>

      <h2 id="plan"><span className="n">02</span>Straight 16 ft vs L-shaped</h2>
      <figure className="zones plan14">
        <Straight16Plan />
        <figcaption>One straight 16 ft run: grill and second cooker as the hot zone, then prep, sink, fridge and trash. Blocks use the homepage designer&apos;s preview widths, to scale; your manuals give the real openings.</figcaption>
      </figure>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Layout</th><th>Typical mix at 16 ft</th><th>Best for</th></tr></thead>
          <tbody>
            <tr><td>Straight</td><td>Grill, second cooker, sink, fridge, trash, landing and prep</td><td>One long wall, cooks who want everything in reach</td></tr>
            <tr><td>L-shaped, about 10 x 6 ft</td><td>Cooking on one leg; sink, fridge and bar seating on the other</td><td>Corners, and keeping guests away from the hot zone</td></tr>
            <tr><td>Galley or U-shape</td><td>Two or three runs with a work aisle</td><td>Larger patios; see the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> for aisle widths</td></tr>
          </tbody>
        </table>
      </div>
      <p>Stepping down? See <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">12 ft</GuideLink> and <GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">14 ft</GuideLink>. The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> compares all five layouts. You can also <GuideLink slug="galley-outdoor-kitchen-dimensions">split 16 ft into two 8 ft runs</GuideLink> that face each other.</p>

      <h2 id="add"><span className="n">03</span>Add up the parts</h2>
      <p>The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter dimensions guide</GuideLink> explains that a run length is the sum of its cabinets. For a first estimate of a 16 ft run, add:</p>
      <ol className="steps">
        <li><b>The grill opening</b>, from the grill&apos;s manual.</li>
        <li><b>Landing counter beside each hot appliance.</b> NKBA asks for at least 15 in on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to the grill manual).</li>
        <li><b>The second cooker</b>, with its own landing space.</li>
        <li><b>A sink and its prep section.</b> NKBA asks for a continuous prep section at least 36 in wide next to a sink.</li>
        <li><b>A 24 in outdoor fridge</b>, sized by its manual, with the ventilation the manual asks for. The sourced outdoor refrigerators on this site are 24 in undercounter units.</li>
        <li><b>A trash pull-out, end walls and fillers</b>, which take some of the 192 in.</li>
      </ol>

      <h2 id="util"><span className="n">04</span>Utilities and walkways</h2>
      <ul className="check">
        <li><i />Gas for the grill and any second gas cooker (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>)</li>
        <li><i />Water and a drain for the sink (<GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing guide</GuideLink>)</li>
        <li><i />A GFCI-protected outlet for the fridge (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>)</li>
        <li><i />Walkway in front: NKBA asks for at least 36 in; work aisle of 42 in for one cook and 48 in for two</li>
        <li><i />Clearances from the grill manual (<GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>)</li>
      </ul>

      <h2 id="designs"><span className="n">05</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="u-shaped-outdoor-kitchen-with-bar" />: a U-shaped bar for larger patios.</li>
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: L-shaped grill, sink and bar seating.</li>
        <li><DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />: L-shaped poolside grill and cocktail bar.</li>
        <li><DesignLink slug="galley-two-wall-chef-outdoor-kitchen" />: two-wall galley with a cook wall and serving island.</li>
        <li><DesignLink slug="brick-outdoor-kitchen">Red-Brick Supper Club</DesignLink>: a straight 16 ft brick and granite run with four bar seats.</li>
        <li><Link className="link" href="/designs/southwestern-outdoor-kitchen">a 16 ft stucco kitchen for fajita nights</Link>: a straight stucco run with a gas grill, griddle and four bar seats.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link>, see <Link className="link" href="/designs">all kitchen designs</Link>, or price a plan in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">06</span>What the parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Planning ranges, not quotes.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "The grill only." },
        { id: "wood-fired-pizza-oven", note: "Oven only; base and finish are extra." },
        { id: "side-burner", note: "Side burner, if that is the second cooker." },
        { id: "kamado", note: "Kamado." },
        { id: "sink-and-faucet", note: "Sink with faucet; plumbing is separate." },
        { id: "outdoor-refrigerator", note: "Needs a GFCI-protected outlet." },
        { id: "trash-pull-out", note: "Trash pull-out." },
      ]} />
      <p>Structure finishes, countertop fabrication, and gas line and plumbing installation depend on your site, so those parts are marked “Get a quote”.</p>

      <h2 id="faq"><span className="n">07</span>16 ft outdoor kitchen questions</h2>
      <h3>Can a 16 ft outdoor kitchen fit a grill, pizza oven, sink and fridge?</h3>
      <p>Usually, on a straight run, if each hot appliance keeps its landing space and the sink keeps a prep section. Lay out the openings from the manuals first.</p>
      <h3>What is a good size for an outdoor kitchen?</h3>
      <p>It depends on what you cook. Compare 8, 10, 12, 14 and 16 ft, and add up the parts above for your own appliance list.</p>
      {AI_LINE}
      <Sources items={[SRC_NAPOLEON, SRC_NKBA, SRC_DANVER, SRC_BLUESKY, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ L-shaped dimensions */

export const LSHAPE_TOC = [
  { id: "a", label: "L-shaped dimensions" },
  { id: "sizes", label: "8x8, 10x8 and 12x8" },
  { id: "corner", label: "The dead corner" },
  { id: "bar", label: "Bar seating and aisles" },
  { id: "upgrade", label: "When to go U or galley" },
  { id: "designs", label: "Designs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function LShapeGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What dimensions does an L-shaped outdoor kitchen need?</h2>
      <p className="big">An L-shape is two legs that meet at a corner. The useful numbers are the outside length of each leg, the 30 in counter depth the calculator assumes, the corner that both legs share, and the walkway around the open sides. NKBA asks for a walkway of at least 36 in. Keep the inside corner reachable.</p>
      <p>The homepage designer splits linear footage into a main leg and a return leg. For 14 linear ft it draws a main leg of about 7.7 ft and a return of about 8.8 ft. Draw yours from your cabinet widths, not from a marketing size. See <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">12 ft</GuideLink> and <GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">14 ft</GuideLink>. To compare this footprint with other sizes, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>. For a compact corner L, see <Link className="link" href="/designs/corner-outdoor-kitchen">a corner outdoor kitchen</Link>.</p>

      <h2 id="sizes"><span className="n">02</span>8x8, 10x8 and 12x8 vs a straight run</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Footprint</th><th>What it usually holds</th><th>Watch for</th></tr></thead>
          <tbody>
            <tr><td>8 x 8 ft L</td><td>A grill on one leg and a compact fridge or ice bin on the other</td><td>A sink plus a second cooker crowds this size; compare <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">8 ft straight</GuideLink></td></tr>
            <tr><td>10 x 8 ft L</td><td>Grill and landing on the main leg; fridge or sink on the return</td><td>Bar seating needs knee space and room behind the stools</td></tr>
            <tr><td>12 x 8 ft L</td><td>Grill and side burner on one leg; sink, fridge and bar seats on the other</td><td>The inside corner still has to stay reachable</td></tr>
            <tr><td>Straight run of similar length</td><td>Everything in one line</td><td>The cook walks the run; guests stand in the same aisle</td></tr>
          </tbody>
        </table>
      </div>
      <p>Cabinet makers publish the depths. Danver lists 24.88 to 27.88 in; Blue Sky lists 26 in. The calculator uses 30 in of counter depth as a planning assumption.</p>

      <h2 id="corner"><span className="n">03</span>Dead-corner math</h2>
      <p>Where the two legs meet, a square of counter about 30 x 30 in is shared. That corner is hard to use as landing space: you reach into it from two sides, and a grill lid or sink basin should not sit in it. Danver builds cabinets in 3 in width steps from 9 in, and Blue Sky lists a 52 in corner cabinet. Count the corner once when you add linear feet, the way the designer does.</p>
      <p>Minimum leg lengths follow the appliances. A 36 in grill needs its opening plus landing counter (NKBA: 15 in on one side and 12 in on the other, indoor figures). A bar leg needs 24 in of width per seat.</p>

      <h2 id="bar"><span className="n">04</span>Bar seating, clearance and the work triangle</h2>
      <p>NKBA gives 24 in of width per seat and knee space of 12 in at a 42 in bar, 15 in at 36 in and 18 in at 30 in. Behind the seats it asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway. The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> lists those figures with sources.</p>
      <p>A useful outdoor work triangle is grill, landing or prep, and sink or fridge. Put cooking on one leg and serving on the other so guests are not standing in the cook&apos;s aisle. The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> covers zones and smoke.</p>

      <h2 id="upgrade"><span className="n">05</span>When to upgrade to U-shaped or galley</h2>
      <p>Stay with an L-shape when you have a corner and want guests on the outside of the return. Move to a U-shape when you need a third run and can give the gap between the legs a work aisle: NKBA asks for 42 in for one cook and 48 in for two. A galley is two parallel runs with the same aisle between them. Both need more floor space than an L. For the three runs and the gap between the legs, see <GuideLink slug="u-shaped-outdoor-kitchen-dimensions">U-shaped outdoor kitchen dimensions</GuideLink>. To compare a straight run with an L-shape before you pick a corner, see <GuideLink slug="straight-vs-l-shaped-outdoor-kitchen">straight vs L-shaped outdoor kitchen</GuideLink>. Before <GuideLink slug="galley-outdoor-kitchen-dimensions">planning two facing counter runs</GuideLink>, measure the aisle and the walkways around it.</p>

      <h2 id="designs"><span className="n">06</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: grill and side burner on one leg, sink, fridge and bar seating on the other.</li>
        <li><DesignLink slug="u-shaped-outdoor-kitchen-with-bar" />: U-shaped bar for larger patios.</li>
        <li><DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />: L-shaped poolside grill and cocktail bar.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link>, see <Link className="link" href="/designs">all kitchen designs</Link>, or price a plan in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="faq"><span className="n">07</span>L-shaped outdoor kitchen questions</h2>
      <h3>What are typical L-shaped outdoor kitchen dimensions?</h3>
      <p>Common planning footprints are 8x8, 10x8 and 12x8 ft, plus longer returns. The real size is the sum of cabinet widths, including the shared corner. Add walkways around the open sides.</p>
      <h3>How much clearance do I need behind bar stools on an L-shaped island?</h3>
      <p>NKBA asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway.</p>
      {AI_LINE}
      <Sources items={[SRC_NKBA, SRC_DANVER, SRC_BLUESKY, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ permits */

export const PERMIT_TOC = [
  { id: "a", label: "Do you need a permit" },
  { id: "triggers", label: "What usually needs a permit" },
  { id: "skip", label: "What often does not" },
  { id: "hoa", label: "HOA and 811" },
  { id: "designs", label: "Designs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function PermitGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Do you need a permit for an outdoor kitchen?</h2>
      <p className="big">Possibly. Under the model residential code, a permit is needed to install or alter electrical, gas, mechanical or plumbing systems regulated by the code (<A href={IRC_R105}>IRC R105.1</A>). Cabinets and countertops are the least likely trigger. A new gas line, a new circuit, a sink drain, a permanent roof and work near a property line usually are. Cities adopt and amend the code, so your building department decides.</p>
      <p>Florida, California and other states do not share one outdoor-kitchen permit rule. Ask the city or county that issues permits where you live, and describe the gas, power, water and any cover. Draw the footprint first with the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. Permits and hookups also belong in the cost picture if you are asking <GuideLink slug="is-an-outdoor-kitchen-worth-it">whether an outdoor kitchen is worth it</GuideLink>.</p>

      <h2 id="triggers"><span className="n">02</span>Permit trigger matrix</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Work</th><th>Typical permit picture</th><th>Where to read more</th></tr></thead>
          <tbody>
            <tr><td>Hard-piped natural gas</td><td>Usually a permit; the gas exemptions list portable appliances and minor repairs, not new fixed piping</td><td><GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">Gas line guide</GuideLink></td></tr>
            <tr><td>New 120V or 240V circuit</td><td>Usually a permit for electrical work regulated by the code</td><td><GuideLink slug="outdoor-kitchen-electrical-requirements">Electrical guide</GuideLink></td></tr>
            <tr><td>Potable water or a drain</td><td>Usually a permit for plumbing work regulated by the code</td><td><GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">Plumbing guide</GuideLink></td></tr>
            <tr><td>Permanent roof or pergola</td><td>Often a structure permit, separate from the island</td><td><GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">Clearances guide</GuideLink></td></tr>
            <tr><td>Property-line setbacks</td><td>Local zoning; ask before you pour a pad</td><td>Your planning or building department</td></tr>
          </tbody>
        </table>
      </div>
      <p>Licensed inspections usually follow permitted gas, electrical and plumbing work. Ask who books them.</p>

      <h2 id="skip"><span className="n">03</span>What often skips a permit</h2>
      <p>The model code&apos;s exemption list includes cabinets, countertops and similar finish work (<A href={IRC_R105}>IRC R105.2</A>). A portable propane grill on a cart is not a new gas line. A modular island that uses a tank and needs no new circuit or drain may stay in that lighter category, but only your building department can say. The <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink> covers the separate deck exemptions.</p>

      <h2 id="hoa"><span className="n">04</span>HOA approval and 811</h2>
      <ul className="check">
        <li><i />Ask the homeowners association before you build, even if the city does not require a permit</li>
        <li><i />Call 811 before you dig for a gas line, cable or water line</li>
        <li><i />Describe the kitchen to the building department: fuel, power, water, cover, distance from the house</li>
        <li><i />Keep the grill manual&apos;s clearances on the drawing (<GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>)</li>
      </ul>
      <p>Permit and design fees vary by city and project, so they are marked Get a quote in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="designs"><span className="n">05</span>Designs that usually involve permits</h2>
      <ul className="srcs">
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: gas grill, sink and fridge.</li>
        <li><DesignLink slug="covered-pergola-grill-and-fireplace" />: grill under a pergola, with a fireplace and patio heater.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link>, see <Link className="link" href="/designs">all kitchen designs</Link> and <Link className="link" href="/guides">all guides</Link>, or price a plan in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="faq"><span className="n">06</span>Permit questions</h2>
      <h3>Do I need a building permit for an outdoor kitchen?</h3>
      <p>Often yes, once gas, electrical, plumbing or a roof is involved. Finish work alone is less likely to trigger one. Call your building department.</p>
      <h3>Do I need a permit for an outdoor kitchen in Florida or California?</h3>
      <p>Those states do not replace the local building department. Ask the city or county that issues permits for your address.</p>
      {AI_LINE}
      <Sources items={[SRC_IRC, SRC_NAPOLEON, SRC_NFPA]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ vent hood */

export const HOOD_TOC = [
  { id: "a", label: "When a hood is needed" },
  { id: "size", label: "Sizing and mounting" },
  { id: "duct", label: "Ducting vs open sides" },
  { id: "jacket", label: "Insulated jackets" },
  { id: "cover", label: "Covered or uncovered" },
  { id: "rain", label: "Rain, sun and materials" },
  { id: "roofs", label: "Roof types and height" },
  { id: "open", label: "Covers on an open kitchen" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What a hood costs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function HoodGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Does an outdoor kitchen need a vent hood?</h2>
      <p className="big">An uncovered grill sends smoke into open air. A covered patio, pergola, screened porch or lanai traps that smoke, so a hood is often part of the plan. NFPA says to keep a grill out from under eaves. Traeger says to use its built-in grills only in a well-ventilated area and never in a garage, breezeway, shed or other enclosed space. Whether your cover counts, and whether a hood is required, comes from the grill manual and your building department.</p>
      <p>Outdoor kitchens can be uncovered. Many of the designs on this site are open-sky. A cover changes smoke, heat and clearances; it does not by itself make a kitchen legal or illegal.</p>

      <h2 id="size"><span className="n">02</span>Hood width, mounting height and CFM</h2>
      <p>Size the hood to the grill maker&apos;s guidance and the hood maker&apos;s listing. Product listings in the sourced price file include outdoor hoods sold as 30 in, 36 in and 48 in wide, with published airflow figures that differ by model (for example 400 CFM, 500 CFM, 1050 CFM and 1200 CFM on those listings). Do not treat one CFM number as a rule for every grill. Read both manuals.</p>
      <p>Mounting height above the cooking grate is also a manual figure, not a single outdoor standard. Mark the grill lid swing and the hood on the drawing before the ceiling is finished. The <GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink> covers roofs, pergolas and hoods.</p>

      <h2 id="duct"><span className="n">03</span>Ducting vs open-sided ventilation</h2>
      <p>A ducted hood needs a path for the exhaust, which can mean a wall or roof penetration. That work is site-specific, so ducting and roof penetrations are marked Get a quote. An open-sided pavilion may move smoke without a duct if the grill manual allows it. A screened porch still needs airflow; screens are not the same as open sky. Traeger&apos;s enclosed-space warning is the starting point, then ask the grill maker.</p>
      <p>A wood-fired oven under a cover needs its chimney planned with the manual; see the <GuideLink slug="wood-fired-outdoor-kitchen">wood-fired guide</GuideLink>.</p>

      <h2 id="jacket"><span className="n">04</span>Insulated jackets and combustible enclosures</h2>
      <p>If a grill must sit near a combustible wall or under a combustible ceiling, some makers offer insulated jackets or specify a minimum distance. Use only what your grill&apos;s manual allows. Napoleon says the cabinet frame, cabinet and countertop must be noncombustible. The hood, fan and lights need a GFCI-protected circuit (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>).</p>

      <h2 id="cover"><span className="n">05</span>Does an outdoor kitchen need to be covered?</h2>
      <p>No. Many outdoor kitchens are open-sky. A cover is a comfort and weather choice. It adds smoke, heat and clearance questions. NFPA says to place a grill well away from the home, deck railings, and out from under eaves and overhanging branches. Traeger says to use its built-in grills only in a well-ventilated area and never in a garage, breezeway, shed or other enclosed space. Whether a given roof counts as enclosed, and whether a hood is required, comes from the grill manual and your building department.</p>
      <p>Can outdoor kitchens be uncovered? Yes. Uncovered is the simpler smoke path. Rain and sun then fall on the appliances and the finish, so the maker&apos;s outdoor rating and a fitted cover between cooks matter more. Follow the grill manual if it addresses rain or wind.</p>

      <h2 id="rain"><span className="n">06</span>Rain and sun by appliance and by material</h2>
      <p>On an open kitchen, rain hits the grate, the doors and the top. Use appliances the maker rates for outdoor use. An outdoor fridge has to live in heat, cold and splash; see the <GuideLink slug="outdoor-fridge-for-outdoor-kitchen">outdoor fridge guide</GuideLink>. Traeger says to keep electrical plugs, outlets and cords clear of snow and standing water and away from hot surfaces, and to use GFCI protection on the circuit or outlet for the grill.</p>
      <p>Sun and rain also choose the finish. Stainless grade matters near salt air: ASSDA says 316 or equivalent should be the minimum within about five kilometres of the surf. Compare tops in the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink> and cabinets in the <GuideLink slug="outdoor-kitchen-cabinet-materials">cabinet materials guide</GuideLink>. For heat, humidity and coastal sites, see <GuideLink slug="outdoor-kitchen-materials-for-hot-humid-and-coastal-climates">materials for hot, humid and coastal climates</GuideLink>. The counter beside a built-in gas grill must be noncombustible. Check the manufacturer&apos;s spec sheet for cut-outs and clearances.</p>

      <h2 id="roofs"><span className="n">07</span>Roof types, roof height and vent-hood clearance</h2>
      <p>A pergola is an open or slatted cover. A pavilion is a freestanding roofed structure. A solid roof or porch ceiling traps more smoke than open sky. Screens are not the same as open sky. Each type still has to meet the grill manual.</p>
      <p>Roof height is not one outdoor standard. Traeger&apos;s Timberline build-in instructions require 18 in from nearby combustibles on the sides and back, and say that clearance to combustible materials <i>above</i> the grill must follow local codes. Weber&apos;s Summit built-in manual asks for at least 24 in from the back and sides of the grill or side burner to any surface or structure. Neither sheet publishes one roof-height number for every kitchen. Mark the lid swing, the hood mounting height from the hood maker, and the ceiling on the drawing before the roof is finished. Ask your building department for the adopted clearance above the grill.</p>
      <p>A vent hood under a roof still needs the mounting height and airflow in the hood and grill manuals. Size it as in the hood section above. For a freestanding roofed kitchen, see the <DesignLink slug="outdoor-kitchen-pavilion" />.</p>

      <h2 id="open"><span className="n">08</span>Using covers on an open kitchen</h2>
      <p>On an uncovered kitchen, a fitted grill or island cover keeps rain and debris off between cooks. Use a cover the appliance maker allows, and do not cover a grill that is still hot. Covers do not replace the grill&apos;s outdoor rating, and they do not make an enclosed room safe. Seasonal cover use is also in the <GuideLink slug="outdoor-kitchen-maintenance-and-cleaning">maintenance guide</GuideLink>.</p>

      <h2 id="designs"><span className="n">09</span>Designs with a cover or hood</h2>
      <ul className="srcs">
        <li><DesignLink slug="covered-pergola-grill-and-fireplace" />: grill under a pergola, with a vent hood in the designer load.</li>
        <li><DesignLink slug="screened-porch-lanai-kitchen-with-vent-hood" />: covered lanai run with a vent hood, fan and lighting.</li>
        <li><DesignLink slug="outdoor-kitchen-against-house-wall" />: grill under a hood against the house wall.</li>
        <li><DesignLink slug="wok-burner-outdoor-kitchen-station" />: high flame that wants the overhead clearance in the burner manual.</li>
        <li><DesignLink slug="outdoor-kitchen-under-deck" />: grill under a deck ceiling, with a vent hood.</li>
        <li><DesignLink slug="outdoor-kitchen-pavilion" />: 16 ft run under a freestanding timber pavilion.</li>
        <li><Link className="link" href="/designs/modern-farmhouse-outdoor-kitchen">Barn-Door Sunday Supper Kitchen</Link>: a farmhouse-style kitchen under a roof.</li>
      </ul>
      <p>The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> covers smoke and wind. Open the <Link className="link" href="/#designer">kitchen designer</Link> or price a hood in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">10</span>What a vent hood costs</h2>
      <CostTable rows={[
        { id: "vent-hood", note: "The hood only. Ducting and roof work are by quote." },
        { id: "ceiling-fans", note: "Outdoor-rated fan, if the cover can carry one." },
        { id: "lighting", note: "Lighting." },
      ]} />

      <h2 id="faq"><span className="n">11</span>Vent hood questions</h2>
      <h3>Does an outdoor kitchen need to be covered?</h3>
      <p>No. Many kitchens are open-sky. A cover is a comfort and weather choice. It adds smoke and clearance questions. NFPA says to keep a grill out from under eaves. Traeger says never to install its built-in grills in a garage, breezeway, shed or other enclosed space, and to follow local codes for clearance to combustibles above the grill. A pergola, pavilion or solid roof each still has to meet the grill manual and your building department.</p>
      <h3>Can outdoor kitchens be uncovered?</h3>
      <p>Yes. Uncovered is the simpler smoke path. Rain and sun then reach the appliances and the finish, so use outdoor-rated equipment and a fitted cover between cooks if the maker allows it. Follow the grill manual for rain and wind if the maker addresses them. Roof height and hood clearance under a cover come from the manuals and local codes.</p>
      {AI_LINE}
      <Sources items={[SRC_NFPA, SRC_TRAEGER, SRC_NAPOLEON, SRC_WEBER, SRC_PRICES, <>ASSDA coastal stainless FAQ, cited on the countertop and cabinet guides.</>]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ fridge */

export const FRIDGE_TOC = [
  { id: "a", label: "Why outdoor-rated" },
  { id: "size", label: "Sizing and cut-outs" },
  { id: "power", label: "Power and GFCI" },
  { id: "cooler", label: "When a cooler is enough" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What fridges cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function FridgeGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Why an indoor mini-fridge fails in an outdoor kitchen</h2>
      <p className="big">An outdoor kitchen fridge has to live in heat, cold, rain splash and dust. Indoor mini-fridges are not built or listed for that. Use a unit the maker rates for outdoor use, and read the ambient temperature range in its manual. Do not assume an indoor rating covers a patio in summer.</p>
      <p>The sourced outdoor refrigerators on this site are 24 in undercounter units. Width, height and ventilation still come from the manual of the model you buy.</p>

      <h2 id="size"><span className="n">02</span>Sizing, cut-outs and front venting</h2>
      <p>A built-in fridge needs a cabinet opening that matches its manual, plus the ventilation the maker asks for. Many outdoor undercounter units vent from the front so they can sit in a closed island; confirm that on the spec sheet. Rear-venting indoor units do not belong in a tight outdoor cabinet.</p>
      <p>On a short run, a fridge competes with landing space beside the grill. See <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">8 ft</GuideLink> and <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">10 ft</GuideLink>. Cabinet widths step in 3 in increments in Danver&apos;s specs. The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> covers cabinet height and depth. Place the fridge in the cold zone with the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>.</p>

      <h2 id="power"><span className="n">03</span>Dedicated GFCI circuit</h2>
      <p>A fridge needs power. Outdoor outlets need ground-fault protection, and a dedicated circuit keeps the fridge from tripping when something else is plugged in. Napoleon recommends an outdoor GFI outlet. Plan the outlet before the finish goes on. See the <GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>.</p>

      <h2 id="cooler"><span className="n">04</span>When a drop-in cooler beats a powered fridge</h2>
      <p>A drop-in ice bin or cooler needs no plumbing or power. On an 8 ft island, or anywhere a circuit is hard, that is often the simpler cold spot. It will not hold food the way a fridge does, so choose by how you cook. Compact builds that still want a fridge should check the fridge width against the remaining inches after the grill and landing space.</p>

      <h2 id="designs"><span className="n">05</span>Designs with a fridge or cooler</h2>
      <ul className="srcs">
        <li><DesignLink slug="game-day-tv-kegerator-bar" />: kegerator on the bar leg.</li>
        <li><DesignLink slug="small-10-ft-grill-bar" />: 10 ft run with a fridge and ice bin.</li>
        <li><DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />: poolside bar with a fridge, cooler and cocktail station.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link> or price a fridge in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">06</span>What outdoor fridges and coolers cost</h2>
      <CostTable rows={[
        { id: "outdoor-refrigerator", note: "Outdoor fridge. Needs a GFCI-protected outlet." },
        { id: "drop-in-cooler", note: "No plumbing or power." },
        { id: "beverage-center", note: "Beverage center." },
        { id: "wine-fridge", note: "Wine fridge." },
        { id: "kegerator", note: "Kegerator." },
      ]} />

      <h2 id="faq"><span className="n">07</span>Outdoor fridge questions</h2>
      <h3>What size is an undercounter outdoor fridge for an outdoor kitchen?</h3>
      <p>The sourced units on this site are 24 in undercounter models. Always use the cut-out in your model&apos;s manual.</p>
      <h3>Can I use an outdoor mini fridge in an outdoor kitchen?</h3>
      <p>Only if the maker rates that model for outdoor use and the island can give it the ventilation the manual asks for.</p>
      {AI_LINE}
      <Sources items={[SRC_NAPOLEON, SRC_DANVER, SRC_PRICES]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ winterizing */

export const WINTER_TOC = [
  { id: "a", label: "Freeze-protection checklist" },
  { id: "water", label: "Water, sinks and ice makers" },
  { id: "gas", label: "Gas, power and covers" },
  { id: "materials", label: "Freeze-thaw materials" },
  { id: "designs", label: "Designs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function WinterGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>How do you winterize an outdoor kitchen?</h2>
      <p className="big">In a climate that freezes, the job is to get water out of lines, sinks and ice makers, shut gas at the island, protect appliances the way their manuals say, and choose materials that do not take up water. The plumbing guide already asks for a shutoff you can reach so the outdoor supply can be turned off and drained before freezing weather.</p>
      <p>Season length is one input if you are asking <GuideLink slug="is-an-outdoor-kitchen-worth-it">whether an outdoor kitchen is worth it</GuideLink>. Spring start-up after winter is in <GuideLink slug="outdoor-kitchen-maintenance-and-cleaning">maintenance and cleaning</GuideLink>. Warm, humid and coastal sites use a different materials list: <GuideLink slug="outdoor-kitchen-materials-for-hot-humid-and-coastal-climates">hot, humid and coastal materials</GuideLink>.</p>

      <h2 id="water"><span className="n">02</span>Shut off and drain water lines, sinks and ice makers</h2>
      <ol className="steps">
        <li>Turn off the outdoor supply at the shutoff.</li>
        <li>Open the sink faucet and drain the line the way the plumber specified, including any low point.</li>
        <li>Empty and dry the sink basin.</li>
        <li>If you have an ice maker, shut it down and drain it as its manual describes. Ice makers need water, so they freeze if left wet.</li>
        <li>Ask the plumber whether the lines need to be blown out, and at what pressure. Do not guess a pressure.</li>
      </ol>
      <p>See the <GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing and sink guide</GuideLink> for shutoffs and drain options.</p>

      <h2 id="gas"><span className="n">03</span>Fridges, gas valves and covers</h2>
      <ul className="check">
        <li><i />Unplug or switch off the fridge if the manual says to for winter storage; otherwise follow the maker&apos;s cold-weather notes</li>
        <li><i />Close the gas shutoff at the island (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>)</li>
        <li><i />Use covers the appliance maker allows. A tight cover that traps moisture can do more harm than an open, dry cabinet</li>
        <li><i />On a deck, keep snow load in mind and follow the deck maker&apos;s winter notes (<GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink>)</li>
      </ul>
      <p>Sourced grill and cabinet covers are in the price file if you want a planning range: see the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="materials"><span className="n">04</span>Freeze-thaw materials: counters and stainless</h2>
      <p>TileLetter says water left on an exterior tile surface in a cold climate will freeze, expand and eventually cause the system to fail. Porcelain that meets ANSI A137.1 (0.50% absorption or less) is the tile the same source calls safe in exterior freeze-thaw locations. Ask for ASTM C373 absorption and C1026 freeze-thaw results. Granite is natural stone: ask the supplier whether the slab is rated for exterior use.</p>
      <p>Danver&apos;s outdoor cabinets are standard 304 stainless, with 316 marine grade as an upgrade. ASSDA says to use 316 or better near surf. Cold itself is not the salt problem; splash, melt water and de-icing salts still argue for a grade the maker rates for your site. Compare tops in the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>. If you are planning a brick finish, check the brick grade as well as the counter: see the notes in <Link className="link" href="/designs/brick-outdoor-kitchen">Red-Brick Supper Club</Link>.</p>
      <p>The walls of the island face the same freeze-thaw cycle; <GuideLink slug="outdoor-kitchen-stucco-vs-stone-veneer">our comparison of stucco and stone in cold weather</GuideLink> compares two common claddings.</p>

      <h2 id="designs"><span className="n">05</span>Designs used past summer</h2>
      <ul className="srcs">
        <li><DesignLink slug="covered-pergola-grill-and-fireplace" />: grill under a pergola, with a fireplace and patio heater.</li>
        <li><DesignLink slug="backyard-grill-and-fire-pit-lounge" />: grill island and fire-pit seating for cooler evenings.</li>
      </ul>
      <p>Store tools by zone before you close the kitchen for winter: see section 04 of the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. Open the <Link className="link" href="/#designer">kitchen designer</Link> or see <Link className="link" href="/guides">all guides</Link>.</p>

      <h2 id="faq"><span className="n">06</span>Winterizing questions</h2>
      <h3>How do I winterize an outdoor kitchen sink?</h3>
      <p>Shut the supply, drain the line and the faucet, and dry the basin. Follow the plumber&apos;s drain plan.</p>
      <h3>What outdoor kitchen countertops work in cold climates?</h3>
      <p>Materials that take up little water. Ask for absorption and freeze-thaw data, as the countertop guide explains.</p>
      {AI_LINE}
      <Sources items={[SRC_IRC, SRC_PRICES, <>TileLetter and the countertop materials guide sources for freeze-thaw and stainless grades.</>, <>Danver product specifications for 304 and 316 stainless.</>]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}

/* ------------------------------------------------------------------ framing */

export const FRAME_TOC = [
  { id: "a", label: "Three ways to frame" },
  { id: "block", label: "Cinder block" },
  { id: "stud", label: "Steel stud and cement board" },
  { id: "kit", label: "Modular aluminum frames" },
  { id: "weight", label: "Slabs, pavers and decks" },
  { id: "vent", label: "Vents, fire and finish" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What framing parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function FrameGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Cinder block, steel stud and cement board, or a modular kit?</h2>
      <p className="big">An outdoor kitchen island needs a frame that will not burn, can carry the appliances, and suits the floor under it. Three common approaches are a concrete-block (cinder block) core, galvanized steel studs with cement board, and a factory modular frame. Napoleon&apos;s built-in manual says the cabinet frame, cabinet and countertop must be noncombustible, names materials such as steel studs, cement board, ceramic tile and marble, and says not to use wood or drywall.</p>
      <p>The frame is the DIY-friendly part of many builds: <GuideLink slug="can-you-build-your-own-outdoor-kitchen">can you build your own outdoor kitchen</GuideLink>. After the frame, compare <GuideLink slug="outdoor-kitchen-stucco-vs-stone-veneer">stucco vs stone veneer</GuideLink>.</p>

      <h2 id="block"><span className="n">02</span>Cinder block outdoor kitchens</h2>
      <p>A block core is the DIY path many 8 ft islands use. The calculator prices 8x8x16 concrete block and mason time for the core; veneer, stucco and stone finish hours have no public source, so the finish is Get a quote. Block is heavy. That is fine on a slab or well-built paver base, and a problem on a deck until the framing is checked. Draw the footprint with the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> before the core is laid. For an example, see <Link className="link" href="/designs/brick-outdoor-kitchen">a block-core kitchen finished in brick</Link>.</p>
      <p>Leave the ventilation openings the grill manual asks for. Napoleon asks for at least 10 sq in of ventilation on each end of the cabinet.</p>

      <h2 id="stud"><span className="n">03</span>Steel studs and cement board</h2>
      <p>Steel studs with cement board are the enclosure Napoleon names. Use cement board of the thickness the grill and finish makers specify; this site does not publish a single thickness because the manuals differ. Cover the board with a finish rated for outdoors: stucco, stone veneer or tile. Wood cladding is a look, not a grill surround: keep wood away from the firebox.</p>
      <p>The designer offers steel stud + cement board as a framing choice. That framing has no sourced dollar range yet, so it shows Get a quote.</p>

      <h2 id="kit"><span className="n">04</span>Modular aluminum or stainless frames</h2>
      <p>A modular island kit arrives as a finished frame. The sourced modular island kits on this site range from the price file&apos;s low to high. Kits are often lighter than a block-and-stone island, which is why they show up in deck plans, but the deck still needs a load check. The calculator treats a modular base as a bought unit, not a block core.</p>

      <h2 id="weight"><span className="n">05</span>Weight on a slab, pavers or a wood deck</h2>
      <p>On a concrete slab or patio, the usual question is a level, stable base. On a deck, the model code starts at 40 psf spread evenly, and an island is a concentrated load. Have the framing checked. See the <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink>. Countertop thickness adds weight; Dekton&apos;s data sheet lists 10.3 lb/ft² for a 20 mm slab and 15.8 lb/ft² for 30 mm (<GuideLink slug="outdoor-kitchen-countertop-materials">countertop guide</GuideLink>).</p>

      <h2 id="vent"><span className="n">06</span>Fire resistance, vents, stucco vs stone</h2>
      <ul className="check">
        <li><i />Noncombustible frame and counter around the grill (Napoleon, Weber)</li>
        <li><i />Vent panels sized from the grill manual, for propane or natural gas</li>
        <li><i />Finish chosen for climate: stucco is a coating over the board; stone veneer is heavier</li>
        <li><i />Clearances from the grill manual (<GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>)</li>
        <li><i />Cabinet height and depth from the maker (<GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink>)</li>
      </ul>
      <p>DIY block saves some labor if you can lay a true, level core. Steel stud and kits trade that labor for a lighter or faster frame. Get itemized quotes either way.</p>

      <h2 id="designs"><span className="n">07</span>Designs that show each frame</h2>
      <ul className="srcs">
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: 8 ft concrete-block island with stucco.</li>
        <li><DesignLink slug="small-deck-grill-and-prep-station" />: 8 ft modular island on a deck.</li>
        <li><DesignLink slug="kamado-charcoal-grill-and-prep-station" />: 12 ft masonry run with a kamado and gas grill.</li>
        <li><DesignLink slug="rustic-stone-outdoor-kitchen-with-charcoal-and-gas-grill" />: stone veneer over block, with charcoal and gas grills.</li>
      </ul>
      <p>Cabinet doors and drawers that sit in those frames are compared in <GuideLink slug="outdoor-kitchen-cabinet-materials">outdoor kitchen cabinet materials</GuideLink>. The floor under a block island is covered in <GuideLink slug="outdoor-kitchen-flooring-and-pavers">outdoor kitchen flooring and pavers</GuideLink>. Grill openings come from the spec sheet: see <GuideLink slug="built-in-grill-cutout-dimensions">built-in grill cutout dimensions</GuideLink>.</p>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link> or price block and kits in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">08</span>What framing parts cost</h2>
      <CostTable rows={[
        { id: "cmu-block", material: true, note: "8x8x16 block, per block. Count depends on the run." },
        { id: "modular-island-kit", note: "Modular island kit." },
        { id: "storage-drawers-and-doors", note: "Stainless storage that can sit in a framed opening." },
      ]} />
      <p>Steel-stud framing, cement board, stucco and stone veneer installation are Get a quote: we found no public source for those hours.</p>

      <h2 id="faq"><span className="n">09</span>Framing questions</h2>
      <h3>Can I build a cinder block outdoor kitchen myself?</h3>
      <p>Many people build the block core. Gas, electrical and plumbing still usually need permits and licensed trades. Keep the grill enclosure noncombustible.</p>
      <h3>What cement board thickness should an outdoor kitchen use?</h3>
      <p>The thickness in the grill manual and the finish maker&apos;s instructions. Do not use drywall.</p>
      {AI_LINE}
      <Sources items={[SRC_NAPOLEON, SRC_WEBER, SRC_DANVER, SRC_BLUESKY, SRC_PRICES, <>Trex, <A href={TREX_DECK}>decking installation guide</A>: deck loads referenced in the deck guide.</>]} />
      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
    </div>
  );
}
