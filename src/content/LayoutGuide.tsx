import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import type { IconName } from "@/lib/icons";
import { FindBuilder, GuideLink, MaybeCalc } from "@/components/FindBuilder";
import { TRAEGER_BUILD_IN, type GuideBodyProps } from "./guide-links";

export const LAYOUT_TOC = [
  { id: "a", label: "Start with how you cook" },
  { id: "plan", label: "How to plan, step by step" },
  { id: "b", label: "Think in four zones" },
  { id: "triangle", label: "Work triangle" },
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
      <p>A family that grills burgers on weeknights needs a different kitchen from one that hosts a Saturday asado or fires up a pizza oven for twenty. Your main cooking method decides the anchor appliance. Everything else is arranged around it.</p>

      <h2 id="plan"><span className="n">02</span>How to plan an outdoor kitchen, step by step</h2>
      <ol className="steps">
        <li><b>Write down the three meals you cook most.</b> They decide the anchor appliance.</li>
        <li><b>Walk the site at dinner time.</b> Note the wind, the glare, the view, and which doors and windows the smoke would drift toward.</li>
        <li><b>Pick a layout</b> from the five shapes below.</li>
        <li><b>Size the run.</b> Take each appliance&apos;s opening from its manual and add the cabinet widths. The <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions guide</GuideLink> has the published numbers.</li>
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

      <h2 id="c"><span className="n">04</span>Pick a layout</h2>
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

      <h2 id="plans"><span className="n">05</span>Outdoor kitchen layout plans with measurements</h2>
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

      <h2 id="d"><span className="n">06</span>Landing space &amp; clearances</h2>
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

      <h2 id="e"><span className="n">07</span>Wind, smoke &amp; sun</h2>
      <p>Watch where the wind usually blows on summer evenings and put the hot zone downwind of seating, so smoke drifts away from guests and the house. Check where the sun sets: the cook shouldn&apos;t stare into it for an hour.</p>
      <div className="callout herb">
        <Icon name="leaf" />
        <span><b>Try this:</b> stand where the grill will go at dinner time for a few evenings. Note the breeze, the glare and the view.</span>
      </div>

      <h2 id="distance"><span className="n">08</span>How far should an outdoor kitchen be from the house?</h2>
      <p>There is no single distance. NFPA says to place a grill well away from the home and deck railings, and out from under eaves and overhanging branches. Built-in grill makers add their own clearances to anything that can burn. Traeger&apos;s build-in instructions, for example, say not to install a grill on or near combustibles, including combustible floors, countertops, cabinets, railings, home siding, window frames, furniture and trees, and never in a garage, breezeway, shed or other enclosed space. Local fire code can add more. Read your grill&apos;s manual, then ask your building department.</p>

      <h2 id="f"><span className="n">09</span>Plan the utilities</h2>
      <p>Gas, power and water are where budgets swell. The closer the kitchen sits to the house, the shorter and cheaper every run. Decide early whether you&apos;ll use natural gas or propane, how many outlets and lights you want, and whether a sink is worth a drain line.</p>
      <p>Utility work usually needs licensed trades and permits. Ask your builder who pulls them and who schedules the inspections.</p>

      <h2 id="planner"><span className="n">10</span>Try your layout in the calculator</h2>
      <p>The <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> lets you pick one of the same five layouts, set the run length in feet, and add appliances and extras. Each price shows its source and the date it was checked. These are planning ranges, not quotes. Pick your metro for local labor wages (BLS), and anything we couldn&apos;t source shows &quot;Get a quote&quot;.</p>

      <h2 id="faq"><span className="n">11</span>Layout questions</h2>
      <h3>How do I plan an outdoor kitchen?</h3>
      <p>Start with what you cook, walk the site at dinner time, choose one of the five layouts, size the run from your appliance manuals, add aisles, and check clearances and permits. The step-by-step list above walks through each.</p>
      <h3>What is the best layout for a small outdoor kitchen?</h3>
      <p>A straight run suits small patios and tight budgets, and a galley splits hot and cold across a walkway if you can give it enough aisle (about 94 in with 26 in cabinets, our arithmetic from published figures).</p>
      <h3>How wide should the aisle be?</h3>
      <p>NKBA&apos;s checklist asks for 42 in for one cook, 48 in for two, and at least 36 in for a walkway.</p>
      <h3>Where should the grill go relative to seating?</h3>
      <p>Downwind of seating, so smoke drifts away from guests and the house.</p>
      <h3>Do I need a permit for an outdoor kitchen?</h3>
      <p>Possibly. The cabinets are the least likely trigger. Gas, electrical and plumbing work and any structure usually are. Your building department decides, and the <GuideLink slug="outdoor-kitchen-on-a-deck">deck guide</GuideLink> explains the model-code basis.</p>

      <h2 id="g"><span className="n">12</span>Your layout checklist</h2>
      <ul className="check">
        {CHECKLIST.map(([t, ok]) => (
          <li key={t} className={ok ? "ok" : undefined}><i />{t}</li>
        ))}
      </ul>

      <FindBuilder slug="planning-your-outdoor-kitchen-layout" cities={cities} number="13" />

      <h2 id="sources"><span className="n">14</span>Sources</h2>
      <p>Checked Dec 14, 2026. The indoor NKBA figures are a planning checklist, not a building code. Confirm clearances with your grill&apos;s manual and your building department.</p>
      <ol className="srcs">
        <li>NKBA, <A href="https://d1nt1hxve4jn1b.cloudfront.net/clients/nkba-cal-cap/contests/design-competition-2024/downloadable/KITCHEN-PLANNINGGUIDELINESWACCESSSTANDARDS.pdf">Kitchen Planning Guidelines checklist</A> (a summary of the indoor guidelines): work triangle, aisles, walkway and landing counter.</li>
        <li>NFPA, <A href="https://www.nfpa.org/education-and-research/home-fire-safety/grilling">Grilling safety</A>: place a grill well away from the home, deck railings, eaves and overhanging branches.</li>
        <li>Traeger, <A href={TRAEGER_BUILD_IN}>Timberline &amp; Timberline XL build-in instructions</A>: do not install on or near combustibles, and never in an enclosed space. Read Dec 14, 2026. Model-specific.</li>
        <li>Blue Sky Outdoor Living, <A href="https://www.blueskyoutdoorliving.com/pages/specifications-outdoorkitchen-cabinets">Specifications for outdoor kitchen cabinets</A>: 26 in cabinet depth used in the aisle arithmetic above.</li>
      </ol>
    </div>
  );
}
