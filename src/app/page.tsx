import { Suspense } from "react";
import { connection } from "next/server";
import { NearYou } from "@/components/NearYou";
import { ScrollTopOnNavigate } from "@/components/ScrollTopOnNavigate";
import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Icon, Arrow } from "@/components/Icon";
import { SlotPhoto } from "@/components/SlotPhoto";
import { Designer, DesignerDock } from "@/components/Designer";
import { isNavLinked } from "@/lib/link-gate";
import { RECIPE_METHODS } from "@/lib/site";
import { getLinkGate } from "@/lib/link-gate.server";
import { getMethod, getRecipe, methodPath, recipePath, type Recipe } from "@/lib/recipes";
import { indexableCityStatuses } from "@/lib/contractors";
import { cityPath } from "@/lib/cities";
import { GUIDE_CATEGORIES, guideCardLayout, renderableGuides } from "@/content/guides";
import { GUIDE_BODIES } from "@/content/guideBodies";
import { loadPrices } from "@/lib/calculator";
import { toPriceTable } from "@/lib/price-data";
import { designerDefaults } from "@/lib/designer/preview";
import type { IconName } from "@/lib/icons";
import type { PhotoKey } from "@/lib/photos";
// Old home hero/teaser styles are not imported: the redesign uses ./designer.css (approved mock styles).
import "./designer.css";
import { LOGO_PATH, jsonLdScript, pageMetadata, webPageJsonLd } from "@/lib/seo";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { SHARE_IMAGES } from "@/lib/photos";
import { PAGE_PUBLISHED } from "@/content/page-dates";

const HOME_META = {
  path: "/",
  title: "Design Your Own Outdoor Kitchen: Layout, Style & Cost | GetOutdoorKitchen",
  image: SHARE_IMAGES.home,
  description:
    "Design your own outdoor kitchen: plan the layout, choose finishes and appliances in a live 2.5D preview, and see a live cost range from dated, sourced prices.",
  absoluteTitle: true,
};

/**
 * The homepage itself is indexable. Shared or curated designs opened in the designer (/?layout=...&arr=...,
 * /?from=<slug>#designer) are for people, not the index: noindex, follow, canonical / (Browse kitchens spec 10.3).
 */
export async function generateMetadata({ searchParams }: PageProps<"/">): Promise<Metadata> {
  const q = await searchParams;
  const shared = Object.keys(q ?? {}).length > 0;
  return pageMetadata({ ...HOME_META, index: !shared });
}

const PILLAR_CARDS: { href: string; k: PhotoKey; alt: string; icon: IconName; num: string; title: string; body: string; cta: string }[] = [
  { href: "/cost-calculator", k: "ok_island", alt: "Outdoor kitchen island with bar stools", icon: "calc", num: "01", title: "Cost calculator", body: "Layout, materials and appliances to a low–high range.", cta: "Estimate" },
  { href: "/guides", k: "ok_pergola", alt: "Outdoor grill counter under a wooden pergola", icon: "book", num: "02", title: "How-to guides", body: "Layout, utilities, materials and permits, plainly explained.", cta: "Learn" },
  { href: "/recipes", k: "pizza_oven", alt: "Pizza baking in a wood-fired oven", icon: "recipe", num: "03", title: "Fire recipes", body: "Wood oven, smoker, asado, shawarma and more.", cta: "Start cooking" },
];

// One real recipe per method, read from src/content/recipes.json (title, temperature/time card, photo).
const FEATURED_RECIPES: { slug: string; alt: string }[] = [
  { slug: "wood-fired-margherita", alt: "Margherita pizza on a wooden peel" },
  { slug: "salt-and-pepper-brisket", alt: "Sliced smoked brisket on butcher paper" },
  { slug: "tira-de-asado-chimichurri", alt: "An open wood fire burning down to embers" },
  { slug: "chicken-shawarma-spit", alt: "Shawarma wrap cut in half on a board" },
];

async function HomeContent({ searchParams }: { searchParams: PageProps<"/">["searchParams"] }) {
  const q = await searchParams;
  const indexable = Object.keys(q ?? {}).length === 0;
  await connection();
  const liveCities = await indexableCityStatuses();
  // Designer prices: the same price data (PriceSnapshot table, else src/content/prices.json) and the same
  // estimate math as /cost-calculator. Parts without a sourced price show "Get a quote".
  const { prices } = await loadPrices();
  const priceTable = toPriceTable(prices);
  const { preview } = designerDefaults(priceTable);
  // Cities and the calculator follow the indexability gate. Recipe pages stay noindex until reviewed,
  // and the homepage still links to them.
  const gate = await getLinkGate();
  const pillarCards = PILLAR_CARDS.filter((c) => isNavLinked(gate, c.href));
  const featured = FEATURED_RECIPES.map((f) => ({ ...f, r: getRecipe(f.slug) })).filter((f): f is { slug: string; alt: string; r: Recipe } => !!f.r);
  // Home guide cards are the same published guides /guides lists. Unpublished entries are not rendered.
  const guides = renderableGuides();
  const guideLayout = guideCardLayout(guides.length);
  const stripCities = liveCities.slice(0, 4);
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL + "/",
    logo: SITE_URL + LOGO_PATH,
  };
  const siteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: SITE_URL + "/",
  };

  return (
    <div className="pg-home">
      <ScrollTopOnNavigate />
      <a className="home-skip" href="#designer">Skip to the designer</a>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(orgLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(siteLd)} />
      {indexable ? <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageJsonLd({ siteUrl: SITE_URL, path: "/", name: HOME_META.title, description: HOME_META.description, datePublished: PAGE_PUBLISHED["/"] }))} /> : null}

      {/* 1. Hero: Design your own outdoor kitchen (designer widget) + 2. Priced example designs */}
      <Designer prices={priceTable} preview={preview} createdDate={indexable ? PAGE_PUBLISHED["/"] : null} />

      {/* 3. Pillar cards */}
      <section className="sec pillars" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Everything in one place</p>
              <h2 className="h2">Plan an outdoor kitchen, from first sketch to first fire.</h2>
            </div>
            <div className="r">
              <p className="muted small" style={{ maxWidth: 300 }}>Start wherever you are.</p>
            </div>
          </div>
          <div className="pil-grid">
            {pillarCards.map((c) => (
              <Link key={c.href} className="pillar zoom" href={c.href}>
                <Photo k={c.k} alt={c.alt} sizes="(max-width: 760px) 118px, 33vw" />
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

      {/* 4. Recipes */}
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
              <Link className="link" href="/recipes">All recipes <Arrow /></Link>
            </div>
          </div>
          <div className="methods" style={{ marginBottom: 36 }}>
            {RECIPE_METHODS.map((m, i) => (
              <Link key={m.slug} className={"method" + (i === 0 ? " on" : "")} href={methodPath(m)}>
                <Icon name={m.icon} />
                <b>{m.name}</b>
                <small>{m.note}</small>
              </Link>
            ))}
          </div>
          <div className="g g4 rec4 rec-grid">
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

      {/* 5. Guides */}
      <section className="sec" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">How-to guides</p>
              <h2 className="h2">Outdoor kitchen guides</h2>
              <p className="muted" style={{ marginTop: 10, maxWidth: 520 }}>Start with <Link className="link" href="/guides/planning-your-outdoor-kitchen-layout">planning your outdoor kitchen layout</Link>: zones, landing space and the five layouts.</p>
            </div>
            <div className="r guide-links">
              <Link className="link" href="/guides">All guides <Arrow /></Link>
              <Link className="link" href="/contractors/how-we-choose">How we choose builders <Arrow /></Link>
            </div>
          </div>
          <div className={guideLayout.className + " guide-grid"}>
            {guides.map((g) => {
              const body = GUIDE_BODIES[g.slug];
              if (!g.published || !body) return null;
              const category = GUIDE_CATEGORIES.find((c) => c.id === g.category)?.label;
              return (
                <Link key={g.slug} className="gcard zoom" href={"/guides/" + g.slug}>
                  <Photo k={body.photo} alt={body.photoAlt} sizes={"(max-width: 760px) 100vw, " + Math.round(100 / guideLayout.cols) + "vw"} />
                  <h3>{g.title}</h3>
                  <p>{g.summary}</p>
                  {category ? <div className="meta">{category}</div> : null}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Slim builders strip (lowest tier) */}
      <aside className="builders" aria-label="Local builders">
        <div className="wrap builders-in">
          <p>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z" /><circle cx="12" cy="11" r="2.2" /></svg>
            Already have a design and want someone to build it? <Link href="/contractors">Browse local builders</Link>
          </p>
          <nav aria-label="Builders by city">
            {stripCities.map((c) => (
              <Link key={c.slug} href={cityPath(c)}>{c.name}, {c.state}</Link>
            ))}
            <Link href="/contractors">All cities</Link>
          </nav>
        </div>
        {liveCities.length > 0 && (
          <div className="ny-keep" hidden>
            {/* Same HTML for every visitor: filled in from GET /api/nearby in the browser. No full city list here. */}
            <NearYou listHref="/contractors#cities" />
            <p className="ny-all">
              <Link className="link" href="/contractors">
                Outdoor kitchen builders by city <Arrow />
              </Link>
            </p>
          </div>
        )}
      </aside>

      <DesignerDock preview={preview} />
    </div>
  );
}

export default function Home({ searchParams }: PageProps<"/">) {
  return (
    <Suspense fallback={null}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
