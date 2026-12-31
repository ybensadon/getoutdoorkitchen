/**
 * Guide body: Outdoor kitchen countertop materials, by climate.
 * Format: same three pieces the repo uses for the layout guide.
 *   1) GuideEntry   -> add to GUIDES in src/content/guides.ts (replaces the unpublished
 *                      "countertops-for-your-climate" placeholder; keep category "materials").
 *   2) GuideBody    -> add to GUIDE_BODIES in src/content/guideBodies.tsx (key = slug), with Body below.
 *   3) Body + TOC   -> this file, to live in src/content/ next to LayoutGuide.tsx.
 * Also add the slug to GUIDE_BODY_SLUGS in guides.ts, or the route will 404.
 * Needs two small CSS rules in src/app/guides/guide.css (the table; nothing else is new):
 *   .prose .cmp-wrap{overflow-x:auto;margin:20px 0;border:1px solid var(--line);border-radius:16px;background:var(--card)}
 *   .prose .cmp{width:100%;border-collapse:collapse;font-size:15px;line-height:1.5}
 *   .prose .cmp th{font:650 11px/1 var(--sans);letter-spacing:.1em;text-transform:uppercase;color:var(--mute);text-align:left;padding:14px 16px;border-bottom:1px solid var(--line)}
 *   .prose .cmp td{padding:14px 16px;border-bottom:1px dashed var(--line);vertical-align:top;color:var(--ink-2)}
 *   .prose .cmp td:first-child{font-weight:650;color:var(--ink);white-space:nowrap}
 *   .prose .cmp tr:last-child td{border-bottom:0}
 *   .prose .srcs{padding-left:20px;margin:0 0 16px}.prose .srcs li{font-size:15.5px;line-height:1.6;color:var(--ink-2);margin-bottom:8px}
 * Links: external sources use className="link" (same class the About page uses for in-text links).
 */
import type { ReactNode } from "react";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { FindBuilder, GuideLink, MaybeCalc } from "@/components/FindBuilder";
import type { GuideBodyProps } from "./guide-links";

export const COUNTERTOP_TOC = [
  { id: "a", label: "The short answer, by climate" },
  { id: "b", label: "Materials compared" },
  { id: "c", label: "Cold climates and freeze-thaw" },
  { id: "d", label: "Hot, sunny climates" },
  { id: "e", label: "Salt air and the coast" },
  { id: "f", label: "Can you use quartz outside?" },
  { id: "g", label: "Porcelain vs granite" },
  { id: "h", label: "Concrete outdoors" },
  { id: "i", label: "Tile countertops" },
  { id: "j", label: "Does it need sealing?" },
  { id: "k", label: "Thickness, edges and overhang" },
  { id: "faq", label: "Questions" },
  { id: "l", label: "Checklist" },
  { id: "builders", label: "Find a builder" },
  { id: "m", label: "Sources" },
];



function A({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="link" href={href} rel="noopener noreferrer">
      {children}
    </a>
  );
}

export function CountertopGuideBody({ cities, showCalculator }: GuideBodyProps) {
  return (
    <div className="prose">
      <h2 id="a"><span className="n">01</span>What is the best material for outdoor kitchen countertops?</h2>
      <p className="big">There is no single winner. The best outdoor kitchen countertop is the one built and rated for your climate&apos;s hardest season. In freezing climates, pick a surface with low water absorption and freeze-thaw test data, such as porcelain. In hot, sunny places, pick one whose maker states it is UV-stable outdoors. Near salt water, check the grade of any stainless steel. Skip indoor quartz: Cambria&apos;s warranty, for one, excludes outdoor installs.</p>
      <div className="rules">
        <div>
          <Icon name="sun" />
          <b>Hot and sunny</b>
          <span>Look for a written UV statement from the maker. Neolith says its sintered stone keeps its color and finish in prolonged sun. Also check any warranty&apos;s temperature range: Caesarstone&apos;s outdoor warranty covers −13 to 122 °F.</span>
        </div>
        <div>
          <Icon name="thermo" />
          <b>Freezing winters</b>
          <span>Look for water-absorption and freeze-thaw data. Porcelain tile that meets ANSI A137.1 absorbs 0.50% of its weight in water or less. Dekton&apos;s data sheet reports no effect in freeze-thaw cycling.</span>
        </div>
        <div>
          <Icon name="drop" />
          <b>Salt air</b>
          <span>Australia&apos;s stainless steel association says to use grade 316 or better within about 5 km (3 miles) of surf. Cambria&apos;s warranty also excludes saltwater exposure.</span>
        </div>
      </div>

      <h2 id="b"><span className="n">02</span>Outdoor kitchen countertop materials compared</h2>
      <p>Each row below uses only what a manufacturer, standards body or trade group has published. Manufacturer test data comes from the makers themselves, so treat it as a starting point and ask for the data sheet for your exact color and thickness.</p>
      <div className="cmp-wrap">
        <table className="cmp">
          <thead>
            <tr><th>Material</th><th>What the sources say</th><th>Watch for</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Porcelain and sintered stone</td>
              <td>Neolith <A href="https://www.neolith.com/neolith-blog/weather-resistant-outdoor-kitchen-materials-for-spaces-that-last">lists UV resistance</A> among its outdoor benefits. Dekton&apos;s <A href="https://assetstools.cosentino.com/api/v1/bynder/doc/221CDFBE-BDF0-4AD3-97C0F4C88210F87D/dekton-technical-datasheet-en.pdf">data sheet</A> reports 0.0% water absorption (ASTM C373) and no effect from freeze-thaw cycling (ASTM C1026).</td>
              <td>Values are published per color family, and thicker slabs weigh more: that sheet lists 10.3 lb/ft² at 20 mm and 15.8 lb/ft² at 30 mm for its Family I.</td>
            </tr>
            <tr>
              <td>Porcelain tile</td>
              <td>Under ANSI A137.1, porcelain tile must absorb 0.50% of its weight in water or less (ASTM C373), and <A href="https://www.tileletter.com/standards-and-methods-ensure-success-for-exterior-tile-installations/">TileLetter</A> calls it safe for exterior freeze-thaw locations.</td>
              <td>Installation matters as much as the tile. For exterior floors, the TCNA Handbook warns that where freeze-thaw cycles, snow and ice or snow-melting chemicals occur, degradation can occur over time.</td>
            </tr>
            <tr>
              <td>Granite</td>
              <td>The <A href="https://www.naturalstoneinstitute.org/consumers/sealing-stone/">Natural Stone Institute</A> says most granite countertops do not need sealing, though sealing can further reduce moisture migration into an already moisture-resistant surface.</td>
              <td>Many granites get a factory resin treatment. Ask your fabricator whether yours has one and whether the supplier rates the slab for exterior use.</td>
            </tr>
            <tr>
              <td>Concrete</td>
              <td>Much of its outdoor performance comes from the sealer. The <A href="https://concretecountertopinstitute.com/free-training/what-is-best-sealer-for-concrete-countertops/">Concrete Countertop Institute</A> says many sealers yellow or degrade in sunlight within months and standard interior sealers fail outdoors quickly.</td>
              <td>Confirm the sealer has a UV-specific, outdoor formulation. The Institute also sells a sealer, so read its product claims with that in mind.</td>
            </tr>
            <tr>
              <td>Stainless steel</td>
              <td>Danver&apos;s <A href="https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf">outdoor cabinets</A> are standard 304 stainless, with 316 marine grade as an upgrade. ASSDA says to use 316 or better within about 5 km of surf.</td>
              <td>Grade 304 &quot;will probably become tea stained&quot; in marine environments, ASSDA says. Tea staining is cosmetic and does not affect the metal&apos;s structure or lifetime.</td>
            </tr>
            <tr>
              <td>Engineered quartz (indoor lines)</td>
              <td>Cambria&apos;s <A href="https://www.cambriausa.com/warranty/">Full Lifetime Warranty</A> is for interior use and excludes product installed outdoors, partly covered or not, and in areas exposed to saltwater.</td>
              <td>Caesarstone sells a separate Outdoor line with its own 10-year residential warranty, which applies only to that line. See the quartz section below.</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="c"><span className="n">03</span>Best outdoor kitchen countertops for cold climates</h2>
      <p>Freezing is a water problem. TileLetter puts it plainly: water left on an exterior tile surface in a cold climate will freeze, expand and eventually cause the system to fail. So in a cold climate, choose by how little water the material takes in, and ask for the test results.</p>
      <p>Two numbers are worth asking for. ASTM C373 measures water absorption. ASTM C1026 measures resistance to freeze-thaw cycling. Dekton&apos;s data sheet reports both for its four color families, and the porcelain tile standard (ANSI A137.1) sets the 0.50% absorption limit for porcelain. Whatever you choose, the maker should be able to give you the equivalent data in writing.</p>
      <p>Check the other end of the range too. Caesarstone&apos;s outdoor warranty covers installations where the outside temperature stays between −13 and 122 °F, so a maker&apos;s stated range is worth comparing with your local winters and summers.</p>

      <h2 id="d"><span className="n">04</span>Best countertop for a hot, sunny climate</h2>
      <p>Sun is mostly a UV and finish question. The cleanest evidence is a maker&apos;s own written statement for outdoor use, such as <A href="https://www.neolith.com/us/exterior/outdoor-kitchen">Neolith&apos;s outdoor kitchen page</A>, which says its sintered stone will not be damaged by UV rays, rain or extreme weather. That is a manufacturer claim, so ask for the data sheet that backs it.</p>
      <p>Sealers can be the weak link. For concrete, the Concrete Countertop Institute warns that many sealers yellow or degrade in sunlight within months.</p>
      <p>Compare it with <Link className="link" href="/designs/mediterranean-outdoor-kitchen">Amalfi Courtyard Supper Kitchen</Link>, which uses a tile counter under a pergola.</p>
      <div className="callout">
        <Icon name="flame" />
        <span><b>Next to the grill:</b> the countertop must also be noncombustible. Weber&apos;s <A href="https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3">built-in grill manual</A> says all countertop finished surfaces must be a noncombustible material, and Napoleon&apos;s <A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Prestige Pro 665 manual</A> says the cabinet frame, cabinet and countertop must be noncombustible. Check your own appliance manual. A wood-burning oven also needs a smooth, cleanable, noncombustible face around its mouth; see <GuideLink slug="wood-fired-outdoor-kitchen">building around a wood-fired oven</GuideLink>.</span>
      </div>

      <h2 id="e"><span className="n">05</span>Salt air and the coast</h2>
      <p>Near the sea, stainless steel is the material to watch. The Australian Stainless Steel Development Association (ASSDA) says tea staining occurs most commonly within about five kilometres of the surf and gets worse closer to it, and that grade 316, or equivalent, should be the minimum within that distance. Wind exposure, pollution and heat can extend the affected range.</p>
      <p>Warranties matter here as well. Cambria&apos;s lifetime warranty lists product installed in areas exposed to saltwater as an unintended use that it does not cover. If you are on the coast, ask every maker in writing how its warranty treats salt exposure.</p>
      <p>For a complete beach-house layout, see <Link className="link" href="/designs/coastal-outdoor-kitchen">a coastal outdoor kitchen under a solid roof</Link>.</p>

      <h2 id="f"><span className="n">06</span>Can you use quartz countertops outside?</h2>
      <p>Only if the maker sells and warrants that product for outdoor use. Cambria&apos;s Full Lifetime Warranty applies to interior use and lists outdoor installation, whether partly covered or otherwise sheltered or not, as not covered. Caesarstone takes a different route: it sells a dedicated Outdoor line with a <A href="https://www.caesarstoneus.com/wp-content/uploads/2021/07/US-Outdoor-Residential-Warranty.pdf">10-year limited residential warranty</A> that applies only to that line, in a single-family home, where outside temperatures stay between −13 and 122 °F.</p>
      <p>So the honest answer is to ask which product, and read the written terms for outdoor use. If a quartz look matters, compare a maker&apos;s outdoor-rated line with porcelain or sintered stone, which are sold with published outdoor data.</p>

      <h2 id="g"><span className="n">07</span>Porcelain vs granite for an outdoor kitchen</h2>
      <p>The difference is mostly in the paperwork. Porcelain and sintered stone come with manufacturer test data you can read: Dekton&apos;s sheet lists absorption, freeze-thaw, thermal shock and staining results by color family. Granite is a natural stone, so the useful questions go to the supplier and fabricator. To see granite on a brick base, open <Link className="link" href="/designs/brick-outdoor-kitchen">a brick outdoor kitchen design with a granite top</Link>.</p>
      <p>The Natural Stone Institute says many granites receive a factory resin treatment to fill micro-fissures, so ask whether your slab has one and whether the supplier rates that slab for exterior use. ASTM C615, the standard specification for granite dimension stone, covers absorption by weight, density, compressive strength, modulus of rupture, abrasion resistance and flexural strength, so ask for test results on those properties for the stone you are buying.</p>
      <p>For granite on a stucco base, look at <Link className="link" href="/designs/modern-farmhouse-outdoor-kitchen">a modern farmhouse kitchen with granite counters</Link>.</p>

      <h2 id="h"><span className="n">08</span>Concrete countertops outdoors</h2>
      <p>Much of a concrete counter&apos;s outdoor performance rides on its sealer. The Concrete Countertop Institute says many sealers yellow or degrade in sunlight within months, that standard interior sealers fail outdoors quickly, and that anyone building outdoors should confirm a UV-specific formulation. The Institute sells its own sealers, so read its product claims as a vendor&apos;s. The principle holds for any maker, though: check the sealer&apos;s own data sheet for outdoor use before it goes on.</p>
      <p>Match the top to the base by comparing <GuideLink slug="outdoor-kitchen-stucco-vs-stone-veneer">stucco and stone veneer finishes</GuideLink>.</p>

      <h2 id="i"><span className="n">09</span>Tile for an outdoor kitchen countertop</h2>
      <p>Tile can work if both the tile and the setting are right. TileLetter says porcelain that meets ANSI A137.1 (0.50% absorption or less by ASTM C373) is safe in exterior freeze-thaw locations. A tile that does not meet that number may still suit an exterior job, but only if the maker&apos;s technical data sheet recommends it for freezing conditions; if the sheet does not say so, TileLetter says, the tile can&apos;t be used there.</p>
      <p>The setting matters just as much. ANSI A108.5 calls for at least 95% mortar contact on the back of tile in all exterior installations, the TCNA Handbook calls movement joints essential, and most dry-set mortar makers require a working temperature of at least 40 °F (4 °C), held for 72 hours after installation. Choose an installer who works to those standards.</p>
      <p>To see a colorful tiled top in a complete layout, open <Link className="link" href="/designs/southwestern-outdoor-kitchen">a southwestern outdoor kitchen with a tile counter</Link>.</p>

      <h2 id="j"><span className="n">10</span>Does an outdoor countertop need sealing?</h2>
      <p>It depends on the material. For granite, the Natural Stone Institute says most countertops do not need sealing, though many benefit from it, and it advises using a quality sealer where you do seal. For concrete, the sealer is the finish, so it has to be rated for sun. Dekton&apos;s data sheet reports 0.0% water absorption and stain-test results of &quot;not affected&quot; (ASTM C1378) and class 5 (EN ISO 10545-14).</p>
      <p>Whatever you pick, follow the maker&apos;s written care instructions, and keep them with your paperwork for warranty claims.</p>

      <h2 id="k"><span className="n">11</span>Thickness, edges and overhang</h2>
      <p>Slab thickness changes weight and cost of support. Dekton&apos;s data sheet covers 8, 12, 20 and 30 mm slabs, weighing about 4.1, 6.2, 10.3 and 15.8 lb/ft² for Family I. That matters if your island sits on a raised structure; see our guide to <GuideLink slug="outdoor-kitchen-on-a-deck">building an outdoor kitchen on a deck</GuideLink>.</p>
      <p>The appliance sets the edge details. Weber recommends a 3/4 in countertop overhang and a notched front edge so its grill frame can slide in, and Napoleon says that if a countertop overhangs the enclosure, its corners must be notched at least 1 3/16 in for the control-panel end caps. Seating overhang is a separate question, covered in <GuideLink slug="outdoor-kitchen-counter-height-and-depth">counter height, depth and dimensions</GuideLink>. To place landing counter beside each hot appliance, start with the <GuideLink slug="planning-your-outdoor-kitchen-layout">layout guide</GuideLink>.</p>
      <p>The <MaybeCalc show={showCalculator}>cost calculator</MaybeCalc> shows a sourced price only for butcher block. Slab fabrication and countertop install show &quot;Get a quote&quot;, because we found no public source for those prices or hours. These are planning ranges, not quotes.</p>
      <p>For freeze-thaw shutdown of the sink and ice maker, see <GuideLink slug="winterizing-an-outdoor-kitchen-for-cold-climates">winterizing an outdoor kitchen</GuideLink>. For the frame under the top, see <GuideLink slug="cinder-block-and-cement-board-outdoor-kitchen-framing">cinder block and cement board framing</GuideLink>.</p>

      <h2 id="faq"><span className="n">12</span>Countertop questions</h2>
      <h3>What is the best material for outdoor kitchen countertops?</h3>
      <p>It depends on your climate. In a cold climate, choose by how little water the material takes in and ask for the ASTM C373 absorption and C1026 freeze-thaw results. In a hot, sunny one, ask for the maker&apos;s written statement for outdoor use and a sealer that will not yellow in sunlight. Near the sea, watch stainless steel and each maker&apos;s warranty terms for salt exposure.</p>
      <h3>Can you use quartz countertops outside?</h3>
      <p>Only if the maker sells and warrants that product for outdoor use. Cambria&apos;s Full Lifetime Warranty applies to interior use and lists outdoor installation as not covered. Caesarstone sells a dedicated Outdoor line with a 10-year limited residential warranty that applies only to that line.</p>
      <h3>What is the best countertop for a cold climate?</h3>
      <p>One that absorbs very little water. Water left on an exterior tile surface in a cold climate will freeze, expand and eventually cause the system to fail (TileLetter), so ask for the test results in writing.</p>
      <h3>What countertop is best near the coast?</h3>
      <p>Stainless steel needs care near salt air. ASSDA says tea staining is most common within about five kilometres of the surf and that grade 316, or equivalent, should be the minimum within that distance. Cabinet doors and drawers in the same metals are compared in <GuideLink slug="outdoor-kitchen-cabinet-materials">outdoor kitchen cabinet materials</GuideLink>. For a clean-line island with porcelain counters, see <Link className="link" href="/designs/modern-outdoor-kitchen">a modern outdoor kitchen</Link>. Backsplash tile and stone are covered in <GuideLink slug="outdoor-kitchen-backsplash-height-and-materials">outdoor kitchen backsplash height and materials</GuideLink>.</p>
      <h3>Does an outdoor countertop need sealing?</h3>
      <p>See the sealing section above. Some sealers yellow or degrade in sunlight within months, per the Concrete Countertop Institute. Seasonal top care is also on the <GuideLink slug="outdoor-kitchen-maintenance-and-cleaning">maintenance and cleaning</GuideLink> checklist.</p>

      <h2 id="l"><span className="n">13</span>Countertop checklist</h2>
      <ul className="check">
        <li className="ok"><i />Maker states the product is rated for outdoor use, in writing</li>
        <li className="ok"><i />Warranty temperature range covers your local winters and summers</li>
        <li><i />Water absorption and freeze-thaw data in hand if your winters freeze</li>
        <li><i />Stainless is grade 316 if you are near salt water</li>
        <li><i />Concrete sealer is rated for UV and outdoor use</li>
        <li><i />Countertop is noncombustible, per your grill&apos;s manual</li>
        <li><i />Slab thickness and weight confirmed with whoever supports the island</li>
        <li><i />Fabricator has told you whether a granite slab is resin-treated</li>
      </ul>
      <p>To weigh the whole project before picking finishes, see <GuideLink slug="is-an-outdoor-kitchen-worth-it">how often you would use and pay for an outdoor kitchen</GuideLink>.</p>

      <FindBuilder slug="outdoor-kitchen-countertop-materials" cities={cities} number="14" />

      <h2 id="m"><span className="n">15</span>Sources</h2>
      <p>Checked Dec 10, 2026. Manufacturer pages and warranties change, so confirm current terms before you buy.</p>
      <ol className="srcs">
        <li>Cosentino, <A href="https://assetstools.cosentino.com/api/v1/bynder/doc/221CDFBE-BDF0-4AD3-97C0F4C88210F87D/dekton-technical-datasheet-en.pdf">Dekton Technical Data Sheet</A> (rev. 26, Nov 2023): absorption, freeze-thaw, thermal shock, staining, weights and thicknesses.</li>
        <li>Neolith, <A href="https://www.neolith.com/neolith-blog/weather-resistant-outdoor-kitchen-materials-for-spaces-that-last">Weather-resistant outdoor kitchen materials</A> and <A href="https://www.neolith.com/us/exterior/outdoor-kitchen">Outdoor kitchens</A>: manufacturer UV and weather statements.</li>
        <li>TileLetter, <A href="https://www.tileletter.com/standards-and-methods-ensure-success-for-exterior-tile-installations/">Standards and methods ensure success for exterior tile installations</A>: ANSI A137.1 porcelain absorption, freeze-thaw, TCNA Handbook cautions, mortar contact, movement joints and setting temperatures.</li>
        <li>Natural Stone Institute, <A href="https://www.naturalstoneinstitute.org/consumers/sealing-stone/">Statement of position on sealing natural stone countertops</A>.</li>
        <li>Concrete Countertop Institute, <A href="https://concretecountertopinstitute.com/free-training/what-is-best-sealer-for-concrete-countertops/">Best sealer for concrete countertops</A> (the Institute sells a sealer).</li>
        <li>ASSDA (Australian Stainless Steel Development Association), <A href="https://www.assda.asn.au/images/Resources/FAQs/Technical%20FAQ%206%20-%20Preventing%20Coastal%20Corrosion.pdf">Technical FAQ 6: Preventing coastal corrosion</A> (tea staining).</li>
        <li>Danver, <A href="https://danver.com/wp-content/uploads/2020/05/02_2020_Product_Specifications.pdf">Product Specifications</A> (Feb 2020): 304 standard and 316 marine-grade stainless.</li>
        <li>Cambria, <A href="https://www.cambriausa.com/warranty/">Full Lifetime Warranty</A>. Text reviewed in a <A href="https://cdn.shopify.com/s/files/1/0060/1590/9976/files/Cambria_Full_Lifetime_Warranty.pdf?v=1595341412">dealer-hosted copy of the PDF</A>; the current official PDF may differ.</li>
        <li>Caesarstone US, <A href="https://www.caesarstoneus.com/wp-content/uploads/2021/07/US-Outdoor-Residential-Warranty.pdf">Outdoor Surfaces Residential 10 Year Limited Warranty</A> and <A href="https://www.caesarstoneus.com/warranty/">warranty overview</A>.</li>
        <li>Weber, <A href="https://www.manualslib.com/manual/188904/Weber-S-460tm.html?page=3">Summit S-460/S-660 built-in installation manual</A>, page 3: noncombustible countertop, recommended overhang.</li>
        <li>Napoleon, <A href="https://www.manualshelf.com/manual/napoleon/bipro665rbnss3/2-1-manual-english-french/page-18.html">Prestige Pro 665 built-in manual</A>, page 18: noncombustible enclosure and countertop, notch size.</li>
        <li>ASTM International, <A href="https://www.astm.org/c0615_c0615m-23.html">C615/C615M Standard Specification for Granite Dimension Stone</A>: the properties a granite spec covers, including absorption.</li>
      </ol>
    </div>
  );
}
