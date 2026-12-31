/**
 * Seven guides from the Dec 29, 2026 search-validated batch:
 *   what fits in a 6 ft outdoor kitchen, straight vs L-shaped footprints, cabinet materials,
 *   flooring and pavers, lighting, backsplash height and materials, and built-in grill cut-outs.
 * Same pieces as the other guides: GUIDES entry, GUIDE_BODIES entry, body + TOC here.
 * Numbers come from documents the site already cites (NKBA, Danver, Blue Sky, Napoleon, Weber,
 * Traeger, NFPA, USDA, IRC, TileLetter, ASSDA) or from src/content/prices.json. No new figures are introduced.
 * Cut-out and clearance numbers are model-specific; readers are told to check the manufacturer's spec sheet.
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
const WEBER = "https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3";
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

function CostTable({ rows }: { rows: { id: string; material?: boolean; note: string; label?: string }[] }) {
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
                <td>{r.label ?? p?.label ?? r.id}</td>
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
      <p>Read from the documents already cited on this site, and checked again Dec 29, 2026. Product dimensions change by model and year, and local codes differ, so confirm with the maker&apos;s current spec sheet and your building department before you build.</p>
      <ol className="srcs">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ol>
    </>
  );
}

const SRC_NKBA = <>NKBA, <A href={NKBA}>Kitchen Planning Guidelines checklist</A>: seat width, knee space, work aisle, walkway, landing space, prep area, waste receptacles and lighting. A summary of the indoor guidelines.</>;
const SRC_DANVER = <>Danver, <A href={DANVER}>Product Specifications</A>: 304 stainless standard, 316 marine-grade upgrade, cabinet widths, heights, depths, doors and drawers.</>;
const SRC_BLUESKY = <>Blue Sky Outdoor Living, <A href={BLUESKY}>Specifications for outdoor kitchen cabinets</A>: cabinet widths and depths.</>;
const SRC_NAPOLEON = <>Napoleon, <A href={NAPOLEON}>Prestige Pro 665 built-in manual</A>, page 18: grill opening, ventilation openings, noncombustible enclosure, propane tank storage.</>;
const SRC_WEBER = <>Weber, <A href={WEBER}>Summit built-in installation manual</A>, page 3: noncombustible countertop, dimensions to finished surfaces, cut-out tolerance.</>;
const SRC_TRAEGER = <>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline build-in instructions</A>: combustibles, enclosed spaces, GFCI, counter depth, backsplash height. Model-specific.</>;
const SRC_NFPA = <>NFPA, <A href={NFPA_GRILL}>Grilling safety</A>: grill placement, long-handled tools, towels and mitts 3 ft from flames, ash disposal.</>;
const SRC_IRC = <>International Residential Code, <A href={IRC_R105}>IRC R105.1</A>: permits for electrical, gas, mechanical and plumbing work.</>;
const SRC_TILE = <>TileLetter, <A href={TILELETTER}>Standards and methods for exterior tile installations</A>: porcelain absorption, freeze-thaw, slope and drainage.</>;
const SRC_ASSDA = <>ASSDA, <A href={ASSDA}>Technical FAQ 6: Preventing coastal corrosion</A>: 316 stainless near surf, tea staining.</>;
const SRC_PRICES = <>GetOutdoorKitchen, <Link className="link" href="/cost-calculator#sources">sourced price file</Link>: dated retail and manufacturer prices behind each range.</>;

/* ------------------------------------------------------------------ 6 ft */

export const FIT_6_TOC = [
  { id: "a", label: "What fits in 6 ft" },
  { id: "plans", label: "Three 6 ft plans" },
  { id: "land", label: "Landing space, height and depth" },
  { id: "up", label: "When to step up to 8 ft" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

function SixFtPlan({ title, blocks }: { title: string; blocks: { label: string; w: number; fill: string }[] }) {
  const x0 = 24, s = 72;
  const placed = blocks.map((b, i) => ({ ...b, x: x0 + blocks.slice(0, i).reduce((sum, prev) => sum + prev.w, 0) * s }));
  return (
    <svg viewBox="0 0 500 150" role="img" aria-label={title}>
      <text x={x0} y={22} fontSize={14} fontWeight={650}>{title}</text>
      {placed.map((b) => (
        <g key={b.label}>
          <rect x={b.x} y={36} width={b.w * s} height={52} fill={b.fill} stroke="#8A7B66" strokeWidth={1.5} />
          <text x={b.x + (b.w * s) / 2} y={66} fontSize={10} textAnchor="middle">{b.label}</text>
        </g>
      ))}
      <rect x={x0} y={92} width={6 * s} height={40} fill="none" stroke="#8A7B66" strokeDasharray="5 4" />
      <text x={x0 + 3 * s} y={116} fontSize={12} textAnchor="middle">Walkway in front: at least 36 in (NKBA)</text>
    </svg>
  );
}

export function Fit6GuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What fits in a 6 ft outdoor kitchen?</h2>
      <p className="big">A 6 ft straight run is 72 in of counter. That is the short end of the size series on this site. Using the same labelled example as the counter dimensions guide, a 38 in grill opening plus NKBA landing of 15 in and 12 in is 38 + 15 + 12 = 65 in, which fits in 72 in, with little room for anything else. A sink, a fridge or a second cooker needs that leftover counter, or a longer run.</p>
      <p>Built-in grills need an opening wider than the cooking grate. Napoleon&apos;s Prestige Pro 665, for example, needs a grill opening 38 in wide. Start with the opening on your grill&apos;s spec sheet, not the marketing size. Place the pieces with the zones in the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. If you have a little more room, compare <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">what fits in an 8 ft outdoor kitchen</GuideLink>. To compare this length with other runs, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>

      <h2 id="plans"><span className="n">02</span>Three 6 ft plans</h2>
      <p>These drawings are planning sketches, not cabinet orders. Plan A uses the 38 + 15 + 12 = 65 in grill section from the counter dimensions guide. Plans B and C show what happens if one landing side is given up for a cooler or a side burner. Confirm every opening on the manufacturer&apos;s spec sheet.</p>
      <div className="cmp-wrap">
        <SixFtPlan title="Plan A · landing + grill + landing" blocks={[{ label: "15 in", w: 1.25, fill: "#F6F1E8" }, { label: "Grill 38 in", w: 3.17, fill: "#E8D9C4" }, { label: "12 in", w: 1.0, fill: "#F6F1E8" }, { label: "7 in", w: 0.58, fill: "#EFE6D8" }]} />
      </div>
      <div className="cmp-wrap">
        <SixFtPlan title="Plan B · grill + one landing + cooler" blocks={[{ label: "Grill", w: 2.7, fill: "#E8D9C4" }, { label: "Landing", w: 1.5, fill: "#F6F1E8" }, { label: "Cooler", w: 1.8, fill: "#D6E2EA" }]} />
      </div>
      <div className="cmp-wrap">
        <SixFtPlan title="Plan C · grill + one landing + side burner" blocks={[{ label: "Grill", w: 2.7, fill: "#E8D9C4" }, { label: "Landing", w: 1.6, fill: "#F6F1E8" }, { label: "Side burner", w: 1.7, fill: "#E8D9C4" }]} />
      </div>
      <p>A drop-in cooler needs no plumbing or power. A side burner uses gas and wants its own landing. Those extras fit on 72 in only if you give up landing on one side of the grill. Open the <Link className="link" href="/?layout=straight&ft=6#designer">kitchen designer at 6 ft</Link> and move the blocks to see what the preview can place.</p>

      <h2 id="land"><span className="n">03</span>Landing space, counter height and depth</h2>
      <p>NKBA&apos;s checklist asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other. Those figures are for indoor cooktops, so for a grill defer to its manual. The counter dimensions guide adds the labelled Napoleon 665 opening to those landings: 38 + 15 + 12 = 65 in. That grill section fits in a 72 in run, with about 7 in left. See <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions</GuideLink>.</p>
      <p>Counter height and depth come from the cabinet maker and the grill. Danver lists 27.88 in or 24.88 in cabinet depth including the door; Blue Sky lists 26 in. Traeger&apos;s build-in instructions for one pellet grill recommend 30 in of counter depth (24 in minimum). Read the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions guide</GuideLink> before you order cabinets. Standard outdoor kitchen height is the finished counter, not a single national number: Blue Sky lists 37 in overall with the top on.</p>

      <h2 id="up"><span className="n">04</span>When to step up to 8 ft</h2>
      <p>Landing on both sides of the labelled 38 in opening already fits in 72 in. Step up to 8 ft when you want a compact fridge, a sink, a second cooker, or more prep counter beside that grill section. An 8 ft run is 96 in, which is the next size in this series. If you have a little more room still, compare <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">what fits in a 10 ft outdoor kitchen</GuideLink>. A good size for an outdoor kitchen is the length that holds the appliances you will actually use, plus landing space and a walkway of at least 36 in in front (NKBA).</p>

      <h2 id="designs"><span className="n">05</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: the next size up, an 8 ft grill island.</li>
        <li><DesignLink slug="small-deck-grill-and-prep-station" />: an 8 ft modular station for a deck.</li>
      </ul>
      <p>See <Link className="link" href="/designs">all kitchen designs</Link>, or price a short run in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">06</span>What the parts cost</h2>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "The grill only. Confirm the cut-out on the spec sheet." },
        { id: "drop-in-cooler", note: "No plumbing or power needed." },
        { id: "side-burner", note: "Second cooker, if the openings still fit." },
        { id: "cmu-block", material: true, note: "Block for a DIY island core." },
      ]} />

      <h2 id="faq"><span className="n">07</span>6 ft outdoor kitchen questions</h2>
      <h3>Is a 6 ft outdoor kitchen island big enough?</h3>
      <p>For one grill with landing on both sides, yes, using the 38 + 15 + 12 = 65 in example from the counter dimensions guide. That leaves little room for a fridge, a sink or a second cooker. Compare 8 ft before you add those pieces.</p>
      <h3>What is a good size for an outdoor kitchen?</h3>
      <p>The size that holds your appliances, landing space and a 36 in walkway. This site also covers 8, 10, 12, 14 and 16 ft runs.</p>
      <h3>What is the standard outdoor kitchen height?</h3>
      <p>Cabinet makers publish their own finished heights. Blue Sky lists 37 in with the countertop on. Settle cabinet height, leg setting and top thickness together.</p>

      <Sources items={[SRC_NAPOLEON, SRC_NKBA, SRC_DANVER, SRC_BLUESKY, SRC_TRAEGER, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ straight vs L */

export const STRAIGHT_TOC = [
  { id: "a", label: "Straight vs L vs U" },
  { id: "patio", label: "Which footprint fits the patio" },
  { id: "zones", label: "Zones and landing space" },
  { id: "corner", label: "Corner dead space and depth" },
  { id: "seats", label: "Seating" },
  { id: "cost", label: "What drives the cost" },
  { id: "designs", label: "Designer presets" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function StraightGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Straight vs L-shaped outdoor kitchen: which footprint fits?</h2>
      <p className="big">A straight run puts every appliance in one line. An L-shape turns a corner. A U-shape adds a third run. The right footprint is the one that fits the patio after you add walkways, not the one that looks largest on a mood board.</p>
      <p>The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> names all five layouts. This page compares the three that people search as straight, corner and L-shaped outdoor kitchens. To compare footprints by length, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>. For a compact corner L, see <Link className="link" href="/designs/corner-outdoor-kitchen">a corner outdoor kitchen</Link>.</p>

      <h2 id="patio"><span className="n">02</span>Patio size</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Footprint</th><th>Patio it suits</th><th>Watch for</th></tr></thead>
          <tbody>
            <tr><td>Straight / straight-line / straight-run</td><td>A wall, a narrow patio, a first island</td><td>The cook walks the run; guests share the same aisle</td></tr>
            <tr><td>L-shaped / corner</td><td>A patio with a usable corner</td><td>The inside corner is hard to reach; count the shared square once</td></tr>
            <tr><td>U-shaped</td><td>A larger patio that can give the gap between the legs a work aisle</td><td>NKBA asks for 42 in for one cook and 48 in for two</td></tr>
          </tbody>
        </table>
      </div>
      <p>Walkways should be at least 36 in (NKBA). For L-shaped legs, see <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped outdoor kitchen dimensions</GuideLink>. For the gap between U-shape legs, see <GuideLink slug="u-shaped-outdoor-kitchen-dimensions">U-shaped outdoor kitchen dimensions</GuideLink>.</p>

      <h2 id="zones"><span className="n">03</span>Work zones and landing space</h2>
      <p>On a straight run, cold, wet, prep and hot sit in one line, so landing space beside the grill is the first thing that gets squeezed. An L-shape can put the grill on one leg and the sink or fridge on the other, which keeps guests off the cooking side if the return is a bar. Give each hot appliance landing counter: NKBA asks for at least 15 in on one side of a cooking surface and 12 in on the other (indoor figures; defer to the grill manual).</p>
      <p>For a 12 ft example of both shapes, see <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">what fits in a 12 ft outdoor kitchen</GuideLink>.</p>

      <h2 id="corner"><span className="n">04</span>Corner dead space and corner cabinet depth</h2>
      <p>Where two legs meet, a square of counter is shared. That corner is awkward landing space: you reach into it from two sides, and a grill lid or sink basin should not sit in it. Danver lists outdoor corner base cabinets in 27 in and 24 in depth versions, matching its standard base depths (27.88 in and 24.88 in, door included). Blue Sky lists a 52 in corner cabinet, 26 in deep. Keep the corner the same depth as the cabinets beside it so the top runs through without a step. The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> covers corner cabinet depth.</p>

      <h2 id="seats"><span className="n">05</span>Seating</h2>
      <p>A straight run can take a bar overhang on the guest side. An L-shape often seats people on the return. NKBA gives 24 in of width per seat and knee space of 12 in at a 42 in bar, 15 in at 36 in and 18 in at 30 in. Behind the seats it asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway.</p>

      <h2 id="cost"><span className="n">06</span>What drives material and linear-foot cost</h2>
      <p>Cost follows linear feet of cabinet, the finish, the appliances and the utilities. An L-shape of the same linear footage as a straight run still needs the corner cabinet, two walkways and often a longer utility path. Price the plan in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="designs"><span className="n">07</span>Designer presets</h2>
      <ul className="srcs">
        <li><Link className="link" href="/?layout=straight&ft=12#designer">Straight 12 ft in the designer</Link></li>
        <li><Link className="link" href="/?layout=l-shape&ft=12#designer">L-shaped 12 ft in the designer</Link></li>
        <li><Link className="link" href="/?layout=u-shape&ft=22#designer">U-shaped 22 ft in the designer</Link></li>
        <li><DesignLink slug="small-10-ft-grill-bar" />: a straight 10 ft grill bar.</li>
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: an L-shape with bar seating.</li>
        <li><DesignLink slug="u-shaped-outdoor-kitchen-with-bar" />: a U-shape with a bar.</li>
      </ul>
      <p>See <Link className="link" href="/designs">all kitchen designs</Link> and <Link className="link" href="/guides">all guides</Link>.</p>

      <h2 id="faq"><span className="n">08</span>Straight and L-shaped questions</h2>
      <h3>Is a straight outdoor kitchen better than an L-shape?</h3>
      <p>A straight run is simpler along a wall. An L-shape can split cooking from serving if you have a corner and room for the walkways. Neither is better until the patio is measured.</p>
      <h3>What is a corner outdoor kitchen?</h3>
      <p>Usually an L-shape that turns a patio corner. Plan the shared corner as storage, not as the grill&apos;s landing spot.</p>
      <h3>How deep should a corner cabinet be?</h3>
      <p>The same depth as the cabinets on each side. Danver lists 27 in and 24 in corner depths; Blue Sky lists 26 in.</p>

      <Sources items={[SRC_NKBA, SRC_DANVER, SRC_BLUESKY, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ cabinets */

export const CABINET_TOC = [
  { id: "a", label: "Cabinet materials" },
  { id: "steel", label: "304 vs 316 stainless" },
  { id: "other", label: "Polymer, powder-coat and masonry" },
  { id: "water", label: "Waterproofing and the coast" },
  { id: "mod", label: "Modular vs built-in" },
  { id: "size", label: "Door and drawer sizing" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function CabinetGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Outdoor kitchen cabinet materials</h2>
      <p className="big">Outdoor kitchen cabinets live in rain, sun and grease. The usual choices are stainless steel, a polymer or marine-grade panel, powder-coated aluminum, or a masonry island with access doors. Pick the material the maker rates for outdoors, then match doors and drawers to the openings in the spec sheet.</p>
      <p>Napoleon&apos;s built-in manual says the cabinet frame, cabinet and countertop around a built-in gas grill must be noncombustible, and names materials such as steel studs, cement board, ceramic tile and marble. Do not use wood or drywall as the grill enclosure. Coastal cabinet grade is covered with <Link className="link" href="/designs/coastal-outdoor-kitchen">a coastal outdoor kitchen</Link> and <GuideLink slug="outdoor-kitchen-materials-for-hot-humid-and-coastal-climates">hot, humid and coastal materials</GuideLink>. Kits vs a custom frame: <GuideLink slug="outdoor-kitchen-kits-vs-custom-built">outdoor kitchen kits vs custom-built</GuideLink>. Seasonal cabinet care: <GuideLink slug="outdoor-kitchen-maintenance-and-cleaning">maintenance and cleaning</GuideLink>.</p>

      <h2 id="steel"><span className="n">02</span>304 vs 316 stainless steel cabinets</h2>
      <p>Danver&apos;s outdoor cabinets are standard 20-gauge 304 stainless, with 316 marine grade as an upgrade. ASSDA says grade 316, or a grade with equivalent corrosion resistance, should be the minimum within about five kilometres of the surf. Grade 304 will probably become tea stained in a marine environment; tea staining is cosmetic and does not affect the metal&apos;s structure. Compare tops in the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>.</p>

      <h2 id="other"><span className="n">03</span>HDPE, marine polymer, powder-coated aluminum and masonry</h2>
      <p>Some modular island kits in the sourced price file are sold as HDPE or wood-grain polymer. Powder-coated aluminum and masonry islands with stainless access doors are also common. This site does not publish a weather rating for those materials beyond what a maker states in writing. Ask for the outdoor warranty, the fastener metal, and how the doors seal against rain. A masonry island still needs access doors for the grill valves and vents; see <GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">cinder block and cement board framing</GuideLink>.</p>

      <h2 id="water"><span className="n">04</span>Waterproof cabinets and coastal corrosion</h2>
      <p>Danver lists magnetic door closures and rain gaskets as standard on its outdoor cabinets. Ask any maker how water leaves the cabinet, and keep vents the grill manual requires unobstructed. Near salt water, specify 316 stainless for doors, drawers and hardware. Winter storage of covers and water lines is covered in the <GuideLink slug="winterizing-an-outdoor-kitchen-for-cold-climates">winterizing guide</GuideLink>.</p>

      <h2 id="mod"><span className="n">05</span>Modular vs built-in cabinets</h2>
      <p>A modular kit arrives as a finished frame. A built-in island is framed on site, then clad. Kits are often lighter, which is why they show up on decks, but the deck still needs a load check. Built-in masonry is heavy and belongs on a slab or a well-built paver base until a professional says otherwise.</p>

      <h2 id="size"><span className="n">06</span>Door and drawer sizing, depth, and a sink cabinet</h2>
      <p>Danver builds cabinets in 3 in width increments starting at 9 in. Depths are standard 27.88 in or optional 24.88 in, including the door. Blue Sky lists a 30 in standard cabinet, 34 in and 40 in grill cabinets, and a 52 in corner cabinet, all 26 in deep. Outdoor kitchen cabinet depth is the maker&apos;s number, then the grill cut-out from the spec sheet. A sink cabinet is a dedicated base: plan the bowl, the faucet and a drain before you order it. See the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> and the <GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing guide</GuideLink>.</p>
      <p>How to organize what goes in those cabinets is covered in section 04 of the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>.</p>

      <h2 id="designs"><span className="n">07</span>Designs that show cabinet finishes</h2>
      <ul className="srcs">
        <li><DesignLink slug="modern-outdoor-kitchen" />: handleless storage and porcelain counters.</li>
        <li><DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />: a pool-deck L with a sink and fridge.</li>
        <li><DesignLink slug="galley-two-wall-chef-outdoor-kitchen" />: two runs of cabinets with a chef aisle.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link> or price drawers, doors and kits in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">08</span>What cabinet parts cost</h2>
      <CostTable rows={[
        { id: "storage-drawers-and-doors", note: "Stainless storage drawers and doors." },
        { id: "access-doors", note: "Access doors for a masonry opening." },
        { id: "modular-island-kit", note: "Modular island kit." },
        { id: "paper-towel-drawer", label: "Paper-towel / utensil drawer", note: "Unpriced in the price file; shown as Get a quote." },
      ]} />

      <h2 id="faq"><span className="n">09</span>Cabinet questions</h2>
      <h3>Are outdoor kitchen cabinets waterproof?</h3>
      <p>They need to shed rain. Danver lists rain gaskets on its outdoor cabinets. Ask any maker how the doors seal and how water drains.</p>
      <h3>What depth are outdoor kitchen cabinets?</h3>
      <p>Danver lists 27.88 in or 24.88 in including the door. Blue Sky lists 26 in. The grill may ask for more; check the spec sheet.</p>
      <h3>Can outdoor kitchen cabinets include a sink?</h3>
      <p>Yes, with a sink base, a water supply and a drain. Plan the plumbing before the island is built.</p>

      <Sources items={[SRC_DANVER, SRC_BLUESKY, SRC_NAPOLEON, SRC_ASSDA, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ flooring */

export const FLOOR_TOC = [
  { id: "a", label: "Flooring that holds up" },
  { id: "cmp", label: "Pavers, concrete, tile, stone, deck" },
  { id: "slip", label: "Slip, grease and heat" },
  { id: "base", label: "Island on pavers vs a slab" },
  { id: "designs", label: "Designs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function FloorGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Outdoor kitchen flooring and pavers</h2>
      <p className="big">The floor under a grill has to stay stable, drain, and survive grease and heat. Common outdoor kitchen flooring options are pavers, stamped or broom-finished concrete, porcelain tile, natural stone, and deck boards. There is no single best floor: pick one rated for outdoors, then confirm the island can sit on it.</p>
      <p>Price the kitchen parts in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> and get a site quote for the floor. Grease and grit on the floor belong on the <GuideLink slug="outdoor-kitchen-maintenance-and-cleaning">maintenance and cleaning</GuideLink> checklist.</p>

      <h2 id="cmp"><span className="n">02</span>Pavers vs stamped concrete vs porcelain vs stone vs deck boards</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Floor</th><th>What to ask</th><th>Watch for</th></tr></thead>
          <tbody>
            <tr><td>Pavers</td><td>Base depth, edge restraint, and whether the island can sit on the finished field</td><td>A heavy island is a concentrated load; the base has to be built for it</td></tr>
            <tr><td>Stamped or broom concrete</td><td>Joints, slope away from the house, and a level pad for the island</td><td>Water that ponds will sit against the cabinets</td></tr>
            <tr><td>Porcelain tile</td><td>ANSI A137.1 absorption of 0.50% or less, and freeze-thaw data if winters freeze</td><td>TileLetter says water left on exterior tile in a cold climate will freeze and can cause the system to fail</td></tr>
            <tr><td>Natural stone</td><td>The supplier&apos;s written outdoor rating</td><td>Some stones take up water or stain from grease</td></tr>
            <tr><td>Deck boards</td><td>Load, heat and the grill manual</td><td>See the <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink></td></tr>
          </tbody>
        </table>
      </div>
      <p>TileLetter says exterior floors should slope so water leaves the surface: the TCNA Handbook uses language such as slope the slab for complete drainage, or slope a deck surface a minimum of 1/4 in per foot. Follow the project designer and the tile maker.</p>

      <h2 id="slip"><span className="n">03</span>Slip resistance, grease staining and heat near the grill</h2>
      <p>Ask the floor maker for a wet slip rating for the product you buy. This site does not publish a single coefficient. Grease from the grill stains some stones and unsealed concrete; ask how the surface is cleaned. Heat near the grill is a clearance question: NFPA says to place a grill well away from the home, deck railings, eaves and overhanging branches, and Napoleon says the countertop around a built-in grill must be noncombustible. Keep combustible deck boards out of the grill maker&apos;s clearance zone.</p>
      <p>Compare tops in the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>. Framing on a slab, pavers or a deck is covered in the <GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">framing guide</GuideLink>.</p>

      <h2 id="base"><span className="n">04</span>Building an island on existing pavers vs a slab</h2>
      <p>A block-and-stone island is heavy. The framing guide says that weight is fine on a slab or a well-built paver base, and a problem on a deck until the framing is checked. Existing patio pavers laid for foot traffic are not automatically a foundation. Ask a mason or engineer whether the base under those pavers can carry the island, or whether a pad or thickened slab is needed. Permits for a new slab or a structural change are a question for your building department; see <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">do you need a permit for an outdoor kitchen</GuideLink>.</p>
      <p>If that base already drains toward or away from the house, read <GuideLink slug="outdoor-kitchen-on-a-sloped-patio">leveling cabinets without flattening the patio</GuideLink>.</p>

      <h2 id="designs"><span className="n">05</span>Designs on different floors</h2>
      <ul className="srcs">
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: a block island that wants a level, stable base.</li>
        <li><DesignLink slug="backyard-grill-and-fire-pit-lounge" />: a grill island with a nearby seating zone.</li>
        <li><DesignLink slug="covered-pergola-grill-and-fireplace" />: a kitchen under a pergola, where the floor still has to drain.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link>, which offers pavers, concrete, flagstone or deck as the patio, or see <Link className="link" href="/guides">all guides</Link>.</p>

      <h2 id="faq"><span className="n">06</span>Flooring questions</h2>
      <h3>What is the best outdoor kitchen flooring?</h3>
      <p>The one rated for outdoors, able to drain, and able to carry the island. Pavers, concrete, porcelain, stone and deck boards can all work when the base and the grill clearances are right.</p>
      <h3>Can you build an outdoor kitchen on top of pavers?</h3>
      <p>Only if the paver base can carry the concentrated load. Have that checked before the island is set.</p>
      <h3>Are outdoor kitchen floor tiles OK in winter?</h3>
      <p>Porcelain that meets ANSI A137.1 (0.50% absorption or less) is the tile TileLetter calls safe in exterior freeze-thaw locations. Ask for the test data.</p>

      <Sources items={[SRC_TILE, SRC_NFPA, SRC_NAPOLEON, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ lighting */

export const LIGHT_TOC = [
  { id: "a", label: "Layered lighting" },
  { id: "task", label: "Task lighting over grill and prep" },
  { id: "led", label: "Under-counter LED and pendants" },
  { id: "power", label: "Low-voltage vs 120V, wet locations, GFCI" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What lighting costs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function LightGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Outdoor kitchen lighting: task, under-counter and ambient</h2>
      <p className="big">A usable night kitchen needs light on the grate and the board, a softer wash under the counter or along a backsplash, and ambient light so guests can see the bar. NKBA&apos;s indoor checklist says every work surface should be well illuminated with task and general lighting. Outdoors, add weather ratings and GFCI protection.</p>
      <p>Place the lights with the zones in the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. Circuit, outlet and burial rules live in the <GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>. A pavilion ceiling can carry a fan and lights: see <Link className="link" href="/designs/outdoor-kitchen-pavilion">an outdoor kitchen pavilion</Link>.</p>
      <p>The same walkways need a suitable surface; read about <GuideLink slug="outdoor-kitchen-flooring-and-pavers">slip resistance and grease on patio floors</GuideLink>.</p>

      <h2 id="task"><span className="n">02</span>Task lighting over the grill and prep</h2>
      <p>Put task light where the cook looks: over the grill grate and over the prep counter. A hood often includes lights; size the hood from the manuals in the <GuideLink slug="outdoor-kitchen-vent-hood-and-cover-guide">vent hood guide</GuideLink>. Keep fixtures out of the grill maker&apos;s heat and clearance zone, and follow the fixture maker&apos;s outdoor rating.</p>

      <h2 id="led"><span className="n">03</span>Under-counter LED strips, pergola lights and bar pendants</h2>
      <p>Under-counter LED strips light the cabinet faces and the floor in front of the island. Pergola or bar pendants give ambient light over stools. Backsplash lighting is a wall wash behind the counter; keep it clear of the grill lid swing and the exhaust gap in the grill manual. See the <GuideLink slug="outdoor-kitchen-backsplash-height-and-materials">backsplash guide</GuideLink>.</p>

      <h2 id="power"><span className="n">04</span>Low-voltage vs 120V, wet-location ratings and GFCI</h2>
      <p>Some landscape lights are low-voltage; many outdoor kitchen fixtures and hood lights are 120V. Have a licensed electrician decide which fixtures belong on which circuit, and confirm the edition of the code your city has adopted.</p>
      <p>The electrical guide already covers the dwelling rules this site cites: GFCI protection for outdoor receptacles, weather-resistant receptacles, while-in-use covers in wet locations, and wet-rated conductors outdoors. Outdoor kitchen lighting is wet-location work. Plan a GFCI-protected circuit before the finish goes on, and keep cords off the cooking area and the walkway. Permits for electrical work are covered under <A href={IRC_R105}>IRC R105.1</A>; ask your building department.</p>

      <h2 id="designs"><span className="n">05</span>Designs that use lighting</h2>
      <ul className="srcs">
        <li><DesignLink slug="game-day-tv-kegerator-bar" />: a pergola bar with power for a TV and lights.</li>
        <li><DesignLink slug="covered-pergola-grill-and-fireplace" />: a grill under a pergola.</li>
        <li><DesignLink slug="outdoor-kitchen-island-with-seating" />: a freestanding island that still needs power brought to it.</li>
        <li><DesignLink slug="tiki-bar-outdoor-kitchen" />: a covered bar with lighting and outdoor speakers.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link> or price lighting in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="cost"><span className="n">06</span>What lighting costs</h2>
      <CostTable rows={[
        { id: "lighting", note: "Lighting as priced in the sourced file. Fixture type and circuit work can still be by quote." },
        { id: "vent-hood", note: "A hood that may include lights." },
        { id: "gfci", material: true, note: "Weather-resistant GFCI receptacle." },
      ]} />

      <h2 id="faq"><span className="n">07</span>Lighting questions</h2>
      <h3>What outdoor kitchen lighting ideas work at night?</h3>
      <p>Task light on the grill and prep, under-counter LED, and ambient light over the bar or pergola. Rate every fixture for outdoor use.</p>
      <h3>Do outdoor kitchen lights need GFCI?</h3>
      <p>Outdoor receptacles at dwellings need GFCI protection under the NEC rules cited in the electrical guide. Have a licensed electrician confirm the adopted edition.</p>
      <h3>Can I use indoor LED strips outside?</h3>
      <p>Only if the maker rates that product for the wet or damp location you have. Read the listing.</p>

      <Sources items={[SRC_NKBA, SRC_IRC, SRC_PRICES, <>Electrical guide sources for GFCI, wet-location receptacles and outdoor wiring, checked Dec 28, 2026.</>]} />
    </div>
  );
}

/* ------------------------------------------------------------------ backsplash */

export const SPLASH_TOC = [
  { id: "a", label: "Backsplash height" },
  { id: "grill", label: "Behind the grill vs prep" },
  { id: "bar", label: "Raised bar backsplash" },
  { id: "mat", label: "Tile, stone and stainless" },
  { id: "heat", label: "Heat, grease and clearances" },
  { id: "designs", label: "Designs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function SplashGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Outdoor kitchen backsplash height and materials</h2>
      <p className="big">Backsplash height is set by the grill, not by taste. The counter dimensions guide already records one maker&apos;s numbers: Traeger&apos;s Timberline build-in instructions ask for at least 2 in between the grill and a backsplash for the exhaust, give a maximum backsplash height of 39 27/32 in so the lid can open, and note that the open lid reaches about 12 in behind the rear face of the grill barrel. Those figures belong to that pellet grill. Read the diagram on your own grill&apos;s spec sheet.</p>
      <p>The short version lives in the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions guide</GuideLink>. This page covers height behind the grill vs prep, a raised bar, materials, and heat. Tile and stucco splashes show up on <Link className="link" href="/designs/mediterranean-outdoor-kitchen">a Mediterranean outdoor kitchen</Link>. Stucco vs stone as a wall finish is in <GuideLink slug="outdoor-kitchen-stucco-vs-stone-veneer">stucco vs stone veneer</GuideLink>.</p>

      <h2 id="grill"><span className="n">02</span>Backsplash height behind grills vs prep</h2>
      <p>Behind a grill, leave the exhaust gap and lid swing the manual asks for, and keep the wall or splash noncombustible if the grill maker requires it. Napoleon&apos;s manual asks for a noncombustible cabinet frame, cabinet and countertop. Behind a prep sink, the splash is mainly a cleanable wall: height is a design choice once clearances are met. A wall-mounted splash sits on the house or a privacy wall; an island splash sits on a raised back. Both still have to respect the grill.</p>

      <h2 id="bar"><span className="n">03</span>Raised bar backsplash as a seating divider</h2>
      <p>A raised ledge on the guest side can hide the cook&apos;s mess and give stools a back. It is not a substitute for knee space. NKBA asks for 12 in of knee space at a 42 in bar, 15 in at 36 in and 18 in at 30 in, and 24 in of width per seat. Size the overhang with the fabricator. See the dimensions guide for bar numbers.</p>

      <h2 id="mat"><span className="n">04</span>Tile vs stone vs stainless backsplash</h2>
      <p>Tile can work if both the tile and the setting are right. TileLetter says porcelain that meets ANSI A137.1 (0.50% absorption or less by ASTM C373) is safe in exterior freeze-thaw locations. Stone needs the supplier&apos;s outdoor rating. Stainless needs a grade that suits the site: Danver uses 304 as standard and 316 as a marine upgrade, and ASSDA says 316 or equivalent should be the minimum within about five kilometres of the surf. Compare full tops in the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>.</p>

      <h2 id="heat"><span className="n">05</span>Heat, grease and clearance rules</h2>
      <p>Grease lands on the splash behind a grill, so pick a surface you can wipe. Heat and combustibles are clearance questions: NFPA says to place a grill well away from the home and out from under eaves, and Traeger says not to install its built-in grills on or near combustible siding or window frames. If the kitchen sits against the house, read <GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances and distance from the house</GuideLink> and look at <DesignLink slug="outdoor-kitchen-against-house-wall">a back-wall patio design</DesignLink>.</p>

      <h2 id="designs"><span className="n">06</span>Designs with a back wall or island splash</h2>
      <ul className="srcs">
        <li><DesignLink slug="outdoor-kitchen-against-house-wall" />: a run against the house, where the splash is also a heat shield.</li>
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: an L-shape with a bar return.</li>
        <li><DesignLink slug="outdoor-kitchen-island-with-seating" />: a freestanding island; a raised splash can divide cook and guests.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link> or price the kitchen in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Backsplash fabrication is often Get a quote.</p>

      <h2 id="faq"><span className="n">07</span>Backsplash questions</h2>
      <h3>How high should an outdoor kitchen backsplash be?</h3>
      <p>Low enough for the lid to open, and far enough from the grill for the exhaust gap in the manual. Traeger&apos;s figures above are for one pellet grill only.</p>
      <h3>What backsplash tile works outdoors?</h3>
      <p>Porcelain that meets the absorption limit TileLetter cites, set for exterior use, with freeze-thaw data if winters freeze.</p>
      <h3>Do I need a backsplash on an island?</h3>
      <p>Not always. A raised splash helps as a seating divider and a grease shield. It still has to clear the lid.</p>

      <Sources items={[SRC_TRAEGER, SRC_NAPOLEON, SRC_TILE, SRC_ASSDA, SRC_DANVER, SRC_NKBA, SRC_NFPA, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ cutouts */

export const CUT_TOC = [
  { id: "a", label: "How cut-outs work" },
  { id: "size", label: "Grill size class vs opening" },
  { id: "jacket", label: "Insulated jackets" },
  { id: "vent", label: "Vent panels" },
  { id: "other", label: "Side burner and drawer cut-outs" },
  { id: "designs", label: "Designs" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function CutGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Built-in grill cutout dimensions and island openings</h2>
      <p className="big">A built-in grill does not drop into a hole the width of the cooking grate. The island opening is a width, a depth and a height from the manufacturer&apos;s spec sheet, measured to finished surfaces. Confirm those three numbers on the sheet for the grill you buy before any cabinet is ordered.</p>
      <p>The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> already shows why: Napoleon&apos;s Prestige Pro 665 lists a grill opening 38 in wide, 20⅝ in deep and 8⅞ in high, and Weber&apos;s Summit built-in manual says all dimensions are to finished surfaces and carry a tolerance of plus or minus 1/4 in. Those are model-specific examples, not a rule for every 30, 32, 36, 40 or 42 in grill. A four-cooker L still starts from each spec sheet: see <Link className="link" href="/designs/grill-griddle-smoker-and-pizza-oven-outdoor-kitchen">a grill, griddle, smoker and pizza oven kitchen</Link>. DIY builders still mark those openings before the frame is closed: <GuideLink slug="can-you-build-your-own-outdoor-kitchen">can you build your own outdoor kitchen</GuideLink>.</p>

      <h2 id="size"><span className="n">02</span>How cutout width, depth and height relate to grill size class</h2>
      <p>Retail names such as 30, 32, 36, 40 and 42 in describe a size class. The cut-out is usually larger than the grate and includes the trim or frame overlap the manual shows. Napoleon notes that accessory frames overlap the opening by 1¾ in on all four sides on that model. Depth has to clear the firebox and leave the counter depth the grill asks for. Height is the drop from the finished counter to the support the manual specifies. Weber&apos;s Summit built-in manual says the grill frame rests directly on the island structure&apos;s finished top surface, and not to support the grill from the bottom.</p>
      <p>Search results for a brand name plus “cutout dimensions” still have to be checked against the current spec sheet. Models change. Do not copy a number from another brand or another year.</p>

      <h2 id="jacket"><span className="n">03</span>Insulated jackets for combustible islands</h2>
      <p>If a grill must sit in or near a combustible island, some makers offer an insulated jacket or specify a minimum distance. Use only what your grill&apos;s manual allows. Napoleon says a built-in grill is designed for noncombustible enclosures only. The <GuideLink slug="outdoor-kitchen-vent-hood-and-cover-guide">vent hood guide</GuideLink> and the <GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">framing guide</GuideLink> cover jackets and noncombustible frames.</p>

      <h2 id="vent"><span className="n">04</span>Vent panels and island vent openings</h2>
      <p>Built-in gas grills need cabinet ventilation. Napoleon asks for a minimum of 10 sq in of ventilation on each end of the cabinet, and at least 5 sq in of opening for side-burner combustion air. Follow your appliance&apos;s manual for the size and position of vents, including any difference between natural gas and propane. Leave those openings clear of stored bags and liners. See the <GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>.</p>

      <h2 id="other"><span className="n">05</span>Side burner, drawer and access cut-outs</h2>
      <p>A side burner has its own opening. Napoleon lists a side-burner opening of 12¾ by 16½ by 4½ in for the accessory on that page. Drawers, trash pull-outs and access doors have cut-outs from the cabinet or accessory maker, not from the grill. Counter depth still has to fit: Traeger recommends 30 in (24 in minimum) for one built-in pellet grill. Add the openings with the method in <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">what fits in an 8 ft outdoor kitchen</GuideLink>.</p>

      <h2 id="designs"><span className="n">06</span>Designs where the opening sets the run</h2>
      <ul className="srcs">
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: an 8 ft island where the grill opening takes a large share of the run.</li>
        <li><DesignLink slug="small-10-ft-grill-bar" />: a 10 ft bar with a 30 in class grill.</li>
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: a grill cabinet on the main leg of an L.</li>
      </ul>
      <p>Open the <Link className="link" href="/#designer">kitchen designer</Link> or price the grill in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>.</p>

      <h2 id="faq"><span className="n">07</span>Cutout questions</h2>
      <h3>Where do I find built-in grill cutout dimensions?</h3>
      <p>On the manufacturer&apos;s spec sheet or installation manual for that model. Do not use the cooking-grate width.</p>
      <h3>Do I need an insulated jacket?</h3>
      <p>Only if the grill manual requires or allows one for the enclosure you are building. Combustible islands are a manual and code question for a licensed installer.</p>
      <h3>What size should an outdoor kitchen island vent panel be?</h3>
      <p>The size and position in the grill manual. Napoleon&apos;s example above is model-specific.</p>

      <Sources items={[SRC_NAPOLEON, SRC_WEBER, SRC_TRAEGER, SRC_DANVER, SRC_BLUESKY, SRC_PRICES]} />
    </div>
  );
}
