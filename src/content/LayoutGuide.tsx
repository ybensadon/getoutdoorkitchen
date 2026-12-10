import { Icon } from "@/components/Icon";
import type { IconName } from "@/lib/icons";

export const LAYOUT_TOC = [
  { id: "a", label: "Start with how you cook" },
  { id: "b", label: "Think in four zones" },
  { id: "c", label: "Pick a layout" },
  { id: "d", label: "Landing space & clearances" },
  { id: "e", label: "Wind, smoke & sun" },
  { id: "f", label: "Plan the utilities" },
  { id: "g", label: "Checklist" },
];

const LAYOUTS: { name: string; path: React.ReactNode; best: string; watch: string }[] = [
  { name: "Straight", path: <path d="M12 18h56" />, best: "Small patios and tight budgets.", watch: "Prep and hot zones crowd each other." },
  { name: "L-shape", path: <path d="M14 14v28h50" />, best: "Corners; keeps zones apart naturally.", watch: "The inside corner is hard to reach." },
  { name: "U-shape", path: <path d="M14 12v30h52V12" />, best: "Serious cooks who want maximum counter.", watch: "Needs room, and the cook can feel boxed in." },
  { name: "Island", path: <rect x="18" y="20" width="44" height="16" rx="3" />, best: "Cooking face to face with guests.", watch: "Utilities must run under the patio to reach it." },
  { name: "Galley", path: <path d="M12 14h56M12 42h56" />, best: "Splitting hot and cold across a walkway.", watch: "Keep the aisle wide enough for two people." },
];

const RULES: { icon: IconName; title: string; body: string }[] = [
  { icon: "ruler", title: "Counter on both sides of the grill", body: "Many designers aim for at least 12 in on one side and more on the other." },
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

export function LayoutGuideBody() {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>Start with how you cook</h2>
      <p className="big">The best layout follows the cooking, not the catalog. Before you sketch anything, write down the three meals you&apos;ll make most.</p>
      <p>A family that grills burgers on weeknights needs a different kitchen from one that hosts a Saturday asado or fires up a pizza oven for twenty. Your main cooking method decides the anchor appliance. Everything else is arranged around it.</p>

      <h2 id="b"><span className="n">02</span>Think in four zones</h2>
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

      <h2 id="c"><span className="n">03</span>Pick a layout</h2>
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

      <h2 id="d"><span className="n">04</span>Landing space &amp; clearances</h2>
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

      <h2 id="e"><span className="n">05</span>Wind, smoke &amp; sun</h2>
      <p>Watch where the wind usually blows on summer evenings and put the hot zone downwind of seating, so smoke drifts away from guests and the house. Check where the sun sets: the cook shouldn&apos;t stare into it for an hour.</p>
      <div className="callout herb">
        <Icon name="leaf" />
        <span><b>Try this:</b> stand where the grill will go at dinner time for a few evenings. Note the breeze, the glare and the view.</span>
      </div>

      <h2 id="f"><span className="n">06</span>Plan the utilities</h2>
      <p>Gas, power and water are where budgets swell. The closer the kitchen sits to the house, the shorter and cheaper every run. Decide early whether you&apos;ll use natural gas or propane, how many outlets and lights you want, and whether a sink is worth a drain line.</p>
      <p>Utility work usually needs licensed trades and permits. Ask your builder who pulls them and who schedules the inspections.</p>

      <h2 id="g"><span className="n">07</span>Your layout checklist</h2>
      <ul className="check">
        {CHECKLIST.map(([t, ok]) => (
          <li key={t} className={ok ? "ok" : undefined}><i />{t}</li>
        ))}
      </ul>
    </div>
  );
}
