import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/lib/icons";
import { FindBuilder, GuideLink, MaybeCalc } from "@/components/FindBuilder";
import { TRAEGER_BUILD_IN, type GuideBodyProps } from "./guide-links";

export const LAYOUT_TOC = [
  { id: "a", label: "Start with how you cook" },
  { id: "plan", label: "How to plan, step by step" },
  { id: "b", label: "Think in four zones" },
  { id: "triangle", label: "Work triangle" },
  { id: "organize", label: "How to organize each zone" },
  { id: "c", label: "Pick a layout" },
  { id: "plans", label: "Layout plans with measurements" },
  { id: "d", label: "Landing space & clearances" },
  { id: "e", label: "Wind, smoke & sun" },
  { id: "distance", label: "Distance from the house" },
  { id: "f", label: "Plan the utilities" },
  { id: "planner", label: "A layout planner" },
  { id: "faq", label: "Layout questions" },
  { id: "g", label: "Checklist" },
  { id: "builders", label: "Find a builder" },
  { id: "sources", label: "Sources" },
];

const LAYOUTS: { name: string; path: ReactNode; best: string; watch: string }[] = [
  { name: "Straight", path: <path d="M12 18h56" />, best: "Small patios and tight budgets.", watch: "Prep and hot zones crowd each other." },
  { name: "L-shape", path: <path d="M14 14v28h50" />, best: "Corners; keeps zones apart naturally.", watch: "The inside corner is hard to reach." },
  { name: "U-shape", path: <path d="M14 12v30h52V12" />, best: "Serious cooks who want maximum counter.", watch: "Needs room, and the cook can feel boxed in." },
  { name: "Island", path: <rect x="18" y="20" width="44" height="16" rx="3" />, best: "Cooking face to face with guests.", watch: "Utilities must run under the patio to reach it." },
  { name: "Galley", path: <path d="M12 14h56M12 42h56" />, best: "Splitting hot and cold across a walkway.", watch: "Keep the aisle wide enough for two people." },
];

const RULES: { icon: IconName; title: string; body: string }[] = [
  { icon: "ruler", title: "Counter on both sides of the grill", body: "NKBA's checklist asks for at least 15 in of counter on one side of a cooking surface and 12 in on the other. That is for indoor cooktops, so for a grill follow its manual." },
  { icon: "oven", title: "A landing zone at the oven", body: "Heat-proof counter right beside the mouth for peels and resting." },
  { icon: "users", title: "Room to pass", body: "Leave a walkway wide enough for two people to pass behind the cook." },
  { icon: "flame", title: "Combustible clearances", body: "Follow each appliance's installation manual, especially near wood and siding." },
];

const CHECKLIST: [string, boolean][] = [
  ["Main cooking method and anchor appliance chosen", true],
  ["Zones run cold → wet → prep → hot", true],
  ["Landing counter beside every hot appliance", false],
  ["Storage planned for each zone, with raw and cooked kept apart", false],
  ["Hot zone downwind of seating", false],
  ["Shade or cover planned for your climate", false],
  ["Gas, power and water runs measured from the house", false],
  ["Clearances checked against appliance manuals", false],
];

function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function LayoutGuideBody({ cities, showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Start with how you cook</h2>
      <p className="big">The best layout follows the cooking, not the catalog. Before you sketch anything, write down the three meals you&apos;ll make most.</p>
      <p>A family that grills burgers on weeknights needs a different kitchen from one that hosts a Saturday asado or fires up a pizza oven for twenty. Your main cooking method decides the anchor appliance. Everything else is arranged around it. If that anchor is a wood-burning oven, grill or smoker, read <GuideLink slug="wood-fired-outdoor-kitchen">planning a wood-fired outdoor kitchen</GuideLink> before you fix its spot, because its clearances and chimney change the layout.</p>

      <h2 id="plan"><span className="n">02</span>How to plan an outdoor kitchen, step by step</h2>
      <ol className="steps">
        <li><b>Write down the three meals you cook most.</b> They decide the anchor appliance.</li>
        <li><b>Walk the site at dinner time.</b> Note the wind, the glare, the view, and which doors and windows the smoke would drift toward.</li>
        <li><b>Pick a layout</b> from the five shapes below.</li>
        <li><b>Size the run.</b> Take each appliance&apos;s opening from its manual and add the cabinet widths. The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions guide</GuideLink> has the published numbers.</li>
        <li><b>Plan storage by zone.</b> Decide what lives in each cabinet before you order them; the <a className="link" href="#organize">organizing table</a> below lists what goes where.</li>
        <li><b>Add the aisles.</b> NKBA&apos;s checklist asks for a 42 in work aisle for one cook, 48 in for two, and a walkway of at least 36 in.</li>
        <li><b>Check clearances and permits.</b> Each appliance manual sets its own clearances to anything that can burn. Gas, electrical and plumbing work usually needs a permit; ask your building department. If the kitchen is on a deck, read <GuideLink slug="outdoor-kitchen-on-a-deck">building on a deck</GuideLink> first.</li>
        <li><b>Price it and get quotes.</b> Try your layout in the <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc>, then ask two or three builders for an itemized written quote that covers structure, utilities, appliances and permits.</li>
      </ol>

      <h2 id="b"><span className="n">03</span>Think in four zones</h2>
      <p>Designers borrow a trick from indoor kitchens: split the space into zones so the cook isn&apos;t crossing paths with guests, or carrying raw meat past the bar.</p>
      <figure className="zones">
        <div className="zs">
          <svg viewBox="0 0 560 280" role="img" aria-label="L-shaped outdoor kitchen plan showing cold, wet, prep and hot zones in order, with a guest side across the counter">
   <rect x="0" y="0" width="560" height="280" rx="14" fill="#F7F1E8" />
   <path d="M40 40h480v70H110v130H40z" fill="#EFE6D8" stroke="#B9AE9C" strokeWidth="2" />
   <rect x="48" y="48" width="56" height="186" rx="8" fill="#A7B89A" opacity=".85" />
   <rect x="112" y="48" width="120" height="54" rx="8" fill="#9DB8C9" />
   <rect x="240" y="48" width="130" height="54" rx="8" fill="#E9B44C" opacity=".85" />
   <rect x="378" y="48" width="134" height="54" rx="8" fill="#A9482B" />
   <text x="76" y="146" textAnchor="middle" style={{ fontFamily: "var(--sans)" }} fontWeight="650" fontSize="13" fill="#1F1A16" transform="rotate(-90 76 146)">COLD · fridge</text>
   <text x="172" y="80" textAnchor="middle" style={{ fontFamily: "var(--sans)" }} fontWeight="650" fontSize="13" fill="#1F1A16">WET · sink</text>
   <text x="305" y="80" textAnchor="middle" style={{ fontFamily: "var(--sans)" }} fontWeight="650" fontSize="13" fill="#1F1A16">PREP · landing</text>
   <text x="445" y="80" textAnchor="middle" style={{ fontFamily: "var(--sans)" }} fontWeight="650" fontSize="13" fill="#fff">HOT · grill, oven</text>
   <path d="M150 200h330" stroke="#6B6157" strokeWidth="2" strokeDasharray="6 6" />
   <text x="315" y="190" textAnchor="middle" style={{ fontFamily: "var(--mono)" }} fontSize="12.5" fill="#6B6157">guest side · seating faces the cook</text>
   <path d="M150 150C260 120 360 120 440 125" fill="none" stroke="#E5873A" strokeWidth="2.5" markerEnd="url(#a2)" />
   <defs><marker id="a2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0l10 5-10 5z" fill="#E5873A" /></marker></defs>
   <text x="200" y="150" style={{ fontFamily: "var(--mono)" }} fontSize="12.5" fill="#A9482B">food flows cold → hot</text>
   <circle cx="520" cy="250" r="16" fill="none" stroke="#6B6157" strokeWidth="1.5" /><path d="M520 238v-10M514 232l6-6 6 6" stroke="#6B6157" strokeWidth="1.5" fill="none" /><text x="520" y="254" textAnchor="middle" style={{ fontFamily: "var(--mono)" }} fontSize="10" fill="#6B6157">wind</text>
  </svg>
        </div>
        <div className="zl">
          <div><i style={{ background: "#A7B89A" }} /><span><b>Cold</b>Fridge, ice, drinks</span></div>
          <div><i style={{ background: "#9DB8C9" }} /><span><b>Wet</b>Sink, trash, cleanup</span></div>
          <div><i style={{ background: "#E9B44C" }} /><span><b>Prep</b>Counter, cutting, plating</span></div>
          <div><i style={{ background: "#A9482B" }} /><span><b>Hot</b>Grill, oven, smoker</span></div>
        </div>
        <figcaption>Example plan: an L-shape with food moving from cold to hot, and guests kept on the far side of the counter.</figcaption>
      </figure>
      <h3 id="triangle">The work triangle</h3>
      <p>Designers also borrow the kitchen work triangle. NKBA&apos;s indoor checklist asks for work centers (sink, cooking surface, refrigerator) whose three legs total 26 ft or less, with no leg shorter than 4 ft or longer than 9 ft. Outdoors it is a sanity check rather than a rule. If your sink, grill and fridge are far apart, the cook will do the walking.</p>
      <p>If the ground is not level, measure it first using <GuideLink slug="outdoor-kitchen-on-a-sloped-patio">how to plan an outdoor kitchen on a sloped patio</GuideLink>.</p>

      <h2 id="organize"><span className="n">04</span>How to organize an outdoor kitchen</h2>
      <p>Organizing an outdoor kitchen is mostly about keeping every item in the zone where you use it, so the cook is not walking into the house mid-cook. Use the four zones above as storage zones too.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead>
            <tr><th>Zone</th><th>What to keep there</th><th>Why</th></tr>
          </thead>
          <tbody>
            <tr><td>Cold: fridge, ice</td><td>Drinks, marinated meat, ingredients that must stay cold</td><td>USDA&apos;s food safety service says to keep meat and poultry refrigerated until it is ready to grill, and to hold cold food at 40 °F or below</td></tr>
            <tr><td>Wet: sink, trash</td><td>Soap, cloths, trash and recycling</td><td>Cleanup stays away from the food you are about to cook or serve</td></tr>
            <tr><td>Prep: counter</td><td>Cutting boards, knives, bowls, platters. Keep one board and platter for raw meat and a separate one for cooked food</td><td>USDA says not to use the same platter and utensils for raw and cooked meat and poultry</td></tr>
            <tr><td>Hot: grill, oven, smoker</td><td>Long-handled tongs, a food thermometer, a peel or brush by a pizza oven, heat-proof gloves</td><td>NFPA advises long-handled grilling tools, and keeping anything that can burn, such as a towel, oven mitt or food wrappers, at least 3 ft from open flames and the grill. Store mitts and towels in a drawer, not on the grill shelf</td></tr>
            <tr><td>Fuel and ash</td><td>Firewood, pellets or charcoal, and a metal can with a tight-fitting lid for cold coals and ash</td><td>NFPA says to empty coals into a metal container with a tight-fitting lid, never a trash can. Keep firewood out of every clearance zone: see <GuideLink slug="wood-fired-outdoor-kitchen">where firewood can go near a wood oven</GuideLink></td></tr>
          </tbody>
        </table>
      </div>
      <h3>How to organize outdoor kitchen cabinets</h3>
      <ol className="steps">
        <li><b>Group by zone, not by item type.</b> Store the items in the table above in the cabinet under or next to where they are used.</li>
        <li><b>Keep raw and cooked separate.</b> Give raw-meat tools their own drawer so a clean platter never shares space with a used one.</li>
        <li><b>Put tall and heavy items low</b> in the base cabinets, and keep the counter clear as landing space for food coming off the grill.</li>
        <li><b>Plan for waste and fuel.</b> A trash pull-out in the wet zone, and a dry, covered spot for firewood, keep both out of the cook&apos;s way.</li>
        <li><b>Leave air vents clear.</b> Built-in gas grills can need cabinet ventilation. Napoleon&apos;s Prestige Pro 665 manual, for example, requires a minimum of 10 sq in of ventilation on each end of the cabinet, and says a propane tank cannot be stored below the gas grill.</li>
      </ol>
      <p>Cold food needs a cold place. USDA&apos;s food safety service says perishable food should be refrigerated within 2 hours, or within 1 hour above 90 °F. In hot weather, a fridge in the outdoor kitchen means the food never sits on a sunny counter while you cook.</p>
      <h3>Storage by zone: hot, prep, cold and clean</h3>
      <p>Give each zone its own storage so the cook is not crossing the island for a tool. Hot-zone drawers hold long-handled tongs, a thermometer and heat-proof gloves. Prep storage holds boards, knives, bowls and platters, with raw and cooked kept apart. Cold storage is the fridge, ice and drinks. The clean or wet zone holds soap, cloths, the trash pull-out and recycling. Cabinet materials for those openings are compared in <GuideLink slug="outdoor-kitchen-cabinet-materials">outdoor kitchen cabinet materials</GuideLink>.</p>
      <h3>Drawers vs doors</h3>
      <p>Drawers bring tools to you without kneeling into a dark cabinet, which is why prep knives and grilling tools often live in drawers. Doors suit tall bottles, a bin, or a tank that has to stand upright. Danver&apos;s outdoor cabinets include full-height door bases, door-and-drawer bases, and drawer bases; pick the mix from the maker&apos;s spec sheet and the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height and depth guide</GuideLink>.</p>
      <h3>Trash pull-out next to prep</h3>
      <p>NKBA&apos;s checklist asks for at least two waste receptacles, with one near a sink. Put a trash pull-out in the wet or prep zone, next to the board and the sink, so peelings and packaging leave the counter without a trip across the hot zone. Keep a second bin for recycling if you have the width. On a two-wall plan, the galley can put cleanup on the cook wall; see <Link className="link" href="/designs/galley-two-wall-chef-outdoor-kitchen">a galley chef kitchen</Link>.</p>
      <h3>Paper towel drawer</h3>
      <p>A paper-towel or utensil drawer keeps rolls and wrap off the counter and out of the weather. The designer lists that drawer as Get a quote, because the price file has no sourced range yet. Put it in the prep zone, not on the grill shelf: NFPA advises keeping towels, mitts and wrappers at least 3 ft from open flames and the grill.</p>
      <h3>Propane tank drawer</h3>
      <p>A tank drawer is not a free place to hide a cylinder. Napoleon&apos;s built-in manual says a propane tank cannot be stored below the gas grill. Plan where the tank sits with the grill manual, the <GuideLink slug="outdoor-kitchen-gas-line-and-fuel-guide">gas line guide</GuideLink> and a licensed installer. Local code decides what is allowed; do not guess a clearance.</p>
      <h3>Weatherproof storage</h3>
      <p>Outdoor cabinets need rain gaskets or another seal the maker rates for weather, and vents the grill manual requires must stay clear. Stainless grade near salt air is covered in the cabinet materials guide. In a freeze climate, drain water and follow the <GuideLink slug="winterizing-an-outdoor-kitchen-for-cold-climates">winterizing guide</GuideLink> so stored lines and ice makers are not left wet.</p>
      <h3>What to keep indoors</h3>
      <p>USDA says to keep meat and poultry refrigerated until it is ready to grill, and to refrigerate perishable food within 2 hours, or within 1 hour above 90 °F. Food that will not go straight on the grill stays in the indoor fridge or a cooler at 40 °F or below. Also keep indoors anything the maker does not rate for weather: spare electronics, paper goods you are not using that day, charcoal starter fluid out of reach of children and away from heat (NFPA), and indoor cushions that are not outdoor-rated. A U-shaped bar or a freestanding island still uses the same zones; see <Link className="link" href="/designs/u-shaped-outdoor-kitchen-with-bar">a U-shaped bar</Link> and <Link className="link" href="/designs/outdoor-kitchen-island-with-seating">an island with seating</Link>.</p>

      <h2 id="c"><span className="n">05</span>Pick a layout</h2>
      <p>Almost every outdoor kitchen is a version of one of five shapes. Choose by space, budget and how social you want the cook to be.</p>
      <div className="los">
        {LAYOUTS.map((l) => (
          <div key={l.name} className="lo">
            <svg viewBox="0 0 80 56" fill="none" stroke="currentColor" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{l.path}</svg>
            <div>
              <b>{l.name}</b>
              <p><span>Best for</span> {l.best}</p>
              <p><span>Watch for</span> {l.watch}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 id="plans"><span className="n">06</span>Outdoor kitchen layout plans with measurements</h2>
      <p>The five layouts differ most in the floor space they need. Use the published figures below and your own cabinet depth.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead>
            <tr><th>Layout</th><th>What to measure</th><th>Published numbers to plug in</th></tr>
          </thead>
          <tbody>
            <tr><td>Straight</td><td>Run length, and the walkway in front</td><td>Walkway of at least 36 in (NKBA)</td></tr>
            <tr><td>L-shape</td><td>Both legs, and the walkway along the open sides</td><td>Walkway of at least 36 in; keep the inside corner reachable</td></tr>
            <tr><td>U-shape</td><td>The gap between the two legs</td><td>Work aisle of 42 in for one cook, 48 in for two (NKBA). With 26 in cabinets (Blue Sky) on both sides, that is 26 + 42 + 26 = 94 in for one cook or 100 in for two (our arithmetic)</td></tr>
            <tr><td>Island</td><td>Island depth, then the aisle on each side</td><td>Cabinet depth plus 12 to 18 in of knee space if you add seating; see the <GuideLink slug="outdoor-kitchen-counter-height-and-depth">dimensions guide</GuideLink></td></tr>
            <tr><td>Galley</td><td>The aisle between the two runs</td><td>Same aisle as the U-shape: 94 in or 100 in with 26 in cabinets (our arithmetic)</td></tr>
          </tbody>
        </table>
      </div>
      <p>To see what a given length holds, read <GuideLink slug="what-fits-in-a-6-ft-outdoor-kitchen">what a 6 ft run fits</GuideLink>, <GuideLink slug="what-fits-in-an-8-ft-outdoor-kitchen">what an 8 ft run fits</GuideLink>, <GuideLink slug="what-fits-in-a-10-ft-outdoor-kitchen">what a 10 ft run fits</GuideLink>, <GuideLink slug="what-fits-in-a-14-ft-outdoor-kitchen">what a 14 ft straight or L-shaped run fits</GuideLink> and <GuideLink slug="what-fits-in-a-16-ft-outdoor-kitchen">what a 16 ft run fits</GuideLink>. To compare a straight run with an L-shape, see <GuideLink slug="straight-vs-l-shaped-outdoor-kitchen">straight vs L-shaped outdoor kitchen</GuideLink>. For L-shaped legs and corners, see <GuideLink slug="l-shaped-outdoor-kitchen-dimensions">L-shaped outdoor kitchen dimensions</GuideLink>. For a U-shape with room for guests, see <Link className="link" href="/designs/u-shaped-outdoor-kitchen-with-bar">a U-shaped bar design</Link>. For how a U-shape&apos;s linear feet split across its three runs, see <GuideLink slug="u-shaped-outdoor-kitchen-dimensions">U-shaped outdoor kitchen dimensions</GuideLink>. For a freestanding island, see <Link className="link" href="/designs/outdoor-kitchen-island-with-seating">a freestanding island with bar seating</Link>. For two parallel runs, see <Link className="link" href="/designs/galley-two-wall-chef-outdoor-kitchen">a galley chef kitchen</Link>. For a grill island with a separate fire-pit zone, see <Link className="link" href="/designs/backyard-grill-and-fire-pit-lounge">a grill and fire-pit lounge</Link>. For a run set against the house wall, see <Link className="link" href="/designs/outdoor-kitchen-against-house-wall">a back-wall patio kitchen</Link>. For the size ladder and every what-fits guide, see <GuideLink slug="what-size-should-an-outdoor-kitchen-be">what size an outdoor kitchen should be</GuideLink>. Whether a built kitchen is worth the patio is in <GuideLink slug="is-an-outdoor-kitchen-worth-it">is an outdoor kitchen worth it</GuideLink>. DIY scope is in <GuideLink slug="can-you-build-your-own-outdoor-kitchen">can you build your own outdoor kitchen</GuideLink>.</p>

      <h2 id="d"><span className="n">07</span>Landing space &amp; clearances</h2>
      <p>Every appliance needs somewhere to put things down. A platter of raw steaks has to land next to the grill, and a pizza needs a spot by the oven mouth.</p>
      <div className="rules">
        {RULES.map((r) => (
          <div key={r.title}>
            <Icon name={r.icon} />
            <b>{r.title}</b>
            <span>{r.body}</span>
          </div>
        ))}
      </div>
      <div className="callout">
        <Icon name="info" />
        <span>Clearances vary by appliance and by local code. Treat the numbers above as starting points and confirm them with your builder and the manufacturer&apos;s manual.</span>
      </div>

      <h2 id="e"><span className="n">08</span>Wind, smoke &amp; sun</h2>
      <p>Watch where the wind usually blows on summer evenings and put the hot zone downwind of seating, so smoke drifts away from guests and the house. Check where the sun sets: the cook shouldn&apos;t stare into it for an hour.</p>
      <div className="callout herb">
        <Icon name="leaf" />
        <span><b>Try this:</b> stand where the grill will go at dinner time for a few evenings. Note the breeze, the glare and the view.</span>
      </div>
      <p>Choose the surface underfoot as well; <GuideLink slug="outdoor-kitchen-flooring-and-pavers">our guide to outdoor kitchen flooring</GuideLink> compares pavers, concrete, tile and stone.</p>

      <h2 id="distance"><span className="n">09</span>How far should an outdoor kitchen be from the house?</h2>
      <p>There is no single distance. NFPA says to place a grill well away from the home and deck railings, and out from under eaves and overhanging branches. Built-in grill makers add their own clearances to anything that can burn. Traeger&apos;s build-in instructions, for example, say not to install a grill on or near combustibles, including combustible floors, countertops, cabinets, railings, home siding, window frames, furniture and trees, and never in a garage, breezeway, shed or other enclosed space. Local fire code can add more. Read your grill&apos;s manual, then ask your building department.</p>

      <h2 id="f"><span className="n">10</span>Plan the utilities</h2>
      <p>Gas, power and water are where budgets swell. The closer the kitchen sits to the house, the shorter and cheaper every run. Decide early whether you&apos;ll use natural gas or propane, how many outlets and lights you want, and whether a sink is worth a drain line.</p>
      <p>Utility work usually needs licensed trades and permits. Ask your builder who pulls them and who schedules the inspections.</p>

      <h2 id="planner"><span className="n">11</span>Try your layout in the calculator</h2>
      <p>The <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> lets you pick one of the same five layouts, set the run length in feet, and add appliances and extras. Each price shows its source and the date it was checked. These are planning ranges, not quotes. Pick your metro for local labor wages (BLS), and anything we couldn&apos;t source shows &quot;Get a quote&quot;.</p>

      <h2 id="faq"><span className="n">12</span>Layout questions</h2>
      <h3>How do I plan an outdoor kitchen?</h3>
      <p>Start with what you cook, walk the site at dinner time, choose one of the five layouts, size the run from your appliance manuals, add aisles, and check clearances and permits. The step-by-step list above walks through each.</p>
      <h3>What is the best layout for a small outdoor kitchen?</h3>
      <p>A straight run suits small patios and tight budgets, and a galley splits hot and cold across a walkway if you can give it enough aisle (about 94 in with 26 in cabinets, our arithmetic from published figures). For the full width and what each run holds, see <GuideLink slug="galley-outdoor-kitchen-dimensions">galley outdoor kitchen dimensions</GuideLink>.</p>
      <h3>How wide should the aisle be?</h3>
      <p>NKBA&apos;s checklist asks for 42 in for one cook, 48 in for two, and at least 36 in for a walkway.</p>
      <h3>Where should the grill go relative to seating?</h3>
      <p>Downwind of seating, so smoke drifts away from guests and the house.</p>
      <h3>How do I organize an outdoor kitchen?</h3>
      <p>Store everything in the zone where you use it: cold items by the fridge, cleanup by the sink, boards and platters in the prep area, and grilling tools beside the grill. Keep separate boards, utensils and platters for raw and cooked meat. The table above maps each zone.</p>
      <h3>How should I organize outdoor kitchen cabinets?</h3>
      <p>Group by zone, keep raw-meat tools apart from clean platters, keep landing space on the counter clear, and leave any cabinet vents your grill&apos;s manual requires unobstructed.</p>
      <h3>Do I need a permit for an outdoor kitchen?</h3>
      <p>Possibly. The cabinets are the least likely trigger. Gas, electrical and plumbing work and any structure usually are. Your building department decides. See <GuideLink slug="do-you-need-a-permit-for-an-outdoor-kitchen">do you need a permit for an outdoor kitchen</GuideLink>, and the <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink> for the model-code basis on decks.</p>

      <h2 id="g"><span className="n">13</span>Your layout checklist</h2>
      <ul className="check">
        {CHECKLIST.map(([t, ok]) => (
          <li key={t} className={ok ? "ok" : undefined}><i />{t}</li>
        ))}
      </ul>

      <FindBuilder slug="planning-your-outdoor-kitchen-layout" cities={cities} number="14" />

      <h2 id="sources"><span className="n">15</span>Sources</h2>
      <p>Checked Dec 14, 2026; organizing section sources checked Dec 17, 2026, and expanded Dec 29, 2026. The indoor NKBA figures are a planning checklist, not a building code. Confirm clearances with your grill&apos;s manual and your building department.</p>
      <ol className="srcs">
        <li>NKBA, <A href="https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf">Kitchen Planning Guidelines checklist</A> (a summary of the indoor guidelines): work triangle, aisles, walkway and landing counter.</li>
        <li>NFPA, <A href="https://www.nfpa.org/education-and-research/home-fire-safety/grilling">Grilling safety</A>: place a grill well away from the home, deck railings, eaves and overhanging branches; long-handled tools; keep towels, mitts and wrappers 3 ft from flames; put cold coals in a lidded metal container.</li>
        <li>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline &amp; Timberline XL build-in instructions</A>: do not install on or near combustibles, and never in an enclosed space. Read Dec 14, 2026. Model-specific.</li>
        <li>USDA Food Safety and Inspection Service, <A href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/grilling-and-food-safety">Grilling and food safety</A>: keep cold food at 40 °F or below, separate platters and utensils for raw and cooked, the 2-hour and 1-hour rules.</li>
        <li>Napoleon, <A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Prestige Pro 665 built-in manual</A>, page 18: cabinet ventilation and propane tank storage. Model-specific.</li>
        <li>Blue Sky Outdoor Living, <A href="https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets">Specifications for outdoor kitchen cabinets</A>: 26 in cabinet depth used in the aisle arithmetic above.</li>
        <li>Danver, <A href="https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf">Product Specifications</A>: door bases, door-and-drawer bases, drawer bases, and rain gaskets. Checked Dec 29, 2026.</li>
        <li>NKBA, <A href="https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf">Kitchen Planning Guidelines checklist</A>: waste receptacles, including one near a sink.</li>
      </ol>
    </div>
  );
}
