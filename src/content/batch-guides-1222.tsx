/**
 * Seven guides from the Dec 22, 2026 search-validated batch:
 *   what fits in an 8 / 10 / 12 ft outdoor kitchen, clearances and distance from the house,
 *   electrical and GFCI, plumbing and sinks, gas line and fuel.
 * Same pieces as the other guides: GUIDES entry, GUIDE_BODIES entry, body + TOC here.
 * Numbers come from documents the site already cites (NKBA checklist, Danver, Blue Sky, Napoleon, Weber,
 * Traeger, NFPA, IRC, the oven manuals) or from src/content/prices.json. No new figures are introduced.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { GuideLink, MaybeCalc } from "@/components/FindBuilder";
import { TRAEGER_BUILD_IN, type GuideBodyProps } from "./guide-links";
import { getDesign } from "./designs";
import prices from "./prices.json";

const NKBA = "https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf";
const DANVER = "https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf";
const BLUESKY = "https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets";
const NAPOLEON = "https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html";
const WEBER = "https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3";
const NFPA_GRILL = "https://www.nfpa.org/education-and-research/home-fire-safety/grilling";
const NFPA_1 = "https://www.nfpa.org/news-blogs-and-articles/blogs/2019/05/31/nfpa-1-proper-use-and-location-of-grills-and-other-cooking-equipment-firecodefridays";
const IRC_R105 = "https://codes.iccsafe.org/content/IRC2021P2/chapter-1-scope-and-administration";
const CBO_MANUAL = "https://cdn.shopify.com/s/files/1/2257/1205/files/Chicago_Brick_Oven_CBO_750_Countertop_Wood_Fired_Pizza_Oven_CBO_O_CT_750_User_Manual.pdf?v=1585627636";
const MUGNAINI_MANUAL = "https://www.mugnaini.com/wp-content/uploads/2021/12/All-Models-Wood-Fired-PA-Oven-Installation-Manual.pdf";
const TREX_DECK = "https://cdn.shopify.com/s/files/1/0679/8937/3105/files/2026_Trex_Decking_Installation_Guide.pdf?v=1774377844";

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
export function PriceRange({ id, material = false }: { id: string; material?: boolean }) {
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
const SRC_WEBER = <>Weber, <A href={WEBER}>Summit built-in installation manual</A>, page 3: noncombustible countertop, dimensions to finished surfaces.</>;
const SRC_TRAEGER = <>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline build-in instructions</A>: combustibles, enclosed spaces, counter depth.</>;
const SRC_NFPA = <>NFPA, <A href={NFPA_GRILL}>Grilling safety</A>: grill placement, children and pets, ash disposal.</>;
const SRC_NFPA1 = <>NFPA, <A href={NFPA_1}>NFPA 1 explainer on grills</A>: balconies, overhangs and distance from a structure outside one- and two-family dwellings.</>;
const SRC_IRC = <>International Residential Code, <A href={IRC_R105}>IRC R105.1</A>: permits for electrical, gas, mechanical and plumbing work.</>;
const SRC_PRICES = <>GetOutdoorKitchen, <Link className="link" href="/cost-calculator#sources">sourced price file</Link>: dated retail and manufacturer prices behind each range.</>;

/* ------------------------------------------------------------------ 8 ft */

function Fit8Layouts() {
  const colors=["#EFE6D6","#FBF8F2","#C9B79C","#FBF8F2"];
  const rows:[string,[number,string][]][]=[
    ["A. Grill and drop-in cooler",[[24,"Cooler"],[15,"15 in"],[30,"Grill"],[27,"Landing"]]],
    ["B. Grill and compact fridge",[[24,"Fridge"],[15,"15 in"],[30,"Grill"],[27,"Landing"]]],
    ["C. Grill and small sink",[[18,"Sink"],[30,"Prep"],[30,"Grill"],[18,"18 in"]]],
  ];
  return (
    <svg viewBox="0 0 440 270" role="img" aria-label="Three 96 inch layouts. A: 24 inch cooler, 15 inch counter, 30 inch grill, 27 inch counter. B: 24 inch fridge, 15 inch counter, 30 inch grill, 27 inch counter. C: 18 inch sink, 30 inch counter, 30 inch grill, 18 inch counter.">
      {rows.map(([title,parts],i)=>{
        let x=16;
        const y=12+i*86;
        return <g key={title}>
          <text x={16} y={y+16} fontSize={16} fontWeight={650}>{title}</text>
          {parts.map(([w,label],j)=>{
            const left=x; x+=w*4.25;
            return <g key={j}>
              <rect x={left} y={y+26} width={w*4.25} height={46} fill={label==="Grill"?"#C9B79C":colors[j%2]} stroke="#8A7B66" />
              <text x={left+w*4.25/2} y={y+54} fontSize={14} textAnchor="middle">{label}</text>
            </g>;
          })}
        </g>;
      })}
    </svg>
  );
}

export const FIT_8_TOC = [
  { id: "a", label: "What fits in 8 ft" },
  { id: "add", label: "Add up the parts" },
  { id: "layouts", label: "Three 8 ft layouts, drawn" },
  { id: "crowd", label: "8 ft outdoor kitchen with a sink" },
  { id: "island", label: "8 ft island and seating" },
  { id: "clear", label: "Clearances and power" },
  { id: "designs", label: "8 ft and 10 ft designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function Fit8GuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What fits in an 8 ft outdoor kitchen?</h2>
      <p className="big">An 8 ft straight run is 96 in of counter. That comfortably holds one grill and landing space beside it, and usually one small cold or storage piece such as a drop-in ice bin or a compact fridge. A full sink, a grill and a side burner together tend to crowd 8 ft, because each hot or wet appliance wants counter next to it.</p>
      <p>The exact fit depends on your grill. Built-in grills need an opening wider than the cooking grate: Napoleon&apos;s Prestige Pro 665, for example, needs a grill opening 38 in wide (<A href={NAPOLEON}>manual</A>). Start with the opening in your grill&apos;s manual, not the grill&apos;s marketing size. For how cut-outs relate to grill size class, see <GuideLink slug="built-in-grill-cutout-dimensions">built-in grill cutout dimensions</GuideLink>. Once the pieces fit, place them with the zones and landing space in the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. If you have a little more room, compare <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">what fits in a 10 ft outdoor kitchen</GuideLink>. On a tighter patio, see <GuideLink slug="what-fits-in-a-6-ft-outdoor-kitchen">what fits in a 6 ft outdoor kitchen</GuideLink>. To compare this length with other runs, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>

      <h2 id="add"><span className="n">02</span>Add up the parts</h2>
      <p>The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter dimensions guide</GuideLink> explains how a run length is the sum of its cabinets. For a first estimate of an 8 ft run, add:</p>
      <ol className="steps">
        <li><b>The grill opening</b>, from the manual.</li>
        <li><b>Landing counter beside the grill.</b> NKBA&apos;s checklist asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other. Those figures are for indoor cooktops, so for a grill defer to its manual.</li>
        <li><b>One compact cold or storage piece</b>, if there is room left: a drop-in ice bin, a narrow fridge, or drawers and doors.</li>
        <li><b>End walls and fillers</b>, which take some of the 96 in.</li>
      </ol>
      <p>Our <DesignLink slug="budget-diy-8-ft-grill-island">Weekend DIY Budget Grill Island</DesignLink> is an 8 ft concrete-block run with a 30 in grill and a drop-in cooler, which needs no plumbing or power.</p>

      <h2 id="layouts"><span className="n">03</span>Three 8 ft outdoor kitchen layouts, drawn</h2>
      <p>An 8 ft run can be laid out in more than one way. Each strip below starts with a 30 in grill and the 15 in and 12 in of landing counter NKBA asks for on either side of a cooking surface: 30 + 15 + 12 = 57 in, leaving 39 in of the 96 in. The widths for fridges and sinks are examples to measure against your own appliances; subtract end walls and fillers before ordering.</p>
      <figure className="zones">
        <Fit8Layouts />
        <figcaption>Three example layouts for a 96 in run. Grill sizes here are nominal; use the cut-out in the grill manual. If the real grill opening is larger, take the difference from the remaining counter.</figcaption>
      </figure>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Layout</th><th>Example widths, left to right</th><th>Utilities</th></tr></thead>
          <tbody>
            <tr><td>Grill and drop-in cooler</td><td>24 in cooler + 15 in landing + 30 in grill + 27 in landing = 96 in</td><td>Fuel for the grill; the cooler needs no water or outlet</td></tr>
            <tr><td>Grill and compact fridge</td><td>24 in fridge + 15 in landing + 30 in grill + 27 in landing = 96 in</td><td>Fuel for the grill and a GFCI-protected outlet for the fridge</td></tr>
            <tr><td>Grill and small sink</td><td>18 in sink + 30 in counter + 30 in grill + 18 in landing = 96 in</td><td>Fuel for the grill, plus water and a drain for the sink</td></tr>
          </tbody>
        </table>
      </div>
      <p>A rolling cart beside either end adds serving or prep space without lengthening the built-in counter. Keep it outside the clearances in the grill&apos;s manual.</p>

      <h2 id="crowd"><span className="n">04</span>Can an 8 ft outdoor kitchen have a sink?</h2>
      <p>A sink is useful, but it brings a faucet, a water line and a drain, and NKBA asks for a continuous prep section at least 36 in wide next to a sink. Add a side burner and the landing space each appliance needs, and 96 in goes quickly. If you want a sink, look at <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">what fits in 10 ft</GuideLink> or an L-shape, and read the <GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing and sink guide</GuideLink>. Water and drain hookups belong with a licensed plumber.</p>
      <p>A drop-in ice bin or cooler is the easy cold option at this size: it needs no water, drain or outlet.</p>

      <h2 id="island"><span className="n">05</span>8 ft outdoor kitchen island and seating</h2>
      <p>An 8 ft island needs access on all sides. Our designer draws an island 3 ft (36 in) deep. With one cook&apos;s 42 in work aisle on the cooking side, the depth is 36 + 42 = 78 in before adding anything on the other sides. NKBA also asks for at least 36 in walkways.</p>
      <p>For seating, NKBA asks for 24 in of width per person, so an 8 ft island has room for at most four seats along one side (96 ÷ 24 = 4), and fewer if the grill or knee space rules out part of that side. Knee space depends on height: 15 in deep for a 36 in counter and 12 in deep for a 42 in counter. Allow 32 in from the counter edge to an obstruction behind seated guests, or 44 in if people walk behind them.</p>
      <p>If your patio slopes, keep the island&apos;s counter level while leaving the floor draining; see <GuideLink slug="outdoor-kitchen-on-a-sloped-patio">building an outdoor kitchen on a sloped patio</GuideLink>.</p>
      <p>Try an example in the designer: <Link className="link" href={"/?layout=island&ft=8&bar=1&seats=2&frame=concrete-block&clad=stone-veneer&top=granite&patio=flagstone&cook=built-in-gas-grill&grill=30&store=outdoor-refrigerator&cover=open&comfort=&gfci=1&arr=outdoor-refrigerator,built-in-gas-grill#designer"}>an 8 ft island with a fridge and two seats</Link>, or <Link className="link" href={"/?layout=straight&ft=8&bar=0&seats=0&frame=concrete-block&clad=stone-veneer&top=granite&patio=flagstone&cook=built-in-gas-grill&grill=30&store=sink-and-faucet&cover=open&comfort=&gfci=1&arr=sink-and-faucet,built-in-gas-grill#designer"}>a straight 8 ft run with a sink and grill</Link>. Both open with example finishes you can change.</p>

      <h2 id="clear"><span className="n">06</span>Clearances and power checklist</h2>
      <ul className="check">
        <li><i />Grill clearances to siding, railings and anything else that can burn, from the grill&apos;s manual (<GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>)</li>
        <li><i />Walkway in front of the run: NKBA asks for at least 36 in</li>
        <li><i />A GFCI-protected outdoor outlet if you add a fridge, installed by a licensed electrician (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>)</li>
        <li><i />Propane or natural gas decided, with gas hookups by a licensed gas fitter (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>)</li>
        <li><i />Counter beside the built-in gas grill is noncombustible</li>
        <li><i />Deck framing checked if the island sits on a deck (<GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink>)</li>
      </ul>

      <h2 id="designs"><span className="n">07</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: 8 ft straight run, grill and drop-in cooler.</li>
        <li><DesignLink slug="small-deck-grill-and-prep-station" />: 8 ft modular grill station for a deck.</li>
        <li><DesignLink slug="small-10-ft-grill-bar" />: 10 ft straight run with bar seating, if you have a little more room.</li>
      </ul>
      <p>Open either one in the designer with “Start from this layout”, or see <Link className="link" href="/designs">all kitchen designs</Link>.</p>

      <h2 id="cost"><span className="n">08</span>What the parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Planning ranges, not quotes.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "The grill only." },
        { id: "freestanding-gas-grill", note: "A lower-cost grill that can sit beside a simple island." },
        { id: "drop-in-cooler", note: "No plumbing or power needed." },
        { id: "outdoor-refrigerator", note: "Needs a GFCI-protected outlet." },
        { id: "bar-sink", note: "A small sink; water and drain installation not included." },
        { id: "sink-and-faucet", note: "Sink with faucet; plumbing installation not included." },
        { id: "rolling-prep-cart", note: "Movable extra prep and serving space." },
        { id: "cmu-block", material: true, note: "Block for a DIY island core." },
      ]} />

      <h2 id="faq"><span className="n">09</span>8 ft outdoor kitchen questions</h2>
      <h3>Can you fit a sink in an 8 ft outdoor kitchen?</h3>
      <p>Sometimes, if the grill is small and you give up cold storage, but the sink and its prep space compete with landing space beside the grill. Many 8 ft layouts use a drop-in ice bin instead.</p>
      <h3>How deep is an 8 ft outdoor kitchen?</h3>
      <p>Depth depends on the cabinets. Our designer draws a straight run 2.5 ft deep and an island 3 ft deep. A bar overhang adds to that depth, and the cook needs a work aisle in front.</p>
      <h3>How many people can sit at an 8 ft outdoor kitchen?</h3>
      <p>At NKBA&apos;s 24 in per seat, up to four along one 96 in side. Count only the part of the edge with knee space, away from hot appliances.</p>
      <h3>Is 8 ft big enough for a fridge?</h3>
      <p>Often a compact one, next to a grill and landing space. Check the fridge&apos;s width and ventilation needs in its manual.</p>

      <p>Back to <Link className="link" href="/guides">all outdoor kitchen guides</Link>.</p>
      <p className="small muted">This guide was drafted with AI assistance using the planning guidelines and maker documents listed below, which makes it easier to compare several 8 ft layouts side by side.</p>

      <Sources items={[SRC_NAPOLEON, SRC_NKBA, SRC_DANVER, SRC_BLUESKY, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ 10 ft */

export const FIT_10_TOC = [
  { id: "a", label: "What fits in 10 ft" },
  { id: "add", label: "A typical 10 ft mix" },
  { id: "bar", label: "Bar seating" },
  { id: "util", label: "Utilities" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function Fit10GuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What fits in a 10 ft outdoor kitchen?</h2>
      <p className="big">A 10 ft straight run is 120 in of counter. That is usually enough for a built-in grill, a fridge or ice bin, and comfortable landing space, and a bar sink can fit if the other pieces are compact. Bar seating can go on the guest side.</p>
      <p>Place those pieces with the zones, landing space and guest aisle in the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. On a tighter patio, see <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">what fits in an 8 ft outdoor kitchen</GuideLink>. To compare this length with other runs, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>

      <h2 id="add"><span className="n">02</span>A typical 10 ft mix</h2>
      <p>Add up the parts the way the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> describes:</p>
      <ul className="check">
        <li><i />A built-in grill, sized by its opening in the manual</li>
        <li><i />Landing counter beside it: NKBA asks for at least 15 in on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to the grill manual)</li>
        <li><i />An outdoor fridge, or a drop-in ice bin if you want no wiring or plumbing</li>
        <li><i />Optionally a bar sink, with a prep section; NKBA asks for a continuous prep section at least 36 in wide next to a sink</li>
      </ul>
      <p>Compare with <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">8 ft</GuideLink> and <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">12 ft</GuideLink>. For fridge cut-outs, see the <GuideLink slug="outdoor-fridge-for-outdoor-kitchen">outdoor fridge guide</GuideLink>.</p>

      <h2 id="bar"><span className="n">03</span>Bar seating on a 10 ft run</h2>
      <p>NKBA gives 24 in of width for each seat, so a 10 ft (120 in) counter is wide enough for several stools. Leave knee space under the overhang: NKBA asks for 12 in at a 42 in bar, 15 in at 36 in and 18 in at 30 in. Behind the seats, it asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway.</p>

      <h2 id="util"><span className="n">04</span>Utility rough-ins</h2>
      <p>Plan the utilities before the block or cabinets go up. A fridge needs a GFCI-protected outlet (<GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>), a sink needs water and a drain (<GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing guide</GuideLink>), and a gas grill needs propane or a gas line (<GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>).</p>
      <p>Before starting the build, check <GuideLink slug="can-you-build-your-own-outdoor-kitchen">which outdoor kitchen jobs need a licensed pro</GuideLink>.</p>

      <h2 id="designs"><span className="n">05</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="small-10-ft-grill-bar" />: 10 ft straight run with a 30 in grill, ice bin, fridge and three bar seats.</li>
        <li><DesignLink slug="built-in-griddle-and-breakfast-bar" />: 10 ft run built around a flat-top griddle and breakfast bar.</li>
        <li><DesignLink slug="backyard-grill-and-fire-pit-lounge" />: 10 ft grill island with a nearby fire-pit seating zone.</li>
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: a simpler 8 ft island.</li>
      </ul>
      <p>See <Link className="link" href="/designs">all kitchen designs</Link>.</p>

      <h2 id="cost"><span className="n">06</span>What the parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Planning ranges, not quotes.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "The grill only." },
        { id: "outdoor-refrigerator", note: "Needs a GFCI-protected outlet." },
        { id: "drop-in-cooler", note: "No plumbing or power needed." },
        { id: "bar-sink", note: "The sink only; faucet and plumbing are separate." },
        { id: "sink-and-faucet", note: "Sink with faucet." },
        { id: "dining-set-and-bar-stools", note: "Seating." },
      ]} />

      <h2 id="faq"><span className="n">07</span>10 ft outdoor kitchen questions</h2>
      <h3>Can a 10 ft outdoor kitchen have a sink and a fridge?</h3>
      <p>Often yes, with a compact grill and careful landing space. Lay out the appliance openings from their manuals first.</p>
      <h3>How many bar stools fit on a 10 ft island?</h3>
      <p>At NKBA&apos;s 24 in per seat, up to five seats fit along 120 in if nothing blocks them, though three or four is more comfortable.</p>

      <Sources items={[SRC_NKBA, SRC_NAPOLEON, SRC_DANVER, SRC_BLUESKY, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ 12 ft */

export const FIT_12_TOC = [
  { id: "a", label: "What fits in 12 ft" },
  { id: "shape", label: "Straight vs L-shaped" },
  { id: "zones", label: "Hot and cold zones" },
  { id: "clear", label: "Walkways" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "faq", label: "Questions" },
  { id: "sources", label: "Sources" },
];

export function Fit12GuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What fits in a 12 ft outdoor kitchen?</h2>
      <p className="big">A 12 ft run is 144 in of counter. That is usually enough for a built-in grill plus a second cooking appliance such as a pizza oven, griddle or side burner, along with a sink, a fridge and landing space. As an L-shape, the same footage can separate cooking from serving and bar seating.</p>
      <p>To compare this length with other runs, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>. For a 12 ft Mediterranean run with a pizza oven, see <Link className="link" href="/designs/mediterranean-outdoor-kitchen">a Mediterranean outdoor kitchen</Link>.</p>
      <p>If you are deciding between buying a ready-made island and building one, compare <GuideLink slug="outdoor-kitchen-kits-vs-custom-built">outdoor kitchen kits and custom-built islands</GuideLink>.</p>

      <h2 id="shape"><span className="n">02</span>12 ft straight vs 12 ft L-shaped</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Shape</th><th>How it works</th><th>Watch for</th></tr></thead>
          <tbody>
            <tr><td>Straight</td><td>Everything in one line along a wall or patio edge</td><td>The cook walks along the run; keep landing space beside each hot appliance</td></tr>
            <tr><td>L-shaped</td><td>A main leg and a return leg meet at a corner</td><td>Keep the inside corner reachable; walkway of at least 36 in along the open sides (NKBA)</td></tr>
          </tbody>
        </table>
      </div>
      <p>The <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> compares all five layouts.</p>

      <h2 id="zones"><span className="n">03</span>Hot and cold zones</h2>
      <p>Group the hot appliances together and keep fridges, kegerators and ice away from them where you can, with prep or storage between. Give each hot appliance landing counter: NKBA asks for at least 15 in on one side of a cooking surface and 12 in on the other, and a prep section at least 36 in wide next to a sink.</p>
      <p>A pizza oven adds its own clearances and a landing spot by the mouth; see the <GuideLink slug="wood-fired-outdoor-kitchen">wood-fired guide</GuideLink>.</p>
      <p>Stepping down a size? See <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">what fits in a 10 ft outdoor kitchen</GuideLink>. Going bigger? See <GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">what fits in a 14 ft outdoor kitchen</GuideLink> and <GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">16 ft</GuideLink>.</p>

      <h2 id="clear"><span className="n">04</span>Walkways and seating</h2>
      <p>NKBA&apos;s checklist asks for a walkway of at least 36 in, a work aisle of 42 in for one cook and 48 in for two, and 32 to 44 in behind seats depending on whether anyone passes. Each seat needs 24 in of width. Distance from the house and overhead clearances are covered in the <GuideLink slug="outdoor-kitchen-distance-from-house-and-clearances">clearances guide</GuideLink>.</p>

      <h2 id="designs"><span className="n">05</span>Designs to start from</h2>
      <ul className="srcs">
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: L-shaped, grill and side burner on one leg, sink, fridge and bar seating on the other.</li>
        <li><DesignLink slug="wood-fired-pizza-oven-patio" />: 12 ft straight run with a wood-fired pizza oven and grill.</li>
        <li><DesignLink slug="kamado-charcoal-grill-and-prep-station" />: 12 ft run with a kamado and a gas grill.</li>
        <li><DesignLink slug="screened-porch-lanai-kitchen-with-vent-hood" />: 12 ft covered lanai with a vent hood.</li>
        <li><DesignLink slug="galley-two-wall-chef-outdoor-kitchen" />: galley with a 12 ft cook wall and a serving island.</li>
        <li><DesignLink slug="game-day-tv-kegerator-bar" />: L-shaped bar with a kegerator and outdoor TV.</li>
        <li><DesignLink slug="outdoor-kitchen-island-with-seating" />: a freestanding 12 ft island with four bar seats.</li>
        <li><DesignLink slug="pellet-grill-and-griddle-outdoor-kitchen" />: a 12 ft pellet grill and flat-top griddle run.</li>
      </ul>
      <p>See <Link className="link" href="/designs">all kitchen designs</Link>.</p>

      <h2 id="cost"><span className="n">06</span>What the parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Planning ranges, not quotes.</p>
      <CostTable rows={[
        { id: "built-in-gas-grill", note: "The grill only." },
        { id: "wood-fired-pizza-oven", note: "Oven only; base and finish are extra." },
        { id: "flat-top-plancha", note: "Griddle." },
        { id: "side-burner", note: "Side burner." },
        { id: "sink-and-faucet", note: "Sink with faucet." },
        { id: "outdoor-refrigerator", note: "Needs a GFCI-protected outlet." },
      ]} />

      <h2 id="faq"><span className="n">07</span>12 ft outdoor kitchen questions</h2>
      <h3>Can a 12 ft outdoor kitchen fit a pizza oven and a grill?</h3>
      <p>Usually, with landing space between them. Check the oven&apos;s clearances in its manual, because they can be larger than a grill&apos;s.</p>
      <h3>Is an L-shape better than straight for 12 ft?</h3>
      <p>An L-shape can separate cooking from serving and seating, but it needs room for the corner and the walkways around it. A straight run is simpler along a wall.</p>

      <Sources items={[SRC_NKBA, SRC_NAPOLEON, <span key="cbo">Chicago Brick Oven, <A href={CBO_MANUAL}>CBO-750 user manual</A>: clearances.</span>, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ clearances */

export const CLEARANCE_TOC = [
  { id: "a", label: "How far from the house" },
  { id: "walls", label: "Walls, siding and railings" },
  { id: "deck", label: "Decks and composite boards" },
  { id: "cover", label: "Roofs, pergolas and hoods" },
  { id: "seats", label: "Bar overhang and walk-behind space" },
  { id: "wood", label: "Wood-fired appliances" },
  { id: "designs", label: "Designs" },
  { id: "check", label: "Checklist" },
  { id: "sources", label: "Sources" },
];

export function ClearanceGuideBody(_: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>How far should an outdoor kitchen be from the house?</h2>
      <p className="big">There is no single distance. NFPA says to place a grill well away from the home and deck railings, and out from under eaves and overhanging branches. Built-in grill makers add their own clearances to anything that can burn, and local fire code can add more. Read your grill&apos;s manual, then ask your building department.</p>

      <h2 id="walls"><span className="n">02</span>Walls, siding and railings</h2>
      <p>Traeger&apos;s build-in instructions, for example, say not to install a grill on or near combustibles, including combustible floors, countertops, cabinets, railings, home siding, window frames, furniture and trees, and never in a garage, breezeway, shed or other enclosed space. Napoleon&apos;s built-in manual says the cabinet frame, cabinet and countertop must be noncombustible, and Weber&apos;s requires a noncombustible countertop.</p>
      <p>If a grill must sit near a combustible wall, some makers offer insulated jackets or specify a minimum distance. Use only what your grill&apos;s manual allows.</p>
      <div className="callout">
        <Icon name="flame" />
        <span><b>Condo or apartment?</b> NFPA&apos;s explainer on NFPA 1 says that outside one- and two-family dwellings, grills are not to be used on a balcony, under an overhang or within 10 ft of a structure, though listed equipment permanently installed to its listing, codes and instructions is permitted.</span>
      </div>

      <h2 id="deck"><span className="n">03</span>Decks and composite boards</h2>
      <p>On a deck, heat and weight both matter. The <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink> covers load, surfaces and the distances deck makers give from railings.</p>

      <h2 id="cover"><span className="n">04</span>Roofs, pergolas and vent hoods</h2>
      <p>NFPA says to keep a grill out from under eaves. Traeger says to use its built-in grills only in a well-ventilated area and never in an enclosed space. Whether a pergola or patio roof counts, and how high it must be, comes from your grill&apos;s manual and your building department.</p>
      <p>A vent hood helps move smoke out from under a cover. Choose and size it to the grill maker&apos;s guidance. See the <GuideLink slug="outdoor-kitchen-vent-hood-and-cover-guide">vent hood and cover guide</GuideLink>. A wood-fired oven under a cover needs its chimney planned with the manual; see the <GuideLink slug="wood-fired-outdoor-kitchen">wood-fired guide</GuideLink>.</p>
      <p>Permits for a cover, gas or power are covered in <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">do you need a permit for an outdoor kitchen</GuideLink>.</p>
      <p>The <Link className="link" href="/designs/coastal-outdoor-kitchen">Salt-Air Beach House Grill Bar</Link> is one example of a covered kitchen; its notes cover the materials used near salt water.</p>

      <h2 id="seats"><span className="n">05</span>Bar overhang and walk-behind space</h2>
      <p>NKBA&apos;s checklist gives knee space of 12 in at a 42 in bar, 15 in at 36 in and 18 in at 30 in, and 24 in of width per seat. Behind seats it asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway. Walkways elsewhere should be at least 36 in, and work aisles 42 in for one cook or 48 in for two. See the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> and the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> for where those aisles sit.</p>
      <p>A fridge, hood, fan or lights also need a GFCI-protected outdoor circuit. Plan that with the clearances, using the <GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>.</p>

      <h2 id="wood"><span className="n">06</span>Wood-fired ovens, smokers and fireplaces</h2>
      <p>Solid-fuel appliances have their own clearances. Chicago Brick Oven&apos;s CBO-750 manual, for example, asks for at least 10 in at the sides and back and 18 in on top, while Mugnaini gives different figures, so the manual for your appliance decides. Keep firewood and anything else that can burn outside those zones.</p>

      <h2 id="designs"><span className="n">07</span>Designs where clearances matter most</h2>
      <ul className="srcs">
        <li><DesignLink slug="covered-pergola-grill-and-fireplace" />: a grill under a pergola, with a fireplace and patio heater.</li>
        <li><DesignLink slug="screened-porch-lanai-kitchen-with-vent-hood" />: a grill under a solid cover on a screened porch or lanai.</li>
        <li><DesignLink slug="wood-fired-pizza-oven-patio" />: a wood-fired oven and grill in one run.</li>
        <li><DesignLink slug="pitmaster-smoker-and-griddle-station" />: kamado, griddle and grill on a long cooking wall.</li>
        <li><DesignLink slug="small-deck-grill-and-prep-station" />: a compact grill station on a deck.</li>
        <li><DesignLink slug="outdoor-kitchen-against-house-wall" />: a straight run set against the house wall.</li>
        <li><DesignLink slug="outdoor-kitchen-under-deck" />: a compact run tucked under an elevated deck.</li>
      </ul>

      <h2 id="check"><span className="n">08</span>Clearance checklist</h2>
      <ul className="check">
        <li><i />Grill manual downloaded and its clearances marked on the plan</li>
        <li><i />Siding, railings, eaves and branches checked</li>
        <li><i />Cover or pergola checked against the manual</li>
        <li><i />Walkways and space behind seats measured</li>
        <li><i />Building department and fire code asked about local rules</li>
      </ul>

      <Sources items={[SRC_NFPA, SRC_NFPA1, SRC_TRAEGER, SRC_NAPOLEON, SRC_WEBER, SRC_NKBA, <>Chicago Brick Oven, <A href={CBO_MANUAL}>CBO-750 user manual</A>, and Mugnaini, <A href={MUGNAINI_MANUAL}>oven installation manual</A>: wood-fired clearances.</>, <>Trex, <A href={TREX_DECK}>decking installation guide</A>: deck details referenced in the deck guide.</>]} />
    </div>
  );
}

/* ------------------------------------------------------------------ electrical */

export const ELECTRICAL_TOC = [
  { id: "a", label: "What needs power" },
  { id: "gfci", label: "GFCI protection" },
  { id: "circuits", label: "Circuits and load planning" },
  { id: "wiring", label: "Outdoor BBQ electrical wiring" },
  { id: "outlets", label: "Outdoor outlets and covers" },
  { id: "cable", label: "Underground conduit and burial" },
  { id: "rough", label: "Rough-in before the finish" },
  { id: "permit", label: "Permits" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What the parts cost" },
  { id: "sources", label: "Sources" },
];

export function ElectricalGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What in an outdoor kitchen needs power?</h2>
      <p className="big">Fridges, kegerators, beverage centers, ice makers, outdoor TVs, lighting, rotisserie motors and some grill igniters all need electricity. Plan the circuits before the island is finished, because adding them later means opening up the finish. Place those appliances with the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> so the outlets land in the right zones.</p>

      <h2 id="gfci"><span className="n">02</span>GFCI protection</h2>
      <p>NEC 210.8(A)(3) requires GFCI protection for outdoor receptacles at dwellings. In the 2017 NEC that rule covered 125-volt, 15- and 20-ampere receptacles. The 2020 and later editions extended dwelling GFCI rules to 125-volt through 250-volt receptacles on circuits rated 150 volts or less to ground. Protection is commonly provided by a GFCI breaker at the main panel or by a GFCI receptacle. Napoleon&apos;s built-in grill manual recommends an outdoor GFI outlet. Recent editions also added outdoor-outlet GFCI rules in 210.8(F). Confirm the edition your city has adopted with a licensed electrician.</p>

      <h2 id="circuits"><span className="n">03</span>Circuits and load planning</h2>
      <p>A typical outdoor convenience or appliance circuit is 20 A at 120 V. That is 2,400 W at full rating (20 × 120, our arithmetic). NEC 240.4(D) limits 12 AWG copper to 20 A overcurrent protection, so those circuits use 12 AWG copper conductors. Give a high-draw appliance such as an outdoor refrigerator a dedicated 20 A circuit, separate from grill igniters, rotisseries, hood or task lighting, and convenience outlets, so one load does not trip the others. Ask an electrician how many circuits your plan needs, and follow each appliance manual.</p>

      <h2 id="wiring"><span className="n">04</span>Outdoor BBQ electrical wiring</h2>
      <p>Outdoor BBQ electrical wiring is wet-location work. Plan it as four pieces: dedicated circuits, GFCI protection, outdoor-rated boxes and cable, and conduit run before the base is closed.</p>
      <ul className="check">
        <li><i />Dedicated circuits: give a high-draw appliance such as an outdoor refrigerator its own 20 A circuit, separate from igniters, rotisseries, hood or task lighting, and convenience outlets. NEC 240.4(D) limits 12 AWG copper to 20 A overcurrent protection. Follow each appliance manual.</li>
        <li><i />GFCI protection: NEC 210.8(A)(3) requires GFCI protection for outdoor receptacles at dwellings. Napoleon recommends an outdoor GFI outlet. Traeger requires GFCI protection on the circuit or outlet used for its built-in grill.</li>
        <li><i />Outdoor-rated boxes and cable: use weather-resistant receptacles in wet-location boxes, with a while-in-use cover in a wet location (NEC 406.9). Do not use indoor NM-B outdoors or underground. The IRC wiring-method table does not allow NM in damp or wet locations, including direct burial. Use wet-rated conductors such as THWN or THWN-2 in weatherproof conduit.</li>
        <li><i />Conduit before the base is closed: trench and sleeve the raceway before the island finish, the slab or the pavers go in. Burial depth follows NEC Table 300.5. Adding wiring later means opening the finish.</li>
      </ul>
      <p>Have a licensed electrician verify the local adopted NEC edition and any municipal amendments before the trench is dug.</p>

      <h2 id="outlets"><span className="n">05</span>Outdoor outlets and covers</h2>
      <p>Use weather-resistant (WR) receptacles in wet-location boxes. In a wet location, 15 A and 20 A receptacles need a cover that stays weatherproof while a plug is inserted: a while-in-use, extra-duty outlet-box hood (NEC 406.9). Put outlets where cords do not cross the cooking area or a walkway.</p>

      <h2 id="cable"><span className="n">06</span>Underground conduit and cable burial depths</h2>
      <p>Power to an island usually runs underground. NEC Table 300.5 (IRC Table E3803.1) sets minimum cover, measured from finished grade to the top of the cable or conduit. In the general “all locations not specified below” row:</p>
      <ul className="check">
        <li><i />Schedule 40 or 80 PVC conduit (rigid nonmetallic conduit): 18 inches minimum cover</li>
        <li><i />Direct-burial UF-B cable: 24 inches, or 12 inches on a residential 120 V circuit with GFCI protection and 20 A maximum overcurrent protection</li>
        <li><i />Rigid metal conduit (RMC) or intermediate metal conduit (IMC): 6 inches</li>
      </ul>
      <p>Cover depths change under driveways, slabs and other listed locations, so read the table for the path you will actually trench. Plan trenching before pouring slabs or setting pavers. The <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> prices direct-burial cable and a GFCI receptacle from sourced retail prices. Verify the local adopted NEC edition and municipal amendments with a licensed electrician.</p>
      <p>On a hillside, plan trenches and drains together; see <GuideLink slug="outdoor-kitchen-on-a-sloped-patio">running utilities to a terraced outdoor kitchen</GuideLink>.</p>

      <h2 id="rough"><span className="n">07</span>Rough-in before the finish</h2>
      <ul className="check">
        <li><i />List every appliance that needs power, including the TV, lights and rotisserie</li>
        <li><i />Mark outlet positions inside the island before the cladding goes on</li>
        <li><i />Keep outlets away from the sink and the grill where the manuals require it</li>
        <li><i />Leave access to junctions and shutoffs</li>
        <li><i />Trench underground conduit or cable before the patio is finished</li>
      </ul>
      <p>To see which other parts of the build you can do yourself, read <GuideLink slug="can-you-build-your-own-outdoor-kitchen">building an outdoor kitchen yourself</GuideLink>.</p>

      <h2 id="permit"><span className="n">08</span>Permits</h2>
      <p>Under the model residential code, a permit is needed to install or alter electrical systems regulated by the code (<A href={IRC_R105}>IRC R105.1</A>). Ask your building department, and have a licensed electrician do the work where required.</p>

      <h2 id="designs"><span className="n">09</span>Designs that need power</h2>
      <ul className="srcs">
        <li><DesignLink slug="game-day-tv-kegerator-bar" />: kegerator and outdoor TV.</li>
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: fridge and sink.</li>
        <li><DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />: fridge, cocktail station and lighting on a pool deck.</li>
        <li><DesignLink slug="screened-porch-lanai-kitchen-with-vent-hood" />: hood, fan, lights and fridge under a cover.</li>
        <li><DesignLink slug="pellet-grill-and-griddle-outdoor-kitchen" />: pellet grill controller and a GFCI outlet.</li>
      </ul>
      <p>Also see the <GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing guide</GuideLink>, <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>, <GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>, <GuideLink slug="outdoor-fridge-for-outdoor-kitchen">outdoor fridge guide</GuideLink>, <GuideLink slug="outdoor-kitchen-lighting-ideas">outdoor kitchen lighting</GuideLink> and <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">permit guide</GuideLink>.</p>

      <h2 id="cost"><span className="n">10</span>What the electrical parts and appliances cost</h2>
      <CostTable rows={[
        { id: "uf-cable", material: true, note: "Direct-burial cable." },
        { id: "gfci", material: true, note: "Weather-resistant GFCI receptacle." },
        { id: "outdoor-refrigerator", note: "Outdoor fridge." },
        { id: "kegerator", note: "Kegerator." },
        { id: "outdoor-tv", note: "Outdoor TV." },
        { id: "lighting", note: "Lighting." },
      ]} />

      <Sources items={[
        SRC_NAPOLEON,
        SRC_IRC,
        SRC_PRICES,
        <>IAEI Magazine, <A href="https://iaeimagazine.org/issue/january2020/nec-requirements-for-gfci-protection-section-210-8/">NEC 210.8 GFCI protection</A>: 2017 vs 2020 dwelling outdoor receptacle rules, including 210.8(A)(3) Outdoors. Checked Dec 28, 2026.</>,
        <>NFPA, <A href="https://docinfofiles.nfpa.org/files/AboutTheCodes/70/TIA_70_23_3.pdf">2023 NEC TIA 23-3 on 210.8(F)</A>: outdoor-outlet GFCI protection for dwellings. Checked Dec 28, 2026.</>,
        <>UpCodes, <A href="https://up.codes/s/conductor-sizing-and-overcurrent-protection">IRC E3705 / NEC 240.4(D)</A>: 12 AWG copper limited to 20 A overcurrent protection. Checked Dec 28, 2026.</>,
        <>UpCodes, <A href="https://up.codes/s/wiring-method-applications">IRC Table E3801.4</A>: NM cable is not permitted in damp or wet locations or for direct burial. Checked Dec 28, 2026.</>,
        <>NFPA, <A href="https://www.nfpa.org/news-blogs-and-articles/blogs/2025/02/03/overview-of-nec-article-300">Overview of NEC Article 300</A>: Table 300.5 cover for PVC, wet-location conductors such as THWN, and measuring cover to the top of the wiring method. Checked Dec 28, 2026.</>,
        <>UpCodes, <A href="https://up.codes/s/minimum-cover-requirements">IRC Table E3803.1 (NEC Table 300.5)</A>: 24 in direct burial, 18 in PVC, 6 in RMC/IMC, and 12 in for a residential 120 V 20 A GFCI-protected circuit. Checked Dec 28, 2026.</>,
        <>EC&amp;M, Mike Holt, <A href="https://www.ecmweb.com/national-electrical-code/code-basics/article/21267043/nec-requirements-for-receptacles">NEC requirements for receptacles</A>: weather-resistant receptacles and extra-duty while-in-use covers in wet locations (406.9). Checked Dec 28, 2026.</>,
        <>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline build-in instructions</A>: GFCI protection on the circuit or outlet used for the grill; keep plugs, outlets and cords clear of standing water. Checked Dec 31, 2026.</>,
      ]} />
    </div>
  );
}

/* ------------------------------------------------------------------ plumbing */

export const PLUMBING_TOC = [
  { id: "a", label: "Do you need a sink" },
  { id: "options", label: "Three water and drainage options" },
  { id: "winter", label: "Shutoffs and winter" },
  { id: "fit", label: "Fitting a sink in the run" },
  { id: "permit", label: "Permits" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What sinks cost" },
  { id: "sources", label: "Sources" },
];

export function PlumbingGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Do you need a sink in an outdoor kitchen?</h2>
      <p className="big">A sink makes prep and cleanup easier, but it needs water and somewhere for the water to go. If running a drain is hard, a drop-in ice bin or cooler gives you a cold spot with no plumbing at all.</p>
      <p>A farmhouse-style apron sink still needs the same supply and drain: see <Link className="link" href="/designs/modern-farmhouse-outdoor-kitchen">a modern farmhouse outdoor kitchen</Link>.</p>

      <h2 id="options"><span className="n">02</span>Three water and drainage options</h2>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead><tr><th>Option</th><th>What it involves</th><th>Good for</th></tr></thead>
          <tbody>
            <tr><td>Full supply and drain</td><td>Hot and cold water, and a drain tied into the sanitary system</td><td>Frequent cooking and cleanup close to the house</td></tr>
            <tr><td>Cold water only</td><td>A cold supply, and a drain your local code allows, which may be a dry well</td><td>Rinsing and drinks, where a sanitary tie-in is hard</td></tr>
            <tr><td>No plumbing</td><td>A drop-in ice bin or cooler, emptied by hand</td><td>Small islands, decks and budget builds</td></tr>
          </tbody>
        </table>
      </div>
      <p>Which drain options are allowed is a local question. Ask your building department or a licensed plumber.</p>

      <h2 id="winter"><span className="n">03</span>Shutoffs and winter</h2>
      <p>Put a shutoff valve where you can reach it, so the outdoor supply can be turned off and drained before freezing weather. Ask the plumber how the lines will be sloped and drained.</p>

      <h2 id="fit"><span className="n">04</span>Fitting a sink into the run</h2>
      <p>NKBA asks for a continuous prep section at least 36 in wide next to a sink. On short runs, that space competes with the grill&apos;s landing space, which is why a sink is easier in 10 to 12 ft or an L-shape. See <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">what fits in 10 ft</GuideLink> and <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">in 8 ft</GuideLink>. Place the wet zone with the other zones in the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. On a deck, check the framing too (<GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink>).</p>
      <p>A sink sits next to power as well as water. Outdoor outlets near the wet zone still need GFCI protection, weather-resistant receptacles and in-use covers. See the <GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>.</p>

      <h2 id="permit"><span className="n">05</span>Permits</h2>
      <p>Under the model residential code, a permit is needed to install or alter plumbing systems regulated by the code (<A href={IRC_R105}>IRC R105.1</A>).</p>

      <h2 id="designs"><span className="n">06</span>Designs with and without a sink</h2>
      <ul className="srcs">
        <li><DesignLink slug="l-shaped-backyard-entertainer" />: sink on the bar leg.</li>
        <li><DesignLink slug="poolside-swim-up-grill-and-cocktail-bar" />: sink and cocktail station on a pool-deck bar.</li>
        <li><DesignLink slug="galley-two-wall-chef-outdoor-kitchen" />: sink on the cook wall, ice maker on the serving island.</li>
        <li><DesignLink slug="small-10-ft-grill-bar" />: drop-in ice bin instead of a sink.</li>
        <li><Link className="link" href="/designs/wok-burner-outdoor-kitchen-station">a stir-fry station with its own sink</Link>: a sink placed with a grill and side burner for stir-fry nights.</li>
      </ul>
      <p>Also see the <GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>, <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>, <GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink>, <GuideLink slug="winterizing-an-outdoor-kitchen-for-cold-climates">winterizing guide</GuideLink> and <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">permit guide</GuideLink>.</p>

      <h2 id="cost"><span className="n">07</span>What sinks and coolers cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Plumbing installation is by quote.</p>
      <CostTable rows={[
        { id: "bar-sink", note: "Bar sink only." },
        { id: "sink-and-faucet", note: "Sink with faucet." },
        { id: "drop-in-cooler", note: "No plumbing." },
        { id: "pot-filler", note: "Faucet over a cooking area." },
      ]} />

      <Sources items={[SRC_NKBA, SRC_IRC, SRC_PRICES]} />
    </div>
  );
}

/* ------------------------------------------------------------------ gas */

export const GAS_TOC = [
  { id: "a", label: "Natural gas or propane" },
  { id: "load", label: "Sizing for several appliances" },
  { id: "vent", label: "Ventilation" },
  { id: "shutoff", label: "Shutoff valve" },
  { id: "permit", label: "Permits and installers" },
  { id: "designs", label: "Designs" },
  { id: "cost", label: "What fuel parts cost" },
  { id: "sources", label: "Sources" },
];

export function GasGuideBody({ showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Natural gas or propane for an outdoor kitchen?</h2>
      <p className="big">Natural gas comes from a piped line, so you never swap tanks, but the line has to be run and permitted. Propane comes from a tank, which is simpler to start with but needs refilling and a safe place to keep it. Grills are set up for one fuel or the other, and converting needs the maker&apos;s conversion kit and instructions.</p>
      <p>Napoleon&apos;s built-in manual says a propane tank cannot be stored below the grill, so plan where a tank will sit. Place the hot zone with the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> before the gas line is run.</p>
      <p>For a short run, <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">compact 8 ft layouts with and without a sink</GuideLink> lists the fuel, power and water each arrangement needs.</p>

      <h2 id="load"><span className="n">02</span>Sizing the line for several appliances</h2>
      <p>A grill, side burner, gas pizza oven or patio heater each has a rating on its data plate or in its manual. Add up everything that can run at the same time, and have the gas fitter size the line and any regulator for that total, including the length of the run.</p>
      <p>A grill and griddle on the same line are shown in <Link className="link" href="/designs/southwestern-outdoor-kitchen">a southwestern grill-and-griddle design</Link>.</p>

      <h2 id="vent"><span className="n">03</span>Ventilation in the island</h2>
      <p>Built-in appliances need air. Napoleon&apos;s manual asks for at least 10 sq in of ventilation on each end of the cabinet and at least 5 sq in of opening for side-burner combustion air. Follow your appliance&apos;s manual for the size and position of vents, including any difference between natural gas and propane.</p>

      <h2 id="shutoff"><span className="n">04</span>Shutoff valve</h2>
      <p>Plan an accessible shutoff so the gas can be turned off at the island. Ask the installer where it should go and keep it reachable after the finish is on.</p>

      <h2 id="permit"><span className="n">05</span>Permits and licensed installers</h2>
      <p>Under the model residential code, a permit is needed to install or alter gas systems regulated by the code, and its gas exemptions list portable appliances and minor repairs, not new fixed piping (<A href={IRC_R105}>IRC R105.1</A>). Ask your building department who may do the work and who books the inspection.</p>
      <ul className="check">
        <li><i />Fuel chosen and each appliance rated for it</li>
        <li><i />Total rating of all gas appliances added up</li>
        <li><i />Vents planned from each manual</li>
        <li><i />Shutoff location agreed</li>
        <li><i />Permit and inspection arranged</li>
      </ul>

      <h2 id="designs"><span className="n">06</span>Designs with gas appliances</h2>
      <ul className="srcs">
        <li><DesignLink slug="covered-pergola-grill-and-fireplace" />: grill, patio heater and fireplace.</li>
        <li><DesignLink slug="built-in-griddle-and-breakfast-bar" />: flat-top griddle and side burner.</li>
        <li><DesignLink slug="backyard-grill-and-fire-pit-lounge" />: grill and patio heater beside a fire-pit zone.</li>
        <li><DesignLink slug="budget-diy-8-ft-grill-island" />: one grill, propane or natural gas.</li>
        <li><DesignLink slug="wood-fired-pizza-oven-patio" />: gas grill beside a wood-fired oven.</li>
        <li><DesignLink slug="wok-burner-outdoor-kitchen-station" />: wok burner, gas grill and side burner on one gas supply.</li>
        <li><Link className="link" href="/designs/pellet-grill-and-griddle-outdoor-kitchen">Set-It-and-Forget-It Pellet Patio</Link>: combines a pellet grill with a griddle.</li>
      </ul>
      <p>Also see the <GuideLink slug="outdoor-kitchen-electrical-requirements">electrical guide</GuideLink>, <GuideLink slug="outdoor-kitchen-plumbing-and-sink-guide">plumbing guide</GuideLink>, <GuideLink slug="wood-fired-outdoor-kitchen">wood-fired guide</GuideLink> and <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">permit guide</GuideLink>.</p>

      <h2 id="cost"><span className="n">07</span>What fuel parts cost</h2>
      <p>Sourced ranges from the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>. Gas line installation is by quote.</p>
      <CostTable rows={[
        { id: "propane-tank-and-regulator", note: "Tank and regulator." },
        { id: "ng-propane-conversion-kit", note: "Conversion kit." },
        { id: "propane-tank-drawer", note: "Tank storage drawer." },
        { id: "built-in-gas-grill", note: "Built-in gas grill." },
        { id: "patio-heater", note: "Gas patio heater." },
      ]} />

      <Sources items={[SRC_NAPOLEON, SRC_IRC, SRC_PRICES]} />
    </div>
  );
}
