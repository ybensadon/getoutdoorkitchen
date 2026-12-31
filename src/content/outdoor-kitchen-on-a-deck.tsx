/**
 * Guide body: Can you build an outdoor kitchen on a deck?
 * Format: same three pieces the repo uses for the layout guide.
 *   1) GuideEntry   -> add to GUIDES in src/content/guides.ts (category "planning").
 *   2) GuideBody    -> add to GUIDE_BODIES in src/content/guideBodies.tsx (key = slug), with Body below.
 *   3) Body + TOC   -> this file, to live in src/content/ next to LayoutGuide.tsx.
 * Also add the slug to GUIDE_BODY_SLUGS in guides.ts, or the route will 404.
 * No new CSS needed beyond the .srcs list rule noted in the countertop draft
 *   (.prose .srcs{padding-left:20px;margin:0 0 16px}.prose .srcs li{font-size:15.5px;line-height:1.6;color:var(--ink-2);margin-bottom:8px}).
 * Links: external sources use className="link" (same class the About page uses for in-text links).
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { FindBuilder, GuideLink, MaybeCalc } from "@/components/FindBuilder";
import { TRAEGER_BUILD_IN, type GuideBodyProps } from "./guide-links";

export const DECK_TOC = [
  { id: "a", label: "The short answer" },
  { id: "order", label: "Order of work" },
  { id: "b", label: "How much weight can a deck hold?" },
  { id: "c", label: "Composite or Trex deck" },
  { id: "wood", label: "Wood deck" },
  { id: "d", label: "Securing and leveling cabinets" },
  { id: "e", label: "Built-in grill: enclosure, gas, power" },
  { id: "covered", label: "Deck with a roof" },
  { id: "f", label: "Do you need a permit?" },
  { id: "g", label: "Small decks" },
  { id: "raised", label: "Raised or second-story" },
  { id: "h", label: "Questions to ask" },
  { id: "faq", label: "Questions about building on a deck" },
  { id: "i", label: "Checklist" },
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

export function DeckGuideBody({ cities, showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Can you build an outdoor kitchen on a deck?</h2>
      <p className="big">Yes, but not by simply setting an island on the boards. A standard residential deck is designed for a live load of 40 pounds per square foot spread evenly, and the American Wood Council says concentrated loads, such as hot tubs and planters, are beyond its prescriptive deck guide. A stone-topped island with appliances puts a lot of weight on a small footprint, so treat it the same way: have the framing checked, build the grill enclosure from noncombustible materials, and permit the gas and electrical work.</p>

      <h2 id="order"><span className="n">02</span>How to build an outdoor kitchen on a deck: the order of work</h2>
      <p>The order matters more than the finishes:</p>
      <ol className="steps">
        <li><b>Get the framing checked.</b> Add up the real weights of cabinets, appliances, countertop and storage, then ask an engineer or your building department to check the framing before you order anything.</li>
        <li><b>Ask what needs a permit.</b> The cabinetry is the least likely trigger. The structure, gas, electrical and plumbing usually are.</li>
        <li><b>Draw the footprint.</b> Use the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink> for cabinet depth and aisles, and the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> for the shape, then compare the total with the deck&apos;s depth.</li>
        <li><b>Choose a noncombustible enclosure</b> for the grill, as your grill&apos;s manual requires.</li>
        <li><b>Level and anchor the cabinets</b> to what the engineer or building department specifies.</li>
        <li><b>Hire licensed trades</b> for gas and electrical work, and book the inspections.</li>
        <li><b>Price it.</b> Try the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> for a planning range with sourced prices.</li>
      </ol>
      <p>Before ordering a prefabricated island for a deck, check <GuideLink slug="outdoor-kitchen-kits-vs-custom-built">what a kitchen kit includes and leaves out</GuideLink>.</p>

      <h2 id="b"><span className="n">03</span>How much weight can a deck hold?</h2>
      <p>The model building code sets the starting point. The 2021 International Residential Code (IRC) <A href="https://codes.iccsafe.org/s/IRC2021P2/chapter-3-building-planning/IRC2021P2-Pt03-Ch03-SecR301.5">Table R301.5</A> lists 40 psf (pounds per square foot) for balconies and decks, and <A href="https://codes.iccsafe.org/content/IRC2021V3.0/chapter-5-floors">Section R507.1</A> says decks are designed for that live load or the ground snow load, whichever is greater. For decks that use materials and conditions the section does not prescribe, it sends you back to Section R301, the code&apos;s general design criteria.</p>
      <p>The American Wood Council&apos;s DCA 6 deck guide is the standard prescriptive reference. Its <A href="https://permits.tiffin.cc/files/documents/18573/sections/30333.pdf">published commentary</A> (2013 edition) says its members were sized primarily for a uniformly distributed live load of 40 psf and a dead load of 10 psf. It says concentrated loads, such as those created by hot tubs and planters, are beyond its scope. It also says the guide applies to single-level residential wood decks only, and that the building official typically makes the final decision on methods and materials.</p>
      <div className="rules">
        <div>
          <Icon name="ruler" />
          <b>Add up the real weights</b>
          <span>Cabinets, each appliance, the countertop and anything stored inside. Appliance manuals and slab data sheets list weights; do not guess.</span>
        </div>
        <div>
          <Icon name="layers" />
          <b>Countertop thickness counts</b>
          <span>One maker&apos;s data sheet lists 10.3 lb/ft² for a 20 mm slab and 15.8 lb/ft² for 30 mm. See the <GuideLink slug="outdoor-kitchen-countertop-materials">countertop materials guide</GuideLink>.</span>
        </div>
        <div>
          <Icon name="pin" />
          <b>Ask where it should sit</b>
          <span>Ask the engineer where the heaviest pieces should go relative to the posts, beams and footings.</span>
        </div>
        <div>
          <Icon name="shield" />
          <b>Get it in writing</b>
          <span>An engineer&apos;s or building department&apos;s sign-off on the framing, before you order cabinets.</span>
        </div>
      </div>
      <p>Decking makers say the same thing in their own words. Trex&apos;s <A href="https://cdn.shopify.com/s/files/1/0679/8937/3105/files/2026_Trex_Decking_Installation_Guide.pdf?v=1774377844">installation guide</A> tells you to plan joist spanning ahead for hot tubs, planters and seating, and to ask the maker about specific loads.</p>
      <p>Weight also has to travel somewhere. Where a deck attaches to the house, the model code&apos;s ledger rules apply, and <A href="https://codes.iccsafe.org/content/IRC2021V3.0/chapter-5-floors">R507.9.1.1</A> says deck ledgers shall not support concentrated loads from beams or girders. That is one more reason to have a professional trace the whole load path, from the island down through the framing to the footings, rather than only the joists under it.</p>

      <h2 id="c"><span className="n">04</span>Outdoor kitchen on a composite or Trex deck</h2>
      <p>Heat is the second problem after weight. Trex&apos;s guide recommends 18 to 30 in of air space between a grill and the railing to prevent charring or staining, and tells you to check the grill maker for details. It adds that darker decking feels hotter, and that reflected sunlight from low-E windows can concentrate heat enough to char or discolor decking or make it bow.</p>
      <p>For open flame, Trex says a gas fire pit is installed by cutting around the decking, with a fire-resistant material underneath and a protective wall of stone or similar material. Wood-burning fire pits are not recommended directly on its decking without a thermal barrier. The principle carries over to anything that makes real heat: check your decking maker&apos;s written guidance before placing it.</p>
      <p>A wood-fired pizza oven is the hardest case: it is much heavier than a grill and comes with its own clearances and chimney. Read <GuideLink slug="wood-fired-outdoor-kitchen">what a wood-burning oven or grill needs outdoors</GuideLink> before you plan one on a deck.</p>
      <p>The National Fire Protection Association (NFPA) gives a plain rule for any grill: place it well away from the home and deck railings, and out from under eaves and overhanging branches. NFPA&apos;s <A href="https://www.nfpa.org/education-and-research/home-fire-safety/grilling">grilling safety page</A> adds that gas grills were involved in an average of 9,235 home fires a year, and that leaks and breaks were primarily a gas grill problem.</p>
      <p>If you were planning a tile floor or counter surround on the deck, note that <A href="https://www.tileletter.com/standards-and-methods-ensure-success-for-exterior-tile-installations/">TileLetter</A> reports there are no approved TCNA Handbook methods for installing exterior floor tile over a wood structure, subfloor or underlayment.</p>
      <p>Composite boards add a few code details. Under <A href="https://codes.iccsafe.org/content/IRC2021V3.0/chapter-5-floors">IRC R507.2.2</A>, composite deck boards must be labeled as complying with ASTM D7032, with their allowable load and maximum allowable span, and must have a flame spread index of 200 or less (ASTM E84 or UL 723) unless they are noncombustible. That is a ceiling on flame spread, not a guarantee against heat damage, so the makers&apos; grill and fire pit guidance above still applies. The code (R507.2.3) also requires stainless steel fasteners and connectors within 300 ft of a salt water shoreline.</p>

      <h2 id="wood"><span className="n">05</span>Outdoor kitchen on a wood deck</h2>
      <p>The sources we cite do not single out wood decking. The limits they set apply to every deck: the structural load, a noncombustible grill enclosure, and clearance from railings, eaves and the house. The International Residential Code lists 40 psf for decks, the American Wood Council&apos;s deck guide says concentrated loads such as hot tubs and planters are beyond its scope, and grill makers such as Napoleon say not to use wood or drywall in the enclosure. NFPA says to keep a grill well away from the home and railings. So a wood deck can host a kitchen only after the framing is checked, and the cabinets and counter around the grill still cannot be wood. Ask your building department whether it adds local rules.</p>

      <h2 id="d"><span className="n">06</span>Securing and leveling cabinets on a deck</h2>
      <p>The makers of stainless outdoor kitchen cabinets say local rules come first. The <A href="https://trex-outdoorkitchens.com/wp-content/uploads/2024/03/032024_InstallationGuide_TREX.pdf">installation guide for Trex Outdoor Kitchens</A> (made by Danver) says local building codes may supersede its instructions. It adds that in high-wind areas, such as a rooftop or a region prone to tornados or hurricanes, you are likely required by building code to secure the cabinetry to an immovable structure such as a wall, floor or concrete base. On a deck, ask the engineer what that anchor should be.</p>
      <p>The same guide insists that every cabinet be level, square and plumb, checked with a level at least 4 ft long (6 or 8 ft preferred), corner to corner and front to back. Check the deck surface where the cabinets will sit before you order, because a run of cabinets is only as true as the surface under it.</p>
      <p>Building on paving instead? The same leveling work applies to <GuideLink slug="outdoor-kitchen-on-a-sloped-patio">a kitchen set on an uneven patio</GuideLink>.</p>

      <h2 id="e"><span className="n">07</span>Built-in grill on a deck: enclosure, gas and power</h2>
      <p>A built-in grill sits in an enclosure, and the manuals are strict about what it is made of. Napoleon&apos;s <A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Prestige Pro 665 manual</A> says the cabinet frame, cabinet and countertop must be noncombustible, names materials such as steel studs, cement board, ceramic tile and marble, and says not to use wood or drywall. It also says a propane tank cannot be stored below the grill and recommends an outdoor GFI outlet. Weber&apos;s <A href="https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3">built-in manual</A> likewise requires a noncombustible countertop. Read the manual for your grill before you design the island.</p>
      <p>Gas and electric are where permits come in. Under the model code, a permit is needed to install or alter electrical, gas, mechanical or plumbing systems regulated by the code (<A href="https://codes.iccsafe.org/content/IRC2021P2/chapter-1-scope-and-administration">IRC R105.1</A>), and its gas exemptions list portable appliances and minor repairs, not new fixed piping. Ask your builder who pulls those permits and who books the inspections, as in our <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>.</p>
      <div className="callout">
        <Icon name="flame" />
        <span><b>Condo or apartment deck?</b> NFPA&apos;s explainer on its fire code (NFPA 1, 2019; later editions have changed some details) says that for buildings other than one- and two-family dwellings, grills are not to be used on a balcony, under an overhang or within 10 ft of a structure, though listed equipment permanently installed to its listing, codes and instructions is permitted. Check your local fire code and your association&apos;s rules.</span>
      </div>

      <h2 id="covered"><span className="n">08</span>Outdoor kitchen on a deck with a roof</h2>
      <p>NFPA says to place a grill out from under eaves and overhanging branches. Traeger&apos;s instructions for its built-in grills say to use the grill only in a well-ventilated area and never to install it in a garage, breezeway, shed or any other enclosed space. How much cover turns a deck into an enclosed space is a question for your grill&apos;s manual and your building department, and a roof is a structure the building department may want to permit separately.</p>

      <h2 id="f"><span className="n">09</span>Do you need a permit to build an outdoor kitchen on a deck?</h2>
      <p>Possibly, and the cabinetry is the least likely part to need one. The model code&apos;s permit exemptions list cabinets, counter tops and similar finish work, so the cabinetry is not the usual trigger. The structure and the utilities are. The same list exempts only decks not exceeding 200 square feet that are no more than 30 in above grade at any point, are not attached to a dwelling and do not serve the required exit door.</p>
      <p>Those are the 2021 IRC&apos;s <A href="https://codes.iccsafe.org/content/IRC2021P2/chapter-1-scope-and-administration">R105.2 exemptions</A>. Cities adopt and amend the code in their own way, so call your building department, describe the kitchen and ask what it needs to see.</p>

      <h2 id="g"><span className="n">10</span>Outdoor kitchen ideas for a small deck</h2>
      <p>On a small deck, clearances decide what fits. Start with the footprint of the cabinets (see <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions</GuideLink>), add the aisle you want behind the cook, and compare the total with the deck&apos;s depth before you pick a layout. Keep the grill at least Trex&apos;s 18 to 30 in from the railing, or whatever your grill maker says if it is more.</p>
      <p>The five layouts in our <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink> still apply. A straight run suits small spaces but crowds the prep and hot zones, and a galley needs an aisle wide enough for two people. For a compact deck station, see <Link className="link" href="/designs/small-deck-grill-and-prep-station">the lightweight deck grill design</Link>. For a kitchen tucked under an elevated deck rather than on the boards, see <Link className="link" href="/designs/outdoor-kitchen-under-deck">an under-deck shade kitchen</Link>. For block vs modular frames, see <GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">cinder block and cement board framing</GuideLink>. For the floor itself, see <GuideLink slug="outdoor-kitchen-flooring-and-pavers">outdoor kitchen flooring and pavers</GuideLink>.</p>

      <h2 id="raised"><span className="n">11</span>Outdoor kitchen on a raised or second-story deck</h2>
      <p>A taller deck changes the questions, not just the numbers. The American Wood Council&apos;s deck guide covers single-level residential wood decks only. The model code&apos;s permit exemption stops at 30 in above grade. And under R507.9.1.1 deck ledgers shall not support concentrated loads from beams or girders, so the load path from the island down to the footings has to be traced rather than assumed. Treat a tall, multi-level or heavily loaded deck as a job for a licensed professional.</p>

      <h2 id="h"><span className="n">12</span>Questions to ask before you buy cabinets</h2>
      <p>Take this list to your engineer or building department. None of it can be answered from a web page, and the answers are what turn a plan into a permit.</p>
      <ul className="check">
        <li><i />What loads should the framing be checked for, including the concentrated weight of the island?</li>
        <li><i />Where should the heaviest pieces sit relative to the posts, beams and footings?</li>
        <li><i />Which edition of the building code does the city enforce, and with what local changes?</li>
        <li><i />Which parts need a permit: the structure, the gas line, the electrical work?</li>
        <li><i />How must the cabinets be anchored, and which inspections are required?</li>
      </ul>

      <h2 id="faq"><span className="n">13</span>Questions about building on a deck</h2>
      <h3>Can you put an outdoor kitchen on a deck?</h3>
      <p>Yes, if the deck framing is confirmed for the weight and the grill is installed to its manual. Standard residential decks are designed for 40 pounds per square foot spread evenly (2021 IRC), so a stone-topped island needs its own check.</p>
      <h3>Can I put a grill on a composite or Trex deck?</h3>
      <p>Trex&apos;s installation guide recommends 18 to 30 in of air space between a grill and the railing, and tells you to check the grill maker for details. It also says darker decking feels hotter, and that reflected sunlight from low-E windows can concentrate heat enough to char or discolor decking. Follow both the decking maker and the grill maker.</p>
      <h3>How much weight can a deck hold?</h3>
      <p>The model code starts at 40 psf for decks. Concentrated loads, which is what an island is, are outside the American Wood Council&apos;s prescriptive guide, so have the framing checked.</p>
      <h3>Do I need a permit to build an outdoor kitchen on a deck?</h3>
      <p>Possibly. The cabinetry is the least likely trigger. The structure and the utilities are. The model code&apos;s exemption covers only decks of 200 square feet or less that are no more than 30 in above grade, are not attached to a dwelling and do not serve the required exit door. Call your building department.</p>
      <h3>Do I need an engineer?</h3>
      <p>The guide&apos;s sources say the building official typically makes the final decision on methods and materials. An engineer&apos;s or building department&apos;s sign-off on the framing, before you order cabinets, is what we recommend.</p>
      <h3>Can I build an outdoor kitchen on a second-story deck?</h3>
      <p>It needs more care than a ground-level deck. See the raised-deck section above.</p>

      <h2 id="i"><span className="n">14</span>Deck outdoor kitchen checklist</h2>
      <ul className="check">
        <li className="ok"><i />Deck framing checked for the island&apos;s weight by an engineer or the building department</li>
        <li className="ok"><i />Weights listed for cabinets, appliances, countertop and storage</li>
        <li><i />Grill enclosure and countertop noncombustible, per the grill manual</li>
        <li><i />Grill kept clear of railings, eaves and the house wall</li>
        <li><i />Decking maker&apos;s guidance read for heat and open flame</li>
        <li><i />Gas and electrical permits sorted, with a licensed trade lined up</li>
        <li><i />Apartment or condo fire-code and association rules checked</li>
      </ul>

      <FindBuilder slug="outdoor-kitchen-on-a-deck" cities={cities} number="15" />

      <h2 id="j"><span className="n">16</span>Sources</h2>
      <p>Checked Dec 10 and Dec 14, 2026. Codes and manufacturer guidance change, so confirm the current versions with your building department and the makers.</p>
      <ol className="srcs">
        <li>International Code Council, <A href="https://codes.iccsafe.org/s/IRC2021P2/chapter-3-building-planning/IRC2021P2-Pt03-Ch03-SecR301.5">2021 IRC R301.5 Live load</A>, which lists balconies and decks at 40 psf.</li>
        <li>International Code Council, <A href="https://codes.iccsafe.org/content/IRC2021V3.0/chapter-5-floors">2021 IRC Chapter 5, Section R507 Exterior Decks</A>.</li>
        <li>International Code Council, <A href="https://codes.iccsafe.org/content/IRC2021P2/chapter-1-scope-and-administration">2021 IRC Chapter 1, R105 Permits</A> (R105.1 and R105.2).</li>
        <li>American Wood Council, <A href="https://permits.tiffin.cc/files/documents/18573/sections/30333.pdf">Commentary to DCA 6, Prescriptive Residential Wood Deck Construction Guide</A> (2013; copy hosted on permits.tiffin.cc). awc.org itself blocked automated access when we checked.</li>
        <li>Trex, <A href="https://cdn.shopify.com/s/files/1/0679/8937/3105/files/2026_Trex_Decking_Installation_Guide.pdf?v=1774377844">2026 Trex Decking Installation Guide</A> (copy hosted on a dealer site): grill clearance, hot tubs and planters, fire pits, heat.</li>
        <li>NFPA, <A href="https://www.nfpa.org/education-and-research/home-fire-safety/grilling">Grilling safety</A> and <A href="https://www.nfpa.org/news-blogs-and-articles/blogs/2019/05/31/nfpa-1-proper-use-and-location-of-grills-and-other-cooking-equipment-firecodefridays">NFPA 1: proper use and location of grills</A>.</li>
        <li>Napoleon, <A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Prestige Pro 665 built-in manual</A>, page 18.</li>
        <li>Trex Outdoor Kitchens (Danver), <A href="https://trex-outdoorkitchens.com/wp-content/uploads/2024/03/032024_InstallationGuide_TREX.pdf">Installation Guide: Stainless Outdoor Kitchen Cabinets</A> (Mar 2024).</li>
        <li>Weber, <A href="https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3">Summit S-460/S-660 built-in installation manual</A>, page 3.</li>
        <li>TileLetter, <A href="https://www.tileletter.com/standards-and-methods-ensure-success-for-exterior-tile-installations/">Standards and methods ensure success for exterior tile installations</A>.</li>
        <li>Cosentino, <A href="https://assetstools.cosentino.com/api/v1/bynder/doc/221CDFBE-BDF0-4AD3-97C0F4C88210F87D/dekton-technical-datasheet-en.pdf">Dekton Technical Data Sheet</A>: slab weights by thickness.</li>
        <li>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline &amp; Timberline XL build-in instructions</A>: use the grill only in a well-ventilated area, and never in a garage, breezeway, shed or other enclosed space. Read Dec 14, 2026. Model-specific.</li>
      </ol>
    </div>
  );
}

