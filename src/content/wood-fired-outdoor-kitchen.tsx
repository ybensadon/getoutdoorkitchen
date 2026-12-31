/**
 * Guide body: Wood-fired outdoor kitchen (ovens, grills and clearances).
 * Draft 2026-12-17 for src/content/wood-fired-outdoor-kitchen.tsx. Same three pieces as the other guides:
 *   1) GuideEntry   -> add to GUIDES in src/content/guides.ts (category "planning"). Entry text is in
 *                      /workspace/gok-content/drafts/wood-fired-outdoor-kitchen.links.md, section "Wiring".
 *   2) GuideBody    -> add to GUIDE_BODIES in src/content/guideBodies.tsx (key = slug), with Body below.
 *   3) Body + TOC   -> this file, in src/content/ next to the other guide bodies.
 * Also add the slug to GUIDE_BODY_SLUGS, and a GUIDE_BUILDER_BLOCKS entry in src/content/guide-links.ts.
 * Dollar figures are read from src/content/prices.json (the calculator's sourced seed file), never typed in.
 * No new CSS: uses .prose, .steps, .cmp, .callout, .check and .srcs like the deck and dimensions guides.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { FindBuilder, GuideLink, MaybeCalc } from "@/components/FindBuilder";
import type { GuideBodyProps } from "./guide-links";
import prices from "./prices.json";

export const WOOD_FIRED_TOC = [
  { id: "a", label: "What counts as wood-fired" },
  { id: "order", label: "Order of work" },
  { id: "clear", label: "Clearances come from the manual" },
  { id: "base", label: "Base, weight and enclosure" },
  { id: "flue", label: "Chimney, roof and cover" },
  { id: "smoke", label: "Wind, smoke and firewood" },
  { id: "store", label: "Where the wood is stored" },
  { id: "ash", label: "Ash and cleanup" },
  { id: "rules", label: "Permits and burn rules" },
  { id: "layout", label: "Fitting it into the layout" },
  { id: "cost", label: "What the appliances cost" },
  { id: "faq", label: "Wood-fired questions" },
  { id: "check", label: "Checklist" },
  { id: "builders", label: "Find a builder" },
  { id: "sources", label: "Sources" },
];

const CBO_MANUAL =
  "https://cdn.shopify.com/s/files/1/2257/1205/files/Chicago_Brick_Oven_CBO_750_Countertop_Wood_Fired_Pizza_Oven_CBO_O_CT_750_User_Manual.pdf?v=1585627636";
const MUGNAINI_MANUAL = "https://www.mugnaini.com/wp-content/uploads/2021/12/All-Models-Wood-Fired-PA-Oven-Installation-Manual.pdf";
const MUGNAINI_AOS = "https://www.mugnaini.com/wp-content/uploads/2020/06/Prima-120-AOS-Manual.pdf";
const EPA_BURN = "https://www.epa.gov/burnwise/best-wood-burning-practices";
const NFPA_HIZ = "https://www.nfpa.org/education-and-research/wildfire/preparing-homes-for-wildfire";
const NFPA_GRILL = "https://www.nfpa.org/education-and-research/home-fire-safety/grilling";
const NFPA_1 = "https://www.nfpa.org/news-blogs-and-articles/blogs/2019/05/31/nfpa-1-proper-use-and-location-of-grills-and-other-cooking-equipment-firecodefridays";
const BAAQMD_ALERT =
  "https://www.baaqmd.gov/~/media/files/communications-and-outreach/publications/news-releases/2026/sta_260114_2026_002-pdf.pdf?rev=64ef36adaff047e18f701956262cda62&sc_lang=en";

type PriceItem = { label: string; low: number; high: number; method: string; checkedAt: string; source: string };
const ITEMS = (prices as unknown as { items: Record<string, PriceItem> }).items;
const usd = (n: number) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 });
/** "$1,999 to $3,899 each (lowest to highest of 4 products; Chicago Brick Oven ..., checked 2026-12-12)". */
function Range({ id }: { id: string }) {
  const p = ITEMS[id];
  if (!p) return <>Get a quote</>;
  return (
    <>
      {usd(p.low)} to {usd(p.high)} each <span className="muted">({p.method}; {p.source}; checked {p.checkedAt})</span>
    </>
  );
}

const COST_ROWS: { id: string; note: string }[] = [
  { id: "wood-fired-pizza-oven", note: "Oven kits and pre-built ovens. The base, chimney pipe, finish and labor are extra." },
  { id: "gas-pizza-oven", note: "Portable gas ovens, for comparison. No chimney and no firewood." },
  { id: "asado-parrilla", note: "Freestanding wood and charcoal grills with an adjustable grate." },
  { id: "santa-maria-grill", note: "Freestanding crank-grate grills for wood or charcoal." },
  { id: "log-and-pellet-storage", note: "Freestanding firewood racks." },
];

const CHECKLIST: [string, boolean][] = [
  ["Appliance chosen and its installation manual downloaded", true],
  ["Clearances to combustibles marked on the plan, from that manual", true],
  ["Base and enclosure noncombustible; weight known", false],
  ["Chimney type, height and cap confirmed with the manual and building department", false],
  ["Smoke path checked against seating, windows and neighbors", false],
  ["Firewood storage kept outside the clearance zone and away from the house wall", false],
  ["Metal ash can with a tight lid, and a spot to set it down", false],
  ["Permits and local burn rules checked", false],
];

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function WoodFiredGuideBody({ cities, showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What a wood-fired outdoor kitchen can include</h2>
      <p className="big">A wood-fired outdoor kitchen is built around a fire you feed with logs: a pizza or bread oven, an open grill such as an Argentine parrilla or a Santa Maria grill, a smoker, or an outdoor fireplace you cook beside. Each one is a solid-fuel appliance, so three things decide the design before any finish does: the clearances in its manual, a noncombustible base and enclosure, and a safe path for the smoke.</p>
      <p>This guide uses two published oven installation manuals as worked examples, one from Chicago Brick Oven and one from Mugnaini. Their numbers differ, which is the main lesson: the manual for the oven you buy sets the clearances, not a rule of thumb. Wood-burning grills and smokers follow the same logic. If a grill&apos;s manual gives no clearances for a built-in installation, ask the maker in writing before you build around it.</p>

      <h2 id="order"><span className="n">02</span>How to plan a wood-fired outdoor kitchen, step by step</h2>
      <ol className="steps">
        <li><b>Pick the fire first.</b> Oven, wood grill, smoker or a mix. It is the anchor appliance, as in the <GuideLink slug="planning-your-outdoor-kitchen-layout">outdoor kitchen layout guide</GuideLink>.</li>
        <li><b>Download its installation manual</b> before you draw anything, and mark its clearances on the plan.</li>
        <li><b>Check the ground.</b> A masonry oven is heavy. If the site is a deck, read <GuideLink slug="outdoor-kitchen-on-a-deck">what to check before building on a deck</GuideLink> first.</li>
        <li><b>Plan the chimney</b> with the manual and your building department, including any roof or pergola above it.</li>
        <li><b>Walk the smoke path</b> at the time of day you will cook, and place seating and firewood.</li>
        <li><b>Ask about permits and burn rules</b> where you live.</li>
        <li><b>Price it.</b> Try the oven or grill in the <MaybeCalc show={showCalculator}>outdoor kitchen cost calculator</MaybeCalc>, then get itemized written quotes.</li>
      </ol>
      <p>One ready layout is <Link className="link" href="/designs/mediterranean-outdoor-kitchen">a Mediterranean courtyard kitchen with a pizza oven</Link>.</p>

      <h2 id="clear"><span className="n">03</span>Wood-fired oven clearances come from the manual</h2>
      <p>Both manuals open with the same warning in capitals: a major cause of oven-related fires is failure to maintain required clearances (air spaces) to combustible materials. Both also say not to pack those air spaces with insulation. After that, the numbers differ.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead>
            <tr><th>Clearance to combustibles</th><th>Chicago Brick Oven CBO-500 and CBO-750</th><th>Mugnaini factory-assembled ovens</th></tr>
          </thead>
          <tbody>
            <tr><td>Sides and back</td><td>At least 10 in</td><td>2 in to back and side walls</td></tr>
            <tr><td>Top</td><td>At least 18 in</td><td>See the manual&apos;s diagram</td></tr>
            <tr><td>Bottom</td><td>30 in</td><td>Noncombustible floor or floor covering</td></tr>
            <tr><td>Door opening</td><td>30 in on each side and 36 in in front (a hearth extension may be needed)</td><td>See the manual&apos;s diagram</td></tr>
            <tr><td>Firewood stored under the oven</td><td>7 in below the insulation boards</td><td>8 in below the oven</td></tr>
          </tbody>
        </table>
      </div>
      <p>The same Chicago Brick Oven manual gives a different set for its larger CBO-1000 (4 in at the sides and back of the dome, 10 in on top, 30 in at the bottom), so even one brand changes by model. Use the page for your model, and treat this table as an example of what to look for.</p>
      <div className="callout">
        <Icon name="info" />
        <span>&quot;Combustible&quot; includes wood framing, siding, a wood deck, a pergola, furniture and stacked firewood. If anything in the plan can burn, measure from it.</span>
      </div>

      <h2 id="base"><span className="n">04</span>Base, weight and enclosure</h2>
      <p><b>It is heavier than a grill.</b> Mugnaini lists its assembled residential ovens at about 1,500 lb (Piccolo 80) to 3,200 lb (Prima 120). Chicago Brick Oven gives 480 lb for the CBO-750 oven alone, before the decorative cover you build around it. That is why a wood-fired oven on a deck needs the framing checked, as the <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink> explains.</p>
      <p><b>The base is masonry or metal.</b> For the CBO-750, Chicago Brick Oven says the support base must be masonry or metal, at least the size of the oven&apos;s footprint, and flat, level and strong enough for the oven and its cover. Its example is concrete block legs under a 4 in thick steel-reinforced concrete slab, at a standard height of 42 in. Mugnaini&apos;s build-on-site manual for the Prima 120 starts with a reinforced concrete foundation at least 6 in thick, on 6 in of aggregate base over compacted soil.</p>
      <p><b>The enclosure is noncombustible.</b> Chicago Brick Oven says the face of the enclosure must be noncombustible, that the splash zone around the oven mouth must be smooth and cleanable, and that the base and any framing around the oven must be noncombustible and never wood. Mugnaini asks for tile, brick or stone finishes, metal studs and 1/2 in concrete board for a facade, with concrete board as the transition to any wood framing.</p>

      <h2 id="flue"><span className="n">05</span>Chimney, roof and cover</h2>
      <p>A wood oven needs a chimney made for solid fuel. Chicago Brick Oven&apos;s CBO-500 and CBO-750 ship with an anchor plate for a 6 in double-wall stainless chimney pipe, need at least one 24 in section, and allow no more than a 30° total bend. A protective rain cap must go on top. Its manual recommends at least 6 in of air space between the anchor plate or flue and anything combustible.</p>
      <p>Mugnaini says the chimney must be listed to UL 103 HT (or ULC S627), installed under NFPA 211, and capped with a spark arrestor. Single-wall and B-type vent pipe are not acceptable for its ovens. It also warns that many building and planning departments require mechanical drawings of the venting system that show code compliance.</p>
      <p>A roof changes the job. Chicago Brick Oven says the chimney connector shall not pass through an attic, roof space, closet or similar concealed space, or a floor or ceiling, and Mugnaini repeats that rule in its additional requirements for Canada. If the oven sits under a pergola or patio roof, plan the chimney with the builder and the building department before the roof is built.</p>

      <h2 id="smoke"><span className="n">06</span>Wind, smoke and firewood</h2>
      <p>Put the fire downwind of seating and away from windows and doors, the same rule as in the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide&apos;s wind and smoke section</GuideLink>. A taller flue helps: Chicago Brick Oven notes that the taller the stack, the further the exhaust is from the cook.</p>
      <p>Dry wood makes less smoke. The EPA&apos;s Burn Wise guidance says to burn only dry, split, well-seasoned wood, to season it for at least six months, and that wood burns best below 20 percent moisture, which a moisture meter can check. Chicago Brick Oven asks for dry hardwood dried for at least two years. Burn Wise also lists what not to burn: household trash, painted, coated or pressure-treated wood, plywood, particle board, driftwood, and wet, rotted or moldy wood.</p>

      <h2 id="store"><span className="n">07</span>Where the firewood is stored</h2>
      <p>A log bay under the oven is a classic look, and both manuals allow it with a gap: 7 in below the insulation boards for Chicago Brick Oven, 8 in below the oven for Mugnaini. Chicago Brick Oven suggests a noncombustible barrier or marker so the stack never creeps up into that space.</p>
      <p>For the main woodpile, EPA says to store wood outdoors, off the ground, with only the top covered, because covering the sides traps moisture. If you live where wildfire is a risk, NFPA&apos;s home ignition zone guidance says to move firewood piles and anything else that can burn away from the house&apos;s exterior walls, starting with the first 5 ft.</p>

      <h2 id="ash"><span className="n">08</span>Ash and cleanup</h2>
      <p>Plan a place for hot ash. Chicago Brick Oven says to put ashes in a metal container with a tight-fitting lid, set it on a noncombustible floor or the ground well away from anything that can burn, and keep it closed until the cinders are cold. NFPA gives the same advice for grill coals and adds: never empty coals into a trash can.</p>
      <p>Slow, smoky fires leave creosote in the flue. Chicago Brick Oven asks you to inspect the flue connection and cap regularly and brush off any buildup. Keep children and pets at least 3 ft from the fire while it burns, as NFPA advises for grills.</p>

      <h2 id="rules"><span className="n">09</span>Permits and local burn rules</h2>
      <p>Both oven makers tell you to contact your local building or fire officials about restrictions and inspection. Mugnaini says to obtain the proper permits, and Chicago Brick Oven says local regulations about wood-burning equipment should be consulted.</p>
      <p>Air districts can limit wood fires on bad-air days. In the San Francisco Bay Area, for example, a winter Spare the Air alert bans burning wood, manufactured fire logs or any other solid fuel, indoors and outdoors. Check your own air district, city and homeowners association before you plan on Friday pizza all winter.</p>
      <p>Apartments and condos are stricter. NFPA&apos;s explainer on its fire code, NFPA 1, says that outside one- and two-family dwellings, grills and similar cooking appliances are not to be used on a balcony, under an overhang or within 10 ft of a structure, though listed equipment that is permanently installed to its listing, codes and instructions is permitted.</p>

      <h2 id="layout"><span className="n">10</span>Fitting it into the layout</h2>
      <p>A wood oven needs a landing counter beside the mouth for peels and resting pans, like any hot appliance in the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>. Check the height too: Chicago Brick Oven&apos;s example base is 42 in high, taller than the outdoor cabinet heights in our <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height and depth guide</GuideLink>, so decide early whether the oven sits on its own stand or steps up from the counter run.</p>
      <p>The surface in front of the door takes heat, ash and spills. Chicago Brick Oven asks for a smooth, cleanable, noncombustible face there, so pick a top that suits it from the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>.</p>
      <p>A kamado is another charcoal cooker with its own cradle and clearances. See <Link className="link" href="/designs/kamado-charcoal-grill-and-prep-station">a kamado and gas grill prep station</Link>.</p>
      <p>If the space only holds a short counter, compare <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">three ways to arrange an 8 ft outdoor kitchen</GuideLink>.</p>

      <h2 id="cost"><span className="n">11</span>What wood-fired appliances cost</h2>
      <p>These are the sourced ranges the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> uses, from current retail and manufacturer listings. They are list prices before tax, delivery and installation, and they cover the appliance only. These are planning ranges, not quotes.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead>
            <tr><th>Appliance</th><th>Range</th><th>What it covers</th></tr>
          </thead>
          <tbody>
            {COST_ROWS.map((r) => (
              <tr key={r.id}><td>{ITEMS[r.id]?.label ?? r.id}</td><td><Range id={r.id} /></td><td>{r.note}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>We found no public source for the cost of building a masonry base, chimney or oven enclosure, so we do not give one. Ask each builder for an itemized written quote that lists the base, chimney pipe and cap, finish, labor and permits separately.</p>
      <p>If you are still deciding how much to spend, read <GuideLink slug="is-an-outdoor-kitchen-worth-it">whether an outdoor kitchen is worth it for you</GuideLink>.</p>

      <h2 id="faq"><span className="n">12</span>Wood-fired outdoor kitchen questions</h2>
      <h3>How far does a wood-fired pizza oven need to be from combustibles?</h3>
      <p>Whatever its manual says. In the two manuals we checked, the side and back clearance was 10 in (Chicago Brick Oven CBO-500 and CBO-750) and 2 in (Mugnaini factory-assembled ovens).</p>
      <h3>Can a wood-fired oven go on a deck?</h3>
      <p>Only after the framing is checked for its weight, which can be well over 1,000 lb, and with the noncombustible floor and clearances its manual requires. See the <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink>.</p>
      <h3>Can I put a wood-fired oven under a roof or pergola?</h3>
      <p>Plan the chimney first. Chicago Brick Oven says the chimney connector must not pass through an attic, roof space or similar concealed space, and Mugnaini requires a chimney listed to UL 103 HT with a spark arrestor cap. Confirm the design with your building department.</p>
      <h3>What wood should I burn?</h3>
      <p>Dry, split, seasoned wood. EPA says to season it at least six months and aim for under 20 percent moisture. Chicago Brick Oven asks for hardwood dried at least two years. Never burn painted, treated or glued wood.</p>
      <h3>Do I need a permit for a wood-fired oven?</h3>
      <p>Ask your building department. Mugnaini says to obtain the proper permits and notes that many departments want mechanical drawings of the venting.</p>

      <h2 id="check"><span className="n">13</span>Wood-fired checklist</h2>
      <ul className="check">
        {CHECKLIST.map(([t, ok]) => (
          <li key={t} className={ok ? "ok" : undefined}><i />{t}</li>
        ))}
      </ul>

      <FindBuilder slug="wood-fired-outdoor-kitchen" cities={cities} number="14" />

      <h2 id="sources"><span className="n">15</span>Sources</h2>
      <p>Checked Dec 17, 2026. Manufacturer manuals are model-specific. Use the manual for the appliance you buy and your local codes.</p>
      <ol className="srcs">
        <li>Chicago Brick Oven, <A href={CBO_MANUAL}>CBO-500, CBO-750 and CBO-1000 user manual</A> (version 091519): clearances, support base, chimney, firewood, ash and maintenance.</li>
        <li>Mugnaini, <A href={MUGNAINI_MANUAL}>Residential wood-fired oven installation manual, factory-assembled models</A>: weights, clearances, wood storage, finishes and venting.</li>
        <li>Mugnaini, <A href={MUGNAINI_AOS}>Prima 120 assembly-on-site construction manual</A>: foundation.</li>
        <li>US EPA, <A href={EPA_BURN}>Burn Wise: best wood-burning practices</A> (the program ended in 2025; EPA keeps the page as a record).</li>
        <li>NFPA, <A href={NFPA_HIZ}>Preparing homes for wildfire</A>: the home ignition zone.</li>
        <li>NFPA, <A href={NFPA_GRILL}>Grilling safety</A>: coal disposal and the 3 ft rule for children and pets.</li>
        <li>NFPA, <A href={NFPA_1}>NFPA 1: proper use and location of grills and other cooking equipment</A> (updated May 2024).</li>
        <li>Bay Area Air District, <A href={BAAQMD_ALERT}>Spare the Air alert news release</A>, Jan 14, 2026.</li>
        <li>Prices: the calculator&apos;s price file; each range shows its method, retailers and check date.</li>
      </ol>
    </div>
  );
}
