/**
 * Guide body: Outdoor kitchen counter height, depth and dimensions.
 * Format: same three pieces the repo uses for the layout guide.
 *   1) GuideEntry   -> add to GUIDES in src/content/guides.ts (category "planning").
 *   2) GuideBody    -> add to GUIDE_BODIES in src/content/guideBodies.tsx (key = slug), with Body below.
 *   3) Body + TOC   -> this file, to live in src/content/ next to LayoutGuide.tsx.
 * Also add the slug to GUIDE_BODY_SLUGS in guides.ts, or the route will 404.
 * Needs the same table and .srcs list CSS noted at the top of the countertop draft
 * (.cmp-wrap / .cmp / .srcs rules).
 * Links: external sources use className="link" (same class the About page uses for in-text links).
 *
 * Refreshed Dec 24, 2026. Adds next/link and a DesignLink guard (same pattern as the batch guides) for links to /designs pages.
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { FindBuilder, GuideLink, MaybeCalc } from "@/components/FindBuilder";
import { TRAEGER_BUILD_IN, type GuideBodyProps } from "./guide-links";
import { getDesign } from "./designs";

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

export const DIMENSIONS_TOC = [
  { id: "a", label: "How tall should the counter be?" },
  { id: "b", label: "How deep should it be?" },
  { id: "c", label: "Counter height vs bar height" },
  { id: "d", label: "Bar overhang and knee space" },
  { id: "e", label: "Aisles and landing space" },
  { id: "f", label: "Counter width" },
  { id: "island", label: "Island dimensions" },
  { id: "corner", label: "Corner cabinet depth" },
  { id: "backsplash", label: "Backsplash height" },
  { id: "space", label: "How much space" },
  { id: "g", label: "Worked example" },
  { id: "h", label: "Accessible heights" },
  { id: "i", label: "Printable checklist" },
  { id: "faq", label: "Questions" },
  { id: "builders", label: "Find a builder" },
  { id: "j", label: "Sources" },
];

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function DimensionsGuideBody({ cities, showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>How tall should an outdoor kitchen counter be?</h2>
      <p className="big">There is no single standard outdoor kitchen counter height or depth, but the published specs cluster closely. In the maker specs we link below, outdoor base cabinets stand 33⅝ to 36 in high before the countertop (Danver), or 37 in with the top on (Blue Sky), and are 24.88 to 27.88 in deep (Danver) or 26 in deep (Blue Sky). Bar seating sits higher: NKBA pairs a 42 in counter with 12 in of knee space. Grill openings vary by model, so size the cabinet to your grill&apos;s manual, not to a generic number.</p>
      <p>Here is the quick reference. Everything in the table comes from a published document, so you can check it yourself. For run length rather than counter height, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>.</p>
      <div className="cmp-wrap">
        <table className="cmp qa">
          <thead><tr><th>Question</th><th>Short answer</th><th>Where it is explained</th></tr></thead>
          <tbody>
            <tr><td>How tall should an outdoor kitchen counter be?</td><td>33⅝ to 36 in before the top (Danver), or 37 in with the top on (Blue Sky); the leg setting and top thickness change the finished height</td><td><a className="link" href="#a">Section 01</a></td></tr>
            <tr><td>How deep should an outdoor kitchen counter be?</td><td>Cabinets 24.88 to 27.88 in (Danver) or 26 in (Blue Sky); one built-in grill recommends 30 in</td><td><a className="link" href="#b">Section 02</a></td></tr>
            <tr><td>How high is an outdoor kitchen bar?</td><td>NKBA&apos;s checklist uses a 42 in surface for bar seating, with 12 in of knee space</td><td><a className="link" href="#c">Section 03</a></td></tr>
            <tr><td>What are outdoor kitchen island dimensions?</td><td>Length is the sum of cabinet widths; depth is cabinet depth plus knee space on a seating side</td><td><a className="link" href="#island">Section 07</a></td></tr>
            <tr><td>How deep is a corner cabinet?</td><td>Danver lists outdoor corner bases in 27 in and 24 in depth versions</td><td><a className="link" href="#corner">Section 08</a></td></tr>
          </tbody>
        </table>
      </div>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead>
            <tr><th>Measure</th><th>Published figure</th><th>Source</th></tr>
          </thead>
          <tbody>
            <tr><td>Cabinet height, before the top</td><td>30 in box plus legs adjustable from 3⅝ to 6 in (33⅝ to 36 in); a 2 in ADA leg option</td><td><A href="https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf">Danver</A></td></tr>
            <tr><td>Cabinet height, with the top</td><td>36 in without the countertop, 37 in with it (levelers at their lowest)</td><td><A href="https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets">Blue Sky</A></td></tr>
            <tr><td>Cabinet depth</td><td>27.88 in standard or 24.88 in optional, door included (Danver); 26 in (Blue Sky)</td><td>Danver, Blue Sky</td></tr>
            <tr><td>Grill and side-burner openings</td><td>Napoleon Prestige Pro 665: grill opening 38 in wide, 20⅝ in deep, 8⅞ in high; side-burner opening 12¾ in wide, 16½ in deep, 4½ in high</td><td><A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Napoleon</A></td></tr>
            <tr><td>Seat knee space</td><td>24 in wide each; 18 in deep at a 30 in counter, 15 in at 36 in, 12 in at 42 in</td><td><A href="https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf">NKBA checklist</A></td></tr>
            <tr><td>Work aisle</td><td>42 in for one cook, 48 in for two</td><td>NKBA checklist</td></tr>
            <tr><td>Walkway</td><td>At least 36 in</td><td>NKBA checklist</td></tr>
            <tr><td>Behind seating</td><td>32 in with no traffic, 36 in if someone edges past, 44 in with a walkway</td><td>NKBA checklist</td></tr>
            <tr><td>Beside a cooking surface</td><td>At least 15 in of counter on one side and 12 in on the other (indoor cooktops)</td><td>NKBA checklist</td></tr>
            <tr><td>Prep area</td><td>A continuous section at least 36 in wide and 24 in deep next to a sink</td><td>NKBA checklist</td></tr>
            <tr><td>Accessible work or dining surface</td><td>28 to 34 in above the floor or ground</td><td><A href="https://codes.iccsafe.org/content/ADA2010P1/chapter-9-built-in-elements">2010 ADA Standards 902.3</A></td></tr>
          </tbody>
        </table>
      </div>

      <p>Height is adjustable within a range. Danver lists its leveling legs as adjustable from 3⅝ to 6 in, and Blue Sky&apos;s heights include the levelers at their lowest position, so the finished counter height depends on the leg setting and the countertop thickness you choose. Settle those two before you order, then check the result against the appliances: Trex Outdoor Kitchens&apos; <A href="https://trex-outdoorkitchens.com/wp-content/uploads/2024/03/032024_InstallationGuide_TREX.pdf">installation guide</A> notes that cabinets designed for appliances that sit on the cabinet top ship with spacers that shim the grill to the height of most granite countertops, and that a counter more than 1 in thick needs additional shimming that is not supplied.</p>

      <h2 id="b"><span className="n">02</span>How deep should an outdoor kitchen counter be?</h2>
      <p>Two depths matter, the cabinet and the grill cut-out, and they are set by different people. Cabinet makers publish their own: Danver&apos;s standard base cabinet is 27.88 in deep including the door, with a 24.88 in option, and Blue Sky lists 26 in. Pick the cabinet depth first, then check that the grill fits it.</p>
      <p>The cut-out belongs to the appliance, and it varies by model and by appliance. Napoleon&apos;s Prestige Pro 665 manual lists a grill opening 38 in wide, 20⅝ in deep and 8⅞ in high, and a side-burner opening of 12¾ by 16½ by 4½ in. Weber&apos;s Summit built-in manual gives its own cut-out dimensions, says all dimensions carry a tolerance of plus or minus 1/4 in, and says they are to finished surfaces, so measure after the stone or tile thickness is known. For how those openings relate to grill size class, jackets and vents, see <GuideLink slug="built-in-grill-cutout-dimensions">built-in grill cutout dimensions</GuideLink>.</p>
      <p>Work surfaces want depth too. NKBA&apos;s checklist asks for a continuous prep section at least 36 in wide and 24 in deep next to a sink. For countertop thickness and edge details around the grill, see the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>.</p>
      <p>The cabinet is not just a box, either. Napoleon&apos;s manual asks for at least 10 sq in of ventilation on each end of the cabinet and at least 5 sq in of opening for side-burner combustion air, and it says that if the countertop overhangs the enclosure, the corners must be notched at least 1 3/16 in for the control-panel end caps. Check your appliance&apos;s manual for its own openings before the cabinet is built.</p>

      <h2 id="c"><span className="n">03</span>Outdoor kitchen counter height vs bar height</h2>
      <p>A bar is a second, higher surface, and NKBA ties seating clearances to its height. Its checklist uses 30, 36 and 42 in surfaces. A 42 in bar sits 6 in above a 36 in counter, and NKBA&apos;s knee space shrinks as the surface rises: 12 in at 42 in, 15 in at 36 in and 18 in at 30 in.</p>
      <p>The cabinet specs in the table cover the lower counter. A bar is a separate decision, so settle its height and its knee space before you order stools.</p>

      <h2 id="d"><span className="n">04</span>Outdoor kitchen bar overhang and knee space</h2>
      <p>NKBA states seating as knee space (24 in wide per seat, at the depths above), not as an overhang. How much of that depth comes from the countertop reaching past the cabinet depends on what is underneath. If the bar side is open below, the top must extend at least the full knee depth. If cabinets sit below, the top has to reach past the cabinet face by that much.</p>
      <p>That is a structural question as much as a dimension. Ask your fabricator how far the slab you chose can overhang unsupported at its thickness, and where a bracket or leg is needed. Separately, grill makers specify small edge overhangs, such as Weber&apos;s recommended 3/4 in, which have nothing to do with seating.</p>

      <h2 id="e"><span className="n">05</span>Aisles and landing space</h2>
      <p>Counter dimensions only work if people can move around them. NKBA&apos;s checklist sets a work aisle of 42 in for one cook and 48 in for two, a walkway of at least 36 in, and 32 to 44 in behind seats depending on whether anyone passes. Our <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> suggests a walkway wide enough for two people to pass behind the cook; go wider than the minimum where the space allows.</p>
      <p>For landing space, NKBA asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other. Those figures are for indoor cooktops, so for a grill, defer to the installation manual. If the island has to fit a limited footprint, such as a deck, add the cabinet depth to your aisle and compare the total with the space: see <GuideLink slug="outdoor-kitchen-on-a-deck">building an outdoor kitchen on a deck</GuideLink>.</p>

      <h2 id="f"><span className="n">06</span>How wide should an outdoor kitchen counter be?</h2>
      <p>Width is modular. Danver builds its cabinets in 3 in width increments starting at 9 in. Blue Sky lists a 30 in standard cabinet, 34 in and 40 in grill cabinets, and a 52 in corner cabinet, all 26 in deep. Your run length is then the sum of the cabinets plus fillers, and the grill cabinet is the one to size first, because the appliance fixes its opening.</p>
      <p>NKBA&apos;s width guidance is about work space rather than cabinets: at least 15 in of counter on one side of a cooking surface and 12 in on the other, 24 in of width for each seat at a bar, and a prep section 36 in wide. Add those to the appliance widths to get a first estimate of the run, then check it against the space you have.</p>

      <h2 id="island"><span className="n">07</span>Outdoor kitchen island dimensions (BBQ island)</h2>
      <p>An island is not a different kind of cabinet. It is the same cabinets with seating or a second work surface on one side, so four numbers set its size.</p>
      <p><b>Length.</b> Add the cabinet widths. Danver builds in 3 in steps from 9 in, and Blue Sky lists a 30 in standard cabinet, 34 in and 40 in grill cabinets and a 52 in corner cabinet. Size the grill cabinet first, because the grill opening fixes it.</p>
      <p><b>Depth.</b> Start with the cabinet depth, then add knee space on any side with seating. NKBA&apos;s checklist asks for 12 in of knee space at a 42 in bar, 15 in at 36 in and 18 in at 30 in. On a 26 in cabinet (Blue Sky), that works out to about 38 in front to back with a 42 in bar, 41 in at 36 in and 44 in at 30 in. That is our arithmetic from the published figures, not a manufacturer&apos;s spec.</p>
      <p><b>Height.</b> The cooking side follows the cabinet height in the table above. A bar side can be higher; NKBA&apos;s checklist uses 42 in.</p>
      <p><b>Space around it.</b> NKBA&apos;s checklist asks for a 42 in work aisle for one cook and 48 in for two, a walkway of at least 36 in, and 32 to 44 in behind seats depending on whether anyone passes. See the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> for where those aisles sit in each layout.</p>
      <p>To see an island with seating laid out, open <DesignLink slug="outdoor-kitchen-island-with-seating">a freestanding island with bar seating</DesignLink> or browse <Link className="link" href="/designs">all kitchen designs</Link>, then change the length and seating in the <Link className="link" href="/#designer">kitchen designer</Link>.</p>
      <p>Check the grill before you fix the depth. Traeger&apos;s build-in instructions for its Timberline and Timberline XL grills show a recommended counter depth of 30 in (24 in minimum). That is deeper than the 26 in Blue Sky cabinet above, which is why the grill&apos;s own instructions come first.</p>

      <h2 id="corner"><span className="n">08</span>Outdoor kitchen corner cabinet depth</h2>
      <p>A corner cabinet turns an L-shape or U-shape, and its depth follows the rest of the run. Danver&apos;s specification lists its outdoor corner base cabinets in a 27 in depth version and a 24 in depth version, the same two depths as its standard base cabinets (27.88 in standard and 24.88 in optional, door included). Keep the corner the same depth as the cabinets on each side so the countertop runs through without a step.</p>
      <p>The corner is deep enough to be useful storage, but it is awkward to reach into, so plan it as storage rather than as landing space beside the grill. The <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped dimensions guide</GuideLink> covers the shared corner square and leg lengths.</p>

      <h2 id="backsplash"><span className="n">09</span>Outdoor kitchen backsplash height</h2>
      <p>Backsplash height is set by the grill, not by taste. The one grill maker&apos;s instructions we checked, Traeger&apos;s build-in guide for the Timberline and Timberline XL, ask for at least 2 in between the grill and a backsplash or other surface for the exhaust, give a maximum backsplash height of 39 27/32 in so the lid can open, and note that the open lid reaches about 12 in behind the rear face of the grill barrel. Those numbers belong to that pellet grill. Gas grills, kamados and smokers differ, so read the diagram in your own grill&apos;s manual before you build a back wall. A wood-fired oven adds clearances above and around its door and a chimney; our <GuideLink slug="wood-fired-outdoor-kitchen">wood-fired oven and grill guide</GuideLink> compares two makers&apos; numbers.</p>
      <p>If a wall or backsplash sits behind a grill, check what it is made of too: Napoleon&apos;s manual (cited above) asks for a noncombustible cabinet frame, cabinet and countertop. For materials, a raised bar splash and prep-wall height, see <GuideLink slug="outdoor-kitchen-backsplash-height-and-materials">outdoor kitchen backsplash height and materials</GuideLink>.</p>

      <h2 id="space"><span className="n">10</span>How much space does an outdoor kitchen need?</h2>
      <p>There is no universal size, because the footprint is a sum of parts:</p>
      <ol className="steps">
        <li>Appliance openings, from each manual. Napoleon&apos;s Prestige Pro 665, for example, needs a grill opening 38 in wide.</li>
        <li>Landing counter. NKBA&apos;s checklist asks for at least 15 in on one side of a cooking surface and 12 in on the other. Those figures are for indoor cooktops, so for a grill defer to its manual.</li>
        <li>Seating, at 24 in of width per seat.</li>
        <li>Aisles, from the island section above.</li>
      </ol>
      <p>As a starting estimate, a grill section built around the Napoleon 665 opening with NKBA&apos;s landing counter is 38 + 15 + 12 = 65 in wide before you add a sink, fridge or prep area. That is our arithmetic. Use the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> to place the zones, then try the lengths in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>, which lets you choose one of the same five layouts and a run length in feet. For worked sizes, compare <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">8 ft</GuideLink>, <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">10 ft</GuideLink>, <GuideLink slug="what-fits-in-a-12-ft-outdoor-kitchen">12 ft</GuideLink>, <GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">how a 14 ft run adds up</GuideLink> and <GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">16 ft</GuideLink>. For L-shaped legs, see <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped outdoor kitchen dimensions</GuideLink>. For the gap between the legs of a U-shape, see <GuideLink slug="u-shaped-outdoor-kitchen-dimensions">U-shaped outdoor kitchen dimensions</GuideLink>.</p>

      <h2 id="g"><span className="n">11</span>Worked example: how deep is the island?</h2>
      <p>Take a Blue Sky cabinet, 26 in deep, and a 42 in bar on an open bar side that needs 12 in of knee space. The island top then runs about 26 + 12 = 38 in front to back. This is our arithmetic from the published figures above, not a manufacturer&apos;s spec. Around it you would add NKBA&apos;s walkway of at least 36 in on any side where people pass, and 32 to 44 in behind the stools depending on whether anyone walks behind them.</p>
      <p>Run the same sum with your own cabinet, bar height and clearances before you commit to a footprint. It is also the quickest way to see whether an island fits on a smaller patio or a deck: see <GuideLink slug="outdoor-kitchen-on-a-deck">sizing a kitchen on a deck</GuideLink>. For worked run lengths, see <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">what fits in an 8 ft outdoor kitchen</GuideLink> and <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">10 ft</GuideLink>.</p>

      <h2 id="h"><span className="n">12</span>Accessible counter heights</h2>
      <p>If anyone who cooks uses a wheelchair or mobility aid, the 2010 ADA Standards give reference numbers. Dining and work surfaces are 28 to 34 in above the floor or ground (902.3), with a clear floor space of 30 by 48 in (305.3) and knee clearance at least 30 in wide, 11 in deep at 9 in above the floor and 8 in deep at 27 in (306.3). Danver offers 2 in ADA legs in place of its standard legs.</p>
      <p>These are federal standards for accessible design. Which rules apply to a private project is a question for your local building department, but they are a useful reference when you plan a lower prep section.</p>

      <h2 id="i"><span className="n">13</span>Printable counter dimensions checklist</h2>
      <ul className="check">
        <li className="ok"><i />Cabinet depth chosen from the maker&apos;s spec sheet</li>
        <li className="ok"><i />Grill opening taken from your grill&apos;s manual, measured to finished surfaces</li>
        <li><i />Counter height decided, including leg setting and countertop thickness</li>
        <li><i />Bar height chosen, with knee space to match (12, 15 or 18 in)</li>
        <li><i />Work aisle of 42 in or more, walkway of 36 in or more</li>
        <li><i />Landing counter planned beside each hot appliance</li>
        <li><i />Overhang checked with the fabricator for the slab thickness</li>
        <li><i />Accessible section considered if anyone needs one</li>
      </ul>

      <h2 id="faq"><span className="n">14</span>Counter height and depth questions</h2>
      <h3>How tall should an outdoor kitchen counter be?</h3>
      <p>In the maker specs we link above, base cabinets are 33⅝ to 36 in high before the top (Danver) or 37 in with the top on (Blue Sky). The finished height also depends on the leg setting and the countertop thickness, so settle both before you order.</p>
      <h3>How deep should an outdoor kitchen counter be?</h3>
      <p>Cabinet depth is 24.88 to 27.88 in in Danver&apos;s specs and 26 in in Blue Sky&apos;s. The grill can ask for more: Traeger&apos;s instructions for one built-in grill recommend 30 in. Check the grill&apos;s manual before you choose a cabinet.</p>
      <h3>What is the standard height for an outdoor kitchen bar?</h3>
      <p>There is no single standard, but NKBA&apos;s checklist uses a 42 in surface for bar seating, with 12 in of knee space for each 24 in-wide seat.</p>
      <h3>How high should an outdoor kitchen backsplash be?</h3>
      <p>It depends on the grill. Traeger&apos;s instructions for one built-in grill set a maximum of 39 27/32 in so the lid can open. Read your own grill&apos;s manual.</p>
      <h3>How much should a bar countertop overhang?</h3>
      <p>NKBA states seating as knee space, not overhang. Ask your fabricator how far your slab can overhang unsupported at its thickness, and where a bracket or leg is needed.</p>
      <h3>What are the dimensions of an outdoor kitchen island?</h3>
      <p>Length is the sum of the cabinet widths, starting with the grill cabinet. Depth starts with the cabinet depth (24.88 to 27.88 in in Danver&apos;s specs, 26 in in Blue Sky&apos;s) and adds knee space on any seating side. Height follows the cabinet height, with a bar side that can be higher.</p>
      <h3>How deep is an outdoor kitchen corner cabinet?</h3>
      <p>Danver lists outdoor corner base cabinets in 27 in and 24 in depth versions, matching its standard base cabinet depths. Match the corner to the depth of the cabinets beside it.</p>
      <h3>What counter height is accessible?</h3>
      <p>The 2010 ADA Standards give 28 to 34 in above the floor or ground for work and dining surfaces. Which rules apply to a private project is a question for your building department.</p>

      <p className="small muted">This guide was drafted with AI assistance and checked against the linked sources. Dimensions come from the maker manuals and planning guidelines cited below.</p>

      <FindBuilder slug="outdoor-kitchen-counter-height-and-depth" cities={cities} number="15" />

      <h2 id="j"><span className="n">16</span>Sources</h2>
      <p>Checked Dec 10 and Dec 14, 2026, and the Danver corner cabinet pages again on Dec 24, 2026. Product dimensions change by model and year, so confirm with the maker&apos;s current documents before you build.</p>
      <ol className="srcs">
        <li>Danver, <A href="https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf">Product Specifications</A> (Feb 2020): cabinet box height, legs, ADA legs and depths; corner base cabinets in 27 in and 24 in depth versions (Specialty Base Cabinets, Corner Base).</li>
        <li>Blue Sky Outdoor Living, <A href="https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets">Specifications for outdoor kitchen cabinets</A>.</li>
        <li>Weber, <A href="https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3">Summit S-460/S-660 built-in installation manual</A>, page 3: tolerance, finished-surface dimensions, recommended overhang.</li>
        <li>Napoleon, <A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Prestige Pro 665 built-in manual</A>, page 18: grill and side-burner opening dimensions, ventilation openings, notch size.</li>
        <li>Trex Outdoor Kitchens (Danver), <A href="https://trex-outdoorkitchens.com/wp-content/uploads/2024/03/032024_InstallationGuide_TREX.pdf">Installation Guide: Stainless Outdoor Kitchen Cabinets</A> (Mar 2024): appliance spacers and shimming.</li>
        <li>NKBA, <A href="https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf">Kitchen Planning Guidelines checklist</A> (a summary of the indoor guidelines, published by an NKBA chapter for a design competition). NKBA&apos;s full <A href="https://nkba.org/planning-guidelines/">Planning Guidelines</A> book also covers outdoor living areas; we could not read it.</li>
        <li>2010 ADA Standards (as hosted by the International Code Council), <A href="https://codes.iccsafe.org/content/ADA2010P1/chapter-9-built-in-elements">2010 ADA Standards, Chapter 9</A> (902.3) and <A href="https://codes.iccsafe.org/content/ADA2010P1/chapter-3-building-blocks">Chapter 3</A> (305.3, 306.3).</li>
        <li>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline &amp; Timberline XL build-in instructions</A>: counter height, recommended and minimum counter depth, exhaust gap, maximum backsplash height, lid clearance. Read Dec 14, 2026. Model-specific.</li>
      </ol>
    </div>
  );
}
