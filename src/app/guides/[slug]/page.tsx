import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Photo } from "@/components/Photo";
import { Icon } from "@/components/Icon";
import { GuideToc } from "@/components/GuideToc";
import { PrintButton } from "@/components/PrintButton";
import { GUIDES, publishedGuides } from "@/content/guides";
import { LAYOUT_TOC, LayoutGuideBody } from "@/content/LayoutGuide";
import { SITE_URL } from "@/lib/site";
import "../guide.css";

export function generateStaticParams() {
  return publishedGuides().map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug && x.published);
  if (!g) return {};
  return {
    title: g.title,
    description: "Where the fire goes, where the food lands, and how guests move around it: zones, the five layouts that work, landing space, wind and utilities.",
    alternates: { canonical: `/guides/${g.slug}` },
    openGraph: { type: "article", url: `/guides/${g.slug}`, title: g.title, images: [{ url: "/photos/ok-island.jpg" }] },
  };
}

export default async function GuidePage({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const g = GUIDES.find((x) => x.slug === slug && x.published);
  if (!g) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: g.title,
    dateModified: g.updated,
    image: `${SITE_URL}/photos/ok-island.jpg`,
    publisher: { "@type": "Organization", name: "GetOutdoorKitchen" },
    mainEntityOfPage: `${SITE_URL}/guides/${g.slug}`,
  };

  return (
    <div className="pg-guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="gtop">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>/<Link href="/guides">Guides</Link>/<Link href="/guides#planning">Planning</Link>/<span>Layout</span>
          </nav>
          <div className="gh">
            <div className="t">
              <p className="eyebrow">Guide · Planning</p>
              <h1 className="h1" style={{ marginTop: 14 }}>Planning your outdoor kitchen <i>layout.</i></h1>
              <p className="lede" style={{ marginTop: 16, maxWidth: 680 }}>
                Where the fire goes, where the food lands, and how guests move around it. Get this right and every cook feels easy.
              </p>
            </div>
            <div className="m">
              <div className="byline">
                <div><small>Read</small><b>5 minutes</b></div>
                <div><small>Updated</small><b>Dec 2026</b></div>
                <div><small>By</small><b>GOK editors</b></div>
                <div><small>Level</small><b>Beginner</b></div>
              </div>
            </div>
          </div>
          <div className="gpic">
            <Photo k="ok_island" alt="Outdoor kitchen with a long island, bar stools and built-in grill under a reed roof" pos="50% 60%" priority sizes="(max-width: 1240px) 100vw, 1176px" />
          </div>
        </div>
      </section>

      <div className="wrap">
        <article className="art">
          <GuideToc items={LAYOUT_TOC} />
          <LayoutGuideBody />
          <aside className="aside">
            <div className="acard dark">
              <span className="eyebrow light">Tool</span>
              <h4>Price this layout</h4>
              <p>The cost calculator is being built. Ranges will show only once every line has a dated, cited source.</p>
              <Link className="btn btn-clay" href="/cost-calculator">See the calculator plan</Link>
            </div>
            <div className="acard">
              <span className="eyebrow">Inspiration</span>
              <h4>Layout ideas</h4>
              <p>A gallery of real kitchens, filterable by layout, is on the way.</p>
              <Link className="btn btn-ghost" href="/ideas">Browse ideas</Link>
            </div>
            <div className="acard">
              <span className="eyebrow">Printable</span>
              <h4>Layout checklist</h4>
              <p>Print this page for site visits. No email needed.</p>
              <PrintButton className="btn btn-ghost" label="Print this guide" />
            </div>
          </aside>
        </article>
      </div>

      <section className="sec next">
        <div className="wrap">
          <div className="sec-head">
            <div className="l">
              <p className="eyebrow">Next steps</p>
              <h2 className="h2">Keep planning.</h2>
            </div>
          </div>
          <div className="g g3">
            <Link className="ncard" href="/guides#utilities"><Icon name="bolt" /><h3>Gas, electric and water outside</h3><p>Coming soon: what to run where, and who you need to hire.</p></Link>
            <Link className="ncard" href="/guides#materials"><Icon name="layers" /><h3>Countertops for your climate</h3><p>Coming soon: stone, porcelain, concrete and tile compared.</p></Link>
            <Link className="ncard" href="/contractors"><Icon name="pin" /><h3>Find a builder near you</h3><p>Explained recommendations, city by city.</p></Link>
          </div>
        </div>
      </section>
    </div>
  );
}
