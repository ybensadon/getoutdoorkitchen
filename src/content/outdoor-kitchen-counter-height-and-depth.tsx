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
 */
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";

export const DIMENSIONS_TOC = [
  { id: "a", label: "How tall should the counter be?" },
  { id: "b", label: "How deep should it be?" },
  { id: "c", label: "Counter height vs bar height" },
  { id: "d", label: "Bar overhang and knee space" },
  { id: "e", label: "Aisles and landing space" },
  { id: "f", label: "Counter width" },
  { id: "g", label: "Worked example" },
  { id: "h", label: "Accessible heights" },
  { id: "i", label: "Printable checklist" },
  { id: "j", label: "Sources" },
];



function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function DimensionsGuideBody() {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>How tall should an outdoor kitchen counter be?</h2>
      <p className="big">In the maker specs we link below, outdoor base cabinets stand 33⅝ to 36 in high before the countertop (Danver), or 37 in with the top on (Blue Sky), and are 24.88 to 27.88 in deep (Danver) or 26 in deep (Blue Sky). Bar seating sits higher: NKBA pairs a 42 in counter with 12 in of knee space. Grill openings vary by model, so size the cabinet to your grill&apos;s manual, not to a generic number.</p>
      <div className="callout herb">
        <Icon name="info" />
        <span><b>How this guide was made:</b> it was written with AI assistance from the public sources linked at the end. Every number points to one, and the guide contains no prices, ratings or reviews. NKBA&apos;s guidelines are written for indoor kitchens, so treat them as starting points outdoors.</span>
      </div>
      <p>Here is the quick reference. Everything in the table comes from a published document, so you can check it yourself.</p>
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
      <p>The cut-out belongs to the appliance, and it varies by model and by appliance. Napoleon&apos;s Prestige Pro 665 manual lists a grill opening 38 in wide, 20⅝ in deep and 8⅞ in high, and a side-burner opening of 12¾ by 16½ by 4½ in. Weber&apos;s Summit built-in manual gives its own cut-out dimensions, says all dimensions carry a tolerance of plus or minus 1/4 in, and says they are to finished surfaces, so measure after the stone or tile thickness is known.</p>
      <p>Work surfaces want depth too. NKBA&apos;s checklist asks for a continuous prep section at least 36 in wide and 24 in deep next to a sink. For countertop thickness and edge details around the grill, see the <Link className="link" href="/guides/outdoor-kitchen-countertop-materials">countertop materials guide</Link>.</p>
      <p>The cabinet is not just a box, either. Napoleon&apos;s manual asks for at least 10 sq in of ventilation on each end of the cabinet and at least 5 sq in of opening for side-burner combustion air, and it says that if the countertop overhangs the enclosure, the corners must be notched at least 1 3/16 in for the control-panel end caps. Check your appliance&apos;s manual for its own openings before the cabinet is built.</p>

      <h2 id="c"><span className="n">03</span>Outdoor kitchen counter height vs bar height</h2>
      <p>A bar is a second, higher surface, and NKBA ties seating clearances to its height. Its checklist uses 30, 36 and 42 in surfaces. A 42 in bar sits 6 in above a 36 in counter, and NKBA&apos;s knee space shrinks as the surface rises: 12 in at 42 in, 15 in at 36 in and 18 in at 30 in.</p>
      <p>The cabinet specs in the table cover the lower counter. A bar is a separate decision, so settle its height and its knee space before you order stools.</p>

      <h2 id="d"><span className="n">04</span>Outdoor kitchen bar overhang and knee space</h2>
      <p>NKBA states seating as knee space (24 in wide per seat, at the depths above), not as an overhang. How much of that depth comes from the countertop reaching past the cabinet depends on what is underneath. If the bar side is open below, the top must extend at least the full knee depth. If cabinets sit below, the top has to reach past the cabinet face by that much.</p>
      <p>That is a structural question as much as a dimension. Ask your fabricator how far the slab you chose can overhang unsupported at its thickness, and where a bracket or leg is needed. Separately, grill makers specify small edge overhangs, such as Weber&apos;s recommended 3/4 in, which have nothing to do with seating.</p>

      <h2 id="e"><span className="n">05</span>Aisles and landing space</h2>
      <p>Counter dimensions only work if people can move around them. NKBA&apos;s checklist sets a work aisle of 42 in for one cook and 48 in for two, a walkway of at least 36 in, and 32 to 44 in behind seats depending on whether anyone passes. Our <Link className="link" href="/guides/planning-your-outdoor-kitchen-layout">layout guide</Link> suggests a walkway wide enough for two people to pass behind the cook; go wider than the minimum where the space allows.</p>
      <p>For landing space, NKBA asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other. Those figures are for indoor cooktops, so for a grill, defer to the installation manual. If the island has to fit a limited footprint, such as a deck, add the cabinet depth to your aisle and compare the total with the space: see <Link className="link" href="/guides/outdoor-kitchen-on-a-deck">building an outdoor kitchen on a deck</Link>.</p>

      <h2 id="f"><span className="n">06</span>How wide should an outdoor kitchen counter be?</h2>
      <p>Width is modular. Danver builds its cabinets in 3 in width increments starting at 9 in. Blue Sky lists a 30 in standard cabinet, 34 in and 40 in grill cabinets, and a 52 in corner cabinet, all 26 in deep. Your run length is then the sum of the cabinets plus fillers, and the grill cabinet is the one to size first, because the appliance fixes its opening.</p>
      <p>NKBA&apos;s width guidance is about work space rather than cabinets: at least 15 in of counter on one side of a cooking surface and 12 in on the other, 24 in of width for each seat at a bar, and a prep section 36 in wide. Add those to the appliance widths to get a first estimate of the run, then check it against the space you have.</p>

      <h2 id="g"><span className="n">07</span>Worked example: how deep is the island?</h2>
      <p>Take a Blue Sky cabinet, 26 in deep, and a 42 in bar on an open bar side that needs 12 in of knee space. The island top then runs about 26 + 12 = 38 in front to back. This is our arithmetic from the published figures above, not a manufacturer&apos;s spec. Around it you would add NKBA&apos;s walkway of at least 36 in on any side where people pass, and 32 to 44 in behind the stools depending on whether anyone walks behind them.</p>
      <p>Run the same sum with your own cabinet, bar height and clearances before you commit to a footprint. It is also the quickest way to see whether an island fits on a smaller patio or a deck.</p>

      <h2 id="h"><span className="n">08</span>Accessible counter heights</h2>
      <p>If anyone who cooks uses a wheelchair or mobility aid, the 2010 ADA Standards give reference numbers. Dining and work surfaces are 28 to 34 in above the floor or ground (902.3), with a clear floor space of 30 by 48 in (305.3) and knee clearance at least 30 in wide, 11 in deep at 9 in above the floor and 8 in deep at 27 in (306.3). Danver offers 2 in ADA legs in place of its standard legs.</p>
      <p>These are federal standards for accessible design. Which rules apply to a private project is a question for your local building department, but they are a useful reference when you plan a lower prep section.</p>

      <h2 id="i"><span className="n">09</span>Printable counter dimensions checklist</h2>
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

      <h2 id="j"><span className="n">10</span>Sources</h2>
      <p>Checked Dec 10, 2026. Product dimensions change by model and year, so confirm with the maker&apos;s current documents before you build.</p>
      <ol className="srcs">
        <li>Danver, <A href="https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf">Product Specifications</A> (Feb 2020): cabinet box height, legs, ADA legs and depths.</li>
        <li>Blue Sky Outdoor Living, <A href="https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets">Specifications for outdoor kitchen cabinets</A>.</li>
        <li>Weber, <A href="https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3">Summit S-460/S-660 built-in installation manual</A>, page 3: tolerance, finished-surface dimensions, recommended overhang.</li>
        <li>Napoleon, <A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Prestige Pro 665 built-in manual</A>, page 18: grill and side-burner opening dimensions, ventilation openings, notch size.</li>
        <li>Trex Outdoor Kitchens (Danver), <A href="https://trex-outdoorkitchens.com/wp-content/uploads/2024/03/032024_InstallationGuide_TREX.pdf">Installation Guide: Stainless Outdoor Kitchen Cabinets</A> (Mar 2024): appliance spacers and shimming.</li>
        <li>NKBA, <A href="https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf">Kitchen Planning Guidelines checklist</A> (a summary of the indoor guidelines, published by an NKBA chapter for a design competition). NKBA&apos;s full <A href="https://nkba.org/planning-guidelines/">Planning Guidelines</A> book also covers outdoor living areas; we could not read it.</li>
        <li>2010 ADA Standards (as hosted by the International Code Council), <A href="https://codes.iccsafe.org/content/ADA2010P1/chapter-9-built-in-elements">2010 ADA Standards, Chapter 9</A> (902.3) and <A href="https://codes.iccsafe.org/content/ADA2010P1/chapter-3-building-blocks">Chapter 3</A> (305.3, 306.3).</li>
      </ol>
    </div>
  );
}
