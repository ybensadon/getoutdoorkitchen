import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDesign, publishedDesigns } from "@/content/designs";
import { getRenderableGuide } from "@/content/guides";
import pricesJson from "@/content/prices.json";
import { DesignCard } from "@/components/DesignCard";
import { CopyLink } from "@/components/CopyLink";
import { loadPrices } from "@/lib/calculator";
import { toPriceTable, type PriceFile } from "@/lib/price-data";
import { usd } from "@/lib/estimate";
import { COVER_LABEL, LAYOUT_LABEL, configItems, designView, rangeText, specLine } from "@/lib/designs";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import { AI_NOTE_SHORT, SITE_URL } from "@/lib/site";
import { SHARE_IMAGES } from "@/lib/photos";
import { CreatedDate } from "@/components/CreatedDate";
import "../../designer.css";
import "../designs.css";

const PF = pricesJson as unknown as PriceFile;

export function generateStaticParams() {
  return publishedDesigns().map((d) => ({ slug: d.slug }));
}

export async function generateMetadata({ params }: PageProps<"/designs/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const d = getDesign(slug);
  if (!d) return { robots: { index: false, follow: false } };
  return pageMetadata({
    path: `/designs/${d.slug}`,
    title: `${d.title}: ${d.subtitle} | GetOutdoorKitchen`,
    absoluteTitle: true,
    description: `${d.subtitle}. ${d.summary}`.slice(0, 158),
    image: SHARE_IMAGES.home,
  });
}

const CLAD: Record<string, string> = { "stone-veneer": "Stone veneer", stucco: "Stucco", brick: "Brick", "porcelain-tile": "Porcelain / tile", wood: "Wood" };
const TOP: Record<string, string> = { granite: "Granite", concrete: "Concrete", porcelain: "Porcelain", soapstone: "Soapstone", stainless: "Stainless", quartzite: "Quartzite", tile: "Tile", "butcher-block": "Butcher block" };
const PATIO: Record<string, string> = { pavers: "Pavers", concrete: "Concrete", flagstone: "Flagstone", deck: "Deck" };
const ITEM_NAMES: Record<string, string> = {
  "built-in-gas-grill": "Built-in gas grill",
  kamado: "Kamado",
  "pellet-grill": "Pellet grill",
  "wood-fired-pizza-oven": "Wood-fired pizza oven",
  "flat-top-plancha": "Flat-top griddle",
  "side-burner": "Side burner",
  "power-burner": "Power burner",
  "wok-burner": "Wok burner",
  "outdoor-refrigerator": "Outdoor refrigerator",
  "drop-in-cooler": "Drop-in cooler / ice bin",
  kegerator: "Kegerator",
  "sink-and-faucet": "Sink & faucet",
  "trash-pull-out": "Trash pull-out",
  "storage-drawers-and-doors": "Storage drawers & doors",
  "dining-set-and-bar-stools": "Bar stools",
  "outdoor-tv": "Outdoor TV",
  "vent-hood": "Vent hood",
  "patio-heater": "Patio heater",
  "cocktail-station": "Cocktail station",
  "ice-maker": "Ice maker",
  "beverage-center": "Beverage center",
  "wine-fridge": "Wine fridge",
  "ceiling-fans": "Ceiling fan",
  lighting: "Lighting",
  "outdoor-audio": "Outdoor speakers",
  "fire-pit-cooking-table": "Fire pit table",
  "log-and-pellet-storage": "Log and pellet storage",
  "pergola-roof-cover": "Pergola / roof cover",
  "outdoor-fireplace": "Outdoor fireplace",
};

function ItemRange({ id }: { id: string }) {
  const p = PF.items[id];
  if (!p) return <>Get a quote</>;
  return (
    <>
      {usd(p.low)}–{usd(p.high)}
    </>
  );
}

export default async function DesignPage({ params }: PageProps<"/designs/[slug]">) {
  const { slug } = await params;
  const d = getDesign(slug);
  if (!d) notFound();
  const { prices } = await loadPrices();
  const table = toPriceTable(prices);
  const v = designView(table, d);
  const c = d.config;
  const related = d.relatedSlugs.map(getDesign).filter((x): x is NonNullable<typeof x> => !!x && x.slug !== d.slug).slice(0, 4);
  const guides = d.guideSlugs.map(getRenderableGuide).filter((g): g is NonNullable<typeof g> => !!g);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Browse kitchens", path: "/designs" },
    { name: d.title, path: `/designs/${d.slug}` },
  ];
  const webPageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: `${d.title}: ${d.subtitle}`,
    description: d.summary,
    url: `${SITE_URL}/designs/${d.slug}`,
    datePublished: d.publishedAt,
    dateModified: d.updatedAt,
  };
  const specs: [string, string][] = [
    ["Layout", LAYOUT_LABEL[c.layout]],
    ["Footprint", d.footprint],
    ["Seating", c.bar && c.seats ? `${c.seats} bar seats` : "No bar seating"],
    ["Shelter", COVER_LABEL[c.cover]],
    ["Finishes", `${CLAD[c.clad] ?? c.clad} cladding, ${TOP[c.top] ?? c.top} countertop, ${PATIO[c.patio] ?? c.patio} patio`],
  ];
  const items = configItems(c);

  return (
    <div className="pg-home pg-designs pg-design">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageLd)} />

      <section className="dz-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>/<Link href="/designs">Browse kitchens</Link>/<span>{d.title}</span>
          </nav>
        </div>
      </section>

      <section className="dz-hero">
        <div className="wrap g12">
          <div className="dz-visual card-shell">
            <div className="pv-top">
              <p className="pv-label"><span className="dot" aria-hidden="true"></span>2.5D preview</p>
              <p className="pv-sum">{v.summary}</p>
            </div>
            <div className="stage" dangerouslySetInnerHTML={{ __html: v.stage }} />
            <div className="pv-legend" dangerouslySetInnerHTML={{ __html: v.legend }} />
            <div className="blocks dz-readonly">
              <div className="runs" dangerouslySetInnerHTML={{ __html: v.runs }} />
              <p className="dz-rearrange">Want to rearrange it? <a className="link" href={v.designerHref} aria-label="Start from this layout">Use layout</a> and change anything.</p>
            </div>
          </div>

          <div className="dz-summary">
            <p className="eyebrow">Curated design</p>
            <h1 className="dz-h1">{d.title}</h1>
            <CreatedDate date={d.publishedAt} />
            <p className="dz-sub dz-sub-lg">{d.subtitle}</p>
            <p className="dz-editorial">{d.summary}</p>
            <dl className="dz-specs">
              {specs.map(([k, val]) => (
                <div key={k}><dt>{k}</dt><dd>{val}</dd></div>
              ))}
            </dl>
            <p className="dz-price dz-price-lg">
              {rangeText(v.total)}
              <small>Priced parts only · prices checked {table.checked}</small>
            </p>
            <p className="small muted dz-note">
              <b>AI-assisted estimate:</b> this design is matched to dated, cited prices so you can compare designs. “Get a quote” marks parts without a sourced price yet. <Link className="link" href="/cost-calculator#sources">See sources</Link>.
            </p>
            <div className="dz-acts dz-acts-main">
              <a className="btn btn-clay" href={v.designerHref} aria-label="Start from this layout">Use layout →</a>
              <a className="btn btn-ghost" href={v.calculatorHref} aria-label="Open full cost breakdown">Cost breakdown</a>
              <CopyLink path={`/designs/${d.slug}`} />
            </div>
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Sourced prices</p>
              <h2 className="h2">Cost breakdown</h2>
            </div>
          </div>
          <div className="dz-cost card">
            <table className="cmp dz-table">
              <thead><tr><th>Part</th><th>Planning range</th></tr></thead>
              <tbody>
                {v.lines.map((l) => (
                  <tr key={l.key}>
                    <td>{l.key}{l.range && l.quote.length ? <span className="muted"> (plus quote: {l.quote.join(", ").toLowerCase()})</span> : null}</td>
                    <td className="mono">{l.range ? rangeText(l.range) : "Get a quote"}{!l.range && l.quote.length ? <span className="muted"> ({l.quote.join(", ").toLowerCase()})</span> : null}</td>
                  </tr>
                ))}
                {items.map((id) => (
                  <tr key={id} className="dz-item">
                    <td>↳ {id === "built-in-gas-grill" ? `${c.grill} in built-in gas grill` : ITEM_NAMES[id] ?? PF.items[id]?.label ?? id}</td>
                    <td className="mono"><ItemRange id={id} /></td>
                  </tr>
                ))}
                {d.extras.map((x) => (
                  <tr key={x.id} className="dz-item">
                    <td>↳ {x.label}</td>
                    <td className="mono"><ItemRange id={x.id} /></td>
                  </tr>
                ))}
                {d.quoteOnly.map((q) => (
                  <tr key={q} className="dz-item">
                    <td>↳ {q}</td>
                    <td className="mono">Get a quote</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr><td><b>Priced parts total</b></td><td className="mono"><b>{rangeText(v.total)}</b></td></tr>
              </tfoot>
            </table>
            <p className="small muted">
              The total covers the priced parts of the design as loaded in the designer. Rows marked ↳ show the sourced range for each item. Items marked “Get a quote” are not estimated. Prices checked {PF.checkedAt}; sources are listed on the <Link className="link" href="/cost-calculator#sources">cost calculator</Link>. Planning ranges, not quotes.
            </p>
          </div>
        </div>
      </section>

      <section className="sec tight" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Plan it well</p>
              <h2 className="h2">Layout, workflow and clearance notes</h2>
            </div>
          </div>
          <ul className="dz-notes">
            {d.notes.map((n) => {
              const g = n.guideSlug ? getRenderableGuide(n.guideSlug) : undefined;
              return (
                <li key={n.text}>
                  {n.text}{" "}
                  {g && n.guideSlug ? <Link className="link" href={`/guides/${n.guideSlug}`}>{n.guideLabel ?? g.title} →</Link> : null}
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {related.length > 0 && (
        <section className="sec tight" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head">
              <div className="l">
                <p className="eyebrow">Compare</p>
                <h2 className="h2">Related designs</h2>
              </div>
              <div className="r"><Link className="link" href="/designs">All designs →</Link></div>
            </div>
            <div className="dz-grid">
              {related.map((r) => (
                <DesignCard key={r.slug} d={r} prices={table} heading="h3" />
              ))}
            </div>
          </div>
        </section>
      )}

      {guides.length > 0 && (
        <section className="sec tight" style={{ paddingTop: 0 }}>
          <div className="wrap">
            <div className="sec-head">
              <div className="l">
                <p className="eyebrow">Read next</p>
                <h2 className="h2">Matching guides</h2>
              </div>
            </div>
            <ul className="dz-guides">
              {guides.map((g) => (
                <li key={g.slug}>
                  <Link href={`/guides/${g.slug}`}><b>{g.title}</b><span>{g.summary}</span></Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="sec tight" style={{ paddingTop: 0 }}>
        <div className="wrap dz-strip">
          <p>
            <a className="link" href={v.calculatorHref}>Price this design in the cost calculator →</a>
          </p>
          <p className="small muted">{AI_NOTE_SHORT}</p>
        </div>
      </section>
    </div>
  );
}
