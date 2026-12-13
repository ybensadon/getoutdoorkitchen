import { Suspense } from "react";
import { connection } from "next/server";
import { NearYou } from "@/components/NearYou";
import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { HeroRotator } from "@/components/HeroRotator";
import { HERO_SLIDES } from "@/lib/hero";
import { Icon, Arrow } from "@/components/Icon";
import { Embers } from "@/components/Embers";
import { SlotPhoto } from "@/components/SlotPhoto";
import { isLinkable } from "@/lib/link-gate";
import { RECIPE_METHODS } from "@/lib/site";
import { getLinkGate } from "@/lib/link-gate.server";
import { getMethod, getRecipe, isMethodIndexable, methodPath, recipePath, type Recipe } from "@/lib/recipes";
import { indexableCityStatuses } from "@/lib/contractors";
import type { IconName } from "@/lib/icons";
import type { PhotoKey } from "@/lib/photos";
import "./home.css";
import { LOGO_PATH, jsonLdScript, pageMetadata } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { SHARE_IMAGES } from "@/lib/photos";

export const metadata: Metadata = pageMetadata({
  path: "/",
  title: "GetOutdoorKitchen: build an outdoor kitchen, cook outside",
  image: SHARE_IMAGES.home,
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

// One real recipe per method, read from src/content/recipes.json (title, temperature/time card, photo).
const FEATURED_RECIPES: { slug: string; alt: string }[] = [
  { slug: "wood-fired-margherita", alt: "Margherita pizza on a wooden peel" },
  { slug: "salt-and-pepper-brisket", alt: "Sliced smoked brisket on butcher paper" },
  { slug: "tira-de-asado-chimichurri", alt: "An open wood fire burning down to embers" },
  { slug: "chicken-shawarma-spit", alt: "Shawarma wrap cut in half on a board" },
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

async function HomeContent() {
  await connection();
  const liveCities = await indexableCityStatuses();
  // Links go only to indexable sections (src/lib/link-gate.ts); the rest are plain, unlinked content.
  const gate = await getLinkGate();
  const pillarCards = PILLAR_CARDS.filter((c) => isLinkable(gate, c.href));
  const pillarCols = pillarCards.length >= 5 ? "" : pillarCards.length === 4 ? " pillars-four" : " pillars-few";
  const featured = FEATURED_RECIPES.map((f) => ({ ...f, r: getRecipe(f.slug) })).filter((f): f is { slug: string; alt: string; r: Recipe } => !!f.r);
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: `${SITE_URL}/`,
    logo: `${SITE_URL}${LOGO_PATH}`,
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
      <HeroRotator slides={HERO_SLIDES}>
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
            {(gate.calculator || gate.ideas) && (
              <div className="row">
                <span>or</span>
                {gate.calculator && <Link className="c" href="/cost-calculator">Price my kitchen →</Link>}
                {gate.ideas && <Link className="c" href="/ideas">Browse ideas</Link>}
              </div>
            )}
          </div>
        </div>
      </HeroRotator>

      <section className="sec">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Everything in one place</p>
              <h2 className="h2">Plan an outdoor kitchen, from first sketch to first fire.</h2>
            </div>
            <div className="r">
              <p className="muted small" style={{ maxWidth: 300 }}>{pillarCards.length >= 5 ? "Five ways in. Start wherever you are." : "Start wherever you are."}</p>
            </div>
          </div>
          <div className={"g g5" + pillarCols}>
            {pillarCards.map((c) => (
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
                Pick your flame. <span className="it" style={{ color: "var(--clay)" }}>Fire-cooking recipes by method.</span>
              </h2>
            </div>
            <div className="r">
              {gate.recipes && <Link className="link" href="/recipes">All recipes <Arrow /></Link>}
            </div>
          </div>
          <div className="methods" style={{ marginBottom: 36 }}>
            {RECIPE_METHODS.map((m, i) =>
              isMethodIndexable(m.slug) ? (
                <Link key={m.slug} className={"method" + (i === 0 ? " on" : "")} href={methodPath(m)}>
                  <Icon name={m.icon} />
                  <b>{m.name}</b>
                  <small>{m.note}</small>
                </Link>
              ) : (
                <div key={m.slug} className={"method" + (i === 0 ? " on" : "")}>
                  <Icon name={m.icon} />
                  <b>{m.name}</b>
                  <small>{m.note}</small>
                </div>
              ),
            )}
          </div>
          <div className="g g4 rec4">
            {featured.map(({ r, alt }) => {
              const m = getMethod(r.method)!;
              return (
                <Link key={r.slug} className="rcard zoom" href={recipePath(r)}>
                  <SlotPhoto slot={"recipe:" + r.slug} fallback={r.fallbackPhoto} alt={alt} sizes="(max-width: 760px) 50vw, 25vw">
                    <span className="mtag"><Icon name={m.icon} />{m.short}</span>
                  </SlotPhoto>
                  <h3>{r.title}</h3>
                  <div className="meta">
                    <span><Icon name="thermo" />{r.card[0]}</span>
                    <span><Icon name="clock" />{r.card[1]}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="teaser sec">
        <div className="wrap g g12">
          <div className="l">
            <p className="eyebrow light">Cost calculator</p>
            <h2 className="h2" style={{ marginTop: 14 }}>What would <i>your outdoor kitchen</i> cost?</h2>
            <p className="lede" style={{ color: "#CFC6B8", marginTop: 16 }}>
              Pick a layout, size, countertop and the appliances you dream about, from pizza ovens to tandoors. Get a low, likely and high range, split into structure, counters, appliances, utilities, labor and permits.
            </p>
            <ul>
              <li><Icon name="check" />Planned: appliance choices in nine rows, from wood ovens and tandoors to kegerators</li>
              <li><Icon name="check" />Planned: gas, electric and plumbing priced separately</li>
              <li><Icon name="check" />Each range will show where its numbers come from</li>
            </ul>
            {gate.calculator && <Link className="btn btn-light" href="/cost-calculator">See the calculator plan <Arrow /></Link>}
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
              <h2 className="h2">Outdoor kitchen ideas worth stealing.</h2>
            </div>
            <div className="r">
              {gate.ideas && <Link className="link" href="/ideas">Open the gallery <Arrow /></Link>}
            </div>
          </div>
          <div className="g g4 ideas4">
            {IDEA_CARDS.map((c) => {
              const inner = (
                <>
                  <Photo k={c.k} alt={c.alt} sizes="(max-width: 760px) 50vw, 25vw" />
                  <h4>{c.title}</h4>
                  <div className="tags">
                    {c.tags.map((t) => <span key={t} className="tag">{t}</span>)}
                  </div>
                </>
              );
              // The gallery is not indexable yet, so the cards are not linked to it.
              return gate.ideas ? (
                <Link key={c.title} className="idea zoom" href="/ideas" style={{ textDecoration: "none" }}>{inner}</Link>
              ) : (
                <div key={c.title} className="idea">{inner}</div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec cities" style={{ paddingTop: 0 }}>
        <div className="wrap g g12">
          <div className="l">
            <p className="eyebrow">Local builders</p>
            <h2 className="h2" style={{ marginTop: 14 }}>Find outdoor kitchen builders near you.</h2>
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
          </div>
          <div className="r">
            <div className="howcard">
              <p className="eyebrow">How we pick builders</p>
              <div className="how">
                <div><b>Website evidence</b><span>A builder is listed when its own website shows outdoor kitchen or BBQ island work. We link the pages and show the date we checked.</span></div>
                <div><b>License check</b><span>Where a state board publishes contractor licenses, we match the builder to its record and show the check date.</span></div>
                <div><b>Distance</b><span>Builders that pass those checks are ordered by distance from the city center.</span></div>
              </div>
              <Link className="link" href="/contractors/how-we-choose" style={{ marginTop: 22 }}>The full method <Arrow /></Link>
            </div>
          </div>
        </div>
        {liveCities.length > 0 && (
          <div className="wrap">
            {/* Same HTML for every visitor: filled in from GET /api/nearby in the browser. No full city list here. */}
            <NearYou listHref="/contractors#cities" />
            <p className="ny-all">
              <Link className="link" href="/contractors">
                All cities <Arrow />
              </Link>
            </p>
          </div>
        )}
      </section>

      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">How-to guides</p>
              <h2 className="h2">Outdoor kitchen guides: plan it like a pro.</h2>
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
            <Link className="gcard zoom" href="/contractors/how-we-choose">
              <Photo k="ok_steel" alt="Stainless outdoor grill with built-in cabinets" sizes="(max-width: 760px) 100vw, 33vw" />
              <h3>How we choose outdoor kitchen builders</h3>
              <p>What a builder&apos;s own website has to show, how license records fit in, and how lists are ordered.</p>
              <div className="meta">Hiring</div>
            </Link>
            <Link className="gcard zoom" href="/guides">
              <Photo k="ok_glass" alt="Outdoor counter with herbs and a glass" sizes="(max-width: 760px) 100vw, 33vw" />
              <h3>All outdoor kitchen guides</h3>
              <p>Layout, utilities, materials, permits and hiring, listed here as each one is published.</p>
              <div className="meta">Guides</div>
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
            <h2 className="h1">Tonight, <i>cook outside</i> over live fire.</h2>
            <p className="lede" style={{ color: "#E3DACB", marginTop: 16 }}>
              No outdoor kitchen yet? Plenty of fire cooking starts with a kettle grill and a bag of charcoal.
            </p>
            <div className="btns">
              {gate.recipes && <Link className="btn btn-clay" href="/recipes">Find a recipe</Link>}
              {gate.calculator && <Link className="btn btn-line-light" href="/cost-calculator">Build my kitchen</Link>}
              {!gate.recipes && !gate.calculator && <Link className="btn btn-clay" href="/guides">Read the guides</Link>}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={null}>
      <HomeContent />
    </Suspense>
  );
}
