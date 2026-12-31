import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Photo } from "@/components/Photo";
import { Arrow, Icon } from "@/components/Icon";
import type { IconName } from "@/lib/icons";
import { GuideToc } from "@/components/GuideToc";
import { PrintButton } from "@/components/PrintButton";
import { guideCardLayout, getRenderableGuide, renderableGuides } from "@/content/guides";
import { GUIDE_BODIES } from "@/content/guideBodies";
import { AI_NOTE_SHORT, SITE_URL } from "@/lib/site";
import { PHOTOS, SHARE_IMAGES } from "@/lib/photos";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata, publisherJsonLd } from "@/lib/seo";
import { getLinkGate } from "@/lib/link-gate.server";
import { indexableCityStatuses } from "@/lib/contractors";
import "../guide.css";
import "../../designer.css";
import "../../designs/designs.css";
import { DesignsUsingGuide } from "@/components/DesignsUsingGuide";
import { CreatedDate } from "@/components/CreatedDate";

// City links in the builder block are read at request time (the build has no database).
export const instant = false;

export function generateStaticParams() {
  return renderableGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = getRenderableGuide(slug);
  const body = GUIDE_BODIES[slug];
  if (!g || !body) return { robots: { index: false, follow: false } };
  return pageMetadata({
    path: `/guides/${g.slug}`,
    title: g.seoTitle ?? g.title,
    absoluteTitle: !!g.seoTitle,
    description: g.seoDescription ?? g.description ?? g.summary,
    ogType: "article",
    image: SHARE_IMAGES[g.share ?? "guideLayout"],
  });
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  await connection();
  const { slug } = await params;
  const g = getRenderableGuide(slug);
  const body = GUIDE_BODIES[slug];
  if (!g || !body) notFound();
  const Body = body.Body;
  const gate = await getLinkGate();
  const indexable = await indexableCityStatuses();
  const cities = indexable.map((c) => ({ slug: c.slug, name: c.name, state: c.state }));
  // Two other guides, then a builder card and a calculator card. Recipes stay behind their own gate.
  const guideIcons: Record<string, IconName> = { planning: "ruler", materials: "layers", utilities: "bolt", permits: "shield", hiring: "users" };
  const related = renderableGuides()
    .filter((x) => x.slug !== g.slug)
    .slice(0, 2)
    .map((x) => ({ href: "/guides/" + x.slug, icon: guideIcons[x.category] ?? "book", title: x.title, body: x.summary }));
  const nextSteps: { href: string; icon: IconName; title: string; body: string }[] = [
    ...related,
    ...(gate.contractors ? [{ href: "/contractors", icon: "pin" as const, title: "Find a builder near you", body: "Explained recommendations, city by city." }] : []),
    ...(gate.calculator ? [{ href: "/cost-calculator", icon: "calc" as const, title: "Price your kitchen", body: "Pick appliances and extras and see what each part is based on." }] : []),
    ...(gate.recipes ? [{ href: "/recipes", icon: "recipe" as const, title: "Cook in it", body: "Fire-cooking recipes for every kind of fire." }] : []),
  ];
  const toc = body.toc.filter((item) => item.id !== "builders" || cities.length > 0);
  const nextGrid = nextSteps.length === 4 ? "g g4" : guideCardLayout(Math.max(nextSteps.length, 1)).className;

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Guides", path: "/guides" },
    { name: g.title, path: `/guides/${g.slug}` },
  ];
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    description: g.description ?? g.summary,
    ...(g.publishedAt ? { datePublished: g.publishedAt } : {}),
    dateModified: g.updated,
    image: [SITE_URL + SHARE_IMAGES[g.share ?? "guideLayout"].url, SITE_URL + PHOTOS[body.photo].src],
    author: publisherJsonLd(SITE_URL),
    publisher: publisherJsonLd(SITE_URL),
    mainEntityOfPage: `${SITE_URL}/guides/${g.slug}`,
  };

  return (
    <div className="pg-guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(articleLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      <section className="gtop">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>/<Link href="/guides">Guides</Link>/<span>{body.crumbLabel}</span>
          </nav>
          <div className="gh">
            <div className="t">
              <p className="eyebrow">{body.eyebrow}</p>
              <h1 className="h1" style={{ marginTop: 14 }}>{body.h1}</h1>
              <CreatedDate date={g.publishedAt} />
              <p className="lede" style={{ marginTop: 16, maxWidth: 680 }}>
                {body.lede}
              </p>
            </div>
            <div className="m">
              <div className="byline">
                <div><small>Read</small><b>{body.readTime}</b></div>
                <div><small>By</small><b>GetOutdoorKitchen</b></div>
                <div><small>Level</small><b>{body.level}</b></div>
              </div>
              <p className="small muted" style={{ marginTop: 14, maxWidth: 360 }}>{AI_NOTE_SHORT} <Link href="/about">How we use AI</Link></p>
            </div>
          </div>
          <div className="gpic">
            <Photo k={body.photo} alt={body.photoAlt} pos="50% 60%" priority sizes="(max-width: 1240px) 100vw, 1176px" />
          </div>
        </div>
      </section>

      <div className="wrap">
        <article className="art">
          <GuideToc items={toc} />
          <Body cities={cities} showCalculator={gate.calculator} />
          <aside className="aside">
            {gate.calculator && (
              <div className="acard dark">
                <span className="eyebrow light">Tool</span>
                <h4>Price this layout</h4>
                <p>Plan the layout with appliances and extras. Ranges show only where a line has a dated, cited source.</p>
                <Link className="btn btn-clay" href="/cost-calculator" aria-label="Open the calculator">Open calculator</Link>
              </div>
            )}
            <div className="acard">
              <span className="eyebrow">Printable</span>
              <h4>{g.slug === "planning-your-outdoor-kitchen-layout" ? "Layout checklist" : "Guide checklist"}</h4>
              <p>Print this page for site visits. No email needed.</p>
              <PrintButton className="btn btn-ghost" label="Print guide" />
            </div>
          </aside>
        </article>
      </div>

      <DesignsUsingGuide slug={g.slug} />

      <section className="sec next">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Next steps</p>
              <h2 className="h2">Keep planning.</h2>
            </div>
            <div className="r">
              <Link className="link" href="/guides">All guides <Arrow /></Link>
            </div>
          </div>
          <div className={nextGrid}>
            {nextSteps.map((c) => (
              <Link key={c.href} className="ncard" href={c.href}><Icon name={c.icon} /><h3>{c.title}</h3><p>{c.body}</p></Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
