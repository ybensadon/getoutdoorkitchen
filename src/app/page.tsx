import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Icon, Arrow } from "@/components/Icon";
import { Embers } from "@/components/Embers";
import { MAP_PLACEHOLDER_CITIES, RECIPE_METHODS } from "@/lib/site";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";
import type { IconName } from "@/lib/icons";
import type { PhotoKey } from "@/lib/photos";
import "./home.css";
import { jsonLdScript, pageMetadata } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "GetOutdoorKitchen: build an outdoor kitchen, price it, cook outside",
  description:
    "Design an outdoor kitchen, see what it could cost, find builders near you, then cook under the open sky with recipes for every kind of fire.",
  absoluteTitle: true,
});

const PILLAR_CARDS: { href: string; k: PhotoKey; alt: string; icon: IconName; num: string; title: string; body: string; cta: string }[] = [
  { href: "/ideas", k: "ok_pool", alt: "Modern outdoor kitchen beside a pool", icon: "idea", num: "01", title: "Design ideas", body: "Real kitchens by style, budget, size and climate.", cta: "Get inspired" },
  { href: "/cost-calculator", k: "ok_island", alt: "Outdoor kitchen island with bar stools", icon: "calc", num: "02", title: "Cost calculator", body: "Layout, materials and appliances to a low–high range.", cta: "Estimate" },
  { href: "/guides", k: "ok_pergola", alt: "Outdoor grill counter under a wooden pergola", icon: "book", num: "03", title: "How-to guides", body: "Layout, utilities, materials and permits, plainly explained.", cta: "Learn" },
  { href: "/contractors", k: "ok_steel", alt: "Stainless outdoor grill with built-in cabinets", icon: "pin", num: "04", title: "Local builders", body: "Recommended outdoor kitchen pros, city by city.", cta: "Find builders" },
  { href: "/recipes", k: "pizza_oven", alt: "Pizza baking in a wood-fired oven", icon: "recipe", num: "05", title: "Fire recipes", body: "Wood oven, smoker, asado, shawarma and more.", cta: "Start cooking" },
];

const RECIPE_CARDS: { method: string; k: PhotoKey; alt: string; icon: IconName; tag: string; title: string; meta: [IconName, string][] }[] = [
  { method: "wood-fire-oven", k: "pizza_paddle", alt: "Margherita pizza on a wooden peel", icon: "oven", tag: "Wood-fire oven", title: "Wood-fired Margherita", meta: [["thermo", "850°F"], ["clock", "90 sec bake"]] },
  { method: "smoker", k: "brisket", alt: "Sliced smoked brisket on butcher paper", icon: "smoker", tag: "Smoker", title: "Salt-and-pepper brisket", meta: [["thermo", "250°F"], ["clock", "10–14 hr"]] },
  { method: "asado-parrilla", k: "asado_fire", alt: "An open wood fire burning down to embers", icon: "asado", tag: "Asado", title: "Asado al asador", meta: [["wood", "Hardwood fire"], ["clock", "3–4 hr"]] },
  { method: "shawarma-spit", k: "shawarma_wrap", alt: "Shawarma wrap cut in half on a board", icon: "shawarma", tag: "Shawarma", title: "Chicken shawarma, spit-roasted", meta: [["thermo", "Med-high"], ["clock", "1.5–2 hr"]] },
];

const IDEA_CARDS: { k: PhotoKey; alt: string; title: string; tags: string[] }[] = [
  { k: "ok_bar", alt: "White outdoor kitchen with a bar under a slatted roof", title: "Whitewashed bar under slats", tags: ["Modern", "Hot & dry"] },
  { k: "ok_dining", alt: "Outdoor dining tables under a vine-covered pergola", title: "Dining under the vines", tags: ["Mediterranean", "Large"] },
  { k: "ok_fireplace", alt: "Stone outdoor fireplace with a tiled roof", title: "Stone hearth, tiled roof", tags: ["Rustic", "Four-season"] },
  { k: "ok_plants", alt: "Grill station surrounded by plants", title: "Compact grill garden", tags: ["Small space", "$"] },
];

const MINI_APPS: [IconName, string, boolean][] = [
  ["grill", "Built-in grill", true], ["oven", "Wood-fire oven", true], ["smoker", "Smoker", false], ["fridge", "Fridge", true], ["sink", "Sink", true],
  ["kamado", "Kamado", false], ["asado", "Asado grill", false], ["shawarma", "Shawarma spit", false], ["burner", "Side burner", false], ["hood", "Vent hood", false],
];

const CITY_PINS = [
  { left: "30%", top: "28%" },
  { left: "68%", top: "40%" },
  { left: "40%", top: "64%" },
  { left: "74%", top: "78%" },
];

export default async function Home() {
  const liveCities = await indexableCityStatuses();
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}/icon.svg`,
  };
  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
  };

  return (
    <div className="pg-home">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(orgLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(siteLd)} />
      <section className="hero">
        <Photo k="hero" alt="Outdoor kitchen bar and stools beneath old trees" pos="50% 55%" priority sizes="100vw" />
        <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
          <Embers n={16} />
        </div>
        <div className="wrap">
          <div className="copy">
            <p className="eyebrow light">Outdoor kitchens · ideas · costs · builders · recipes</p>
            <h1 className="display" style={{ marginTop: 20 }}>
              Build an <i>outdoor kitchen</i>
            </h1>
            <p className="lede">
              Design it, see what it could cost, find builders near you, then cook under the open sky with recipes for every kind of fire.
            </p>
            <form className="search hero-search" action="/contractors" method="get" role="search">
              <label className="input">
                <Icon name="pin" />
                <span className="sr-only">Your city</span>
                <input name="city" type="text" placeholder="Your city, e.g. Austin, TX" autoComplete="address-level2" />
                <button className="btn btn-clay" type="submit">Find builders</button>
              </label>
            </form>
            <div className="row">
              <span>or</span>
              <Link className="c" href="/cost-calculator">Price my kitchen →</Link>
              <Link className="c" href="/ideas">Browse ideas</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Everything in one place</p>
              <h2 className="h2">From first sketch to first fire.</h2>
            </div>
            <div className="r">
              <p className="muted small" style={{ maxWidth: 300 }}>Five ways in. Start wherever you are.</p>
            </div>
          </div>
          <div className="g g5">
            {PILLAR_CARDS.map((c) => (
              <Link key={c.href} className="pillar zoom" href={c.href}>
                <Photo k={c.k} alt={c.alt} sizes="(max-width: 760px) 118px, 20vw" />
                <div className="b">
                  <div className="n">
                    <Icon name={c.icon} />
                    <span className="num">{c.num}</span>
                  </div>
                  <h3>{c.title}</h3>
                  <p>{c.body}</p>
                  <span className="link">{c.cta} <Arrow /></span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Cook by fire</p>
              <h2 className="h2">
                Pick your flame. <span className="it" style={{ color: "var(--clay)" }}>We&apos;ll bring the recipe.</span>
              </h2>
            </div>
            <div className="r">
              <Link className="link" href="/recipes">All recipes <Arrow /></Link>
            </div>
          </div>
          <div className="methods" style={{ marginBottom: 36 }}>
            {RECIPE_METHODS.map((m, i) => (
              <Link key={m.slug} className={`method${i === 0 ? " on" : ""}`} href={`/recipes/method/${m.slug}`}>
                <Icon name={m.icon} />
                <b>{m.name}</b>
                <small>{m.note}</small>
              </Link>
            ))}
          </div>
          <div className="g g4 rec4">
            {RECIPE_CARDS.map((r) => (
              <Link key={r.title} className="rcard zoom" href={`/recipes/method/${r.method}`}>
                <Photo k={r.k} alt={r.alt} sizes="(max-width: 760px) 50vw, 25vw">
                  <span className="mtag"><Icon name={r.icon} />{r.tag}</span>
                </Photo>
                <h3>{r.title}</h3>
                <div className="meta">
                  {r.meta.map(([ic, t]) => (
                    <span key={t}><Icon name={ic} />{t}</span>
                  ))}
                </div>
                <div style={{ marginTop: 12 }}><span className="tag ex">Recipe coming soon</span></div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="teaser sec">
        <div className="wrap g g12">
          <div className="l">
            <p className="eyebrow light">Cost calculator</p>
            <h2 className="h2" style={{ marginTop: 14 }}>What would <i>yours</i> cost?</h2>
            <p className="lede" style={{ color: "#CFC6B8", marginTop: 16 }}>
              Pick a layout, size, countertop and the appliances you dream about, from pizza ovens to tandoors. Get a low, likely and high range, split into structure, counters, appliances, utilities, labor and permits.
            </p>
            <ul>
              <li><Icon name="check" />Planned: appliance choices in nine rows, from wood ovens and tandoors to kegerators</li>
              <li><Icon name="check" />Planned: gas, electric and plumbing priced separately</li>
              <li><Icon name="check" />Each range will show where its numbers come from</li>
            </ul>
            <Link className="btn btn-light" href="/cost-calculator">See the calculator plan <Arrow /></Link>
          </div>
          <div className="r">
            <div className="mini">
              <div className="top">
                <b style={{ font: "650 15px/1 var(--sans)" }}>L-shape · 14 ft · porcelain</b>
                <span className="tag ex">Placeholder</span>
              </div>
              <div className="apps">
                {MINI_APPS.map(([ic, label, on]) => (
                  <div key={label} className={`app${on ? " on" : ""}`}>
                    <Icon name={ic} />
                    {label}
                  </div>
                ))}
              </div>
              <div className="range">
                <div><small>Low</small><b>$ —</b></div>
                <div className="mid"><small>Likely</small><b>$ —</b></div>
                <div><small>High</small><b>$ —</b></div>
              </div>
              <div className="bar"><i /></div>
              <p className="small muted" style={{ marginTop: 10 }}>
                Placeholder. Dollar ranges will appear here only once each line has a dated, cited source.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Design ideas</p>
              <h2 className="h2">Kitchens worth stealing from.</h2>
            </div>
            <div className="r">
              <Link className="link" href="/ideas">Open the gallery <Arrow /></Link>
            </div>
          </div>
          <div className="g g4 ideas4">
            {IDEA_CARDS.map((c) => (
              <Link key={c.title} className="idea zoom" href="/ideas" style={{ textDecoration: "none" }}>
                <Photo k={c.k} alt={c.alt} sizes="(max-width: 760px) 50vw, 25vw" />
                <h4>{c.title}</h4>
                <div className="tags">
                  {c.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec cities" style={{ paddingTop: 0 }}>
        <div className="wrap g g12">
          <div className="l">
            <p className="eyebrow">Local builders</p>
            <h2 className="h2" style={{ marginTop: 14 }}>Find people who build these, near you.</h2>
            <p className="lede" style={{ marginTop: 16 }}>
              A short, explained list of outdoor kitchen builders for each city. No lead forms: you contact them directly, and we never pass on your details.
            </p>
            <form action="/contractors" method="get" role="search" style={{ marginTop: 28 }}>
              <label className="input">
                <Icon name="search" />
                <span className="sr-only">City or ZIP</span>
                <input name="city" type="text" placeholder="City or ZIP" />
                <button className="btn btn-clay" type="submit">Search</button>
              </label>
            </form>
            <div className="how">
              <div><b>License checks</b><span>Planned: checked against state license boards where they publish licenses, with the date of the check.</span></div>
              <div><b>Built portfolio</b><span>Planned: outdoor kitchen work on the builder&apos;s own site, not just patios.</span></div>
              <div><b>No paid ranking today</b><span>Rankings are not paid placements. Any paid feature would be clearly labeled.</span></div>
            </div>
          </div>
          <div className="r">
            <div className="mapcard" role="img" aria-label="Map placeholder with example city labels">
              <svg className="m" viewBox="0 0 600 440" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                  <pattern id="gr" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#D8CDB9" strokeWidth="1" /></pattern>
                </defs>
                <rect width="600" height="440" fill="url(#gr)" />
                <path d="M-20 300C80 260 120 330 220 290S380 180 460 210 600 160 640 170" fill="none" stroke="#B9CDB8" strokeWidth="26" opacity=".55" />
                <path d="M60 -10C120 120 90 220 160 300S260 420 250 460" fill="none" stroke="#FBF6EE" strokeWidth="10" />
                <path d="M-10 140H620M330 -10V460" stroke="#FBF6EE" strokeWidth="7" />
                <circle cx="420" cy="120" r="70" fill="#DCE4D2" opacity=".7" />
              </svg>
              {MAP_PLACEHOLDER_CITIES.map((c, i) => (
                <span key={c.slug} className="pinx" style={CITY_PINS[i]}>
                  <i>{String.fromCharCode(65 + i)}</i>
                  {c.name}, {c.state}
                </span>
              ))}
              <span className="tag ex" style={{ position: "absolute", left: 16, bottom: 16 }}>Map placeholder · city pages coming soon</span>
            </div>
          </div>
        </div>
        {liveCities.length > 0 && (
          <div className="wrap">
            <div className="cityrow">
              {liveCities.slice(0, 8).map((c) => (
                <Link key={c.slug} href={cityPath(c)}>
                  Outdoor kitchen builders in {c.name}, {c.state} <Arrow />
                </Link>
              ))}
            </div>
          </div>
        )}
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">How-to guides</p>
              <h2 className="h2">Plan it like a pro.</h2>
            </div>
            <div className="r">
              <Link className="link" href="/guides">All guides <Arrow /></Link>
            </div>
          </div>
          <div className="g g3">
            <Link className="gcard zoom" href="/guides/planning-your-outdoor-kitchen-layout">
              <Photo k="ok_island" alt="Outdoor kitchen island" sizes="(max-width: 760px) 100vw, 33vw" />
              <h3>Planning your outdoor kitchen layout</h3>
              <p>Zones, landing space, and the five layouts that work.</p>
              <div className="meta">Planning</div>
            </Link>
            <Link className="gcard zoom" href="/guides#utilities">
              <Photo k="grill_veg" alt="Vegetables and meat on a charcoal grill" sizes="(max-width: 760px) 100vw, 33vw" />
              <h3>Gas, electric and water outside</h3>
              <p>What to run where, and who you need to hire for it.</p>
              <div className="meta">Coming soon · Utilities</div>
            </Link>
            <Link className="gcard zoom" href="/guides#materials">
              <Photo k="ok_glass" alt="Outdoor counter with herbs and a glass" sizes="(max-width: 760px) 100vw, 33vw" />
              <h3>Countertops that survive your climate</h3>
              <p>Stone, porcelain, concrete and tile, by sun, frost and salt.</p>
              <div className="meta">Coming soon · Materials</div>
            </Link>
          </div>
        </div>
      </section>

      <section className="closer">
        <Photo k="grill_garden" alt="Fire burning under a grill grate in a green yard" pos="50% 70%" sizes="100vw" />
        <div style={{ position: "absolute", inset: 0, zIndex: 2 }}>
          <Embers n={10} />
        </div>
        <div className="wrap">
          <div className="c">
            <h2 className="h1">Tonight, <i>cook outside.</i></h2>
            <p className="lede" style={{ color: "#E3DACB", marginTop: 16 }}>
              No outdoor kitchen yet? Plenty of fire cooking starts with a kettle grill and a bag of charcoal.
            </p>
            <div className="btns">
              <Link className="btn btn-clay" href="/recipes">Find a recipe</Link>
              <Link className="btn btn-line-light" href="/cost-calculator">Build my kitchen</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
