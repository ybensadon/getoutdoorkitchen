import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/Icon";
import { GUIDE_CATEGORIES, guideCardLayout, renderableGuides } from "@/content/guides";
import { GUIDE_BODIES } from "@/content/guideBodies";
import "./guide.css";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { SHARE_IMAGES } from "@/lib/photos";

export const metadata: Metadata = pageMetadata({
  path: "/guides",
  title: "Outdoor kitchen guides",
  description: "Plain-spoken guides to planning an outdoor kitchen: layout, utilities, materials, permits and hiring a builder.",
  image: SHARE_IMAGES.guides,
});

export default function GuidesIndex() {
  // Only guides that render (published and have a body) are listed. Categories with none are omitted.
  const published = renderableGuides();
  const liveCategories = GUIDE_CATEGORIES.filter((c) => published.some((g) => g.category === c.id));
  const layout = guideCardLayout(published.length);
  const bylineCols = liveCategories.length <= 1 ? 1 : liveCategories.length === 3 ? 3 : 2;
  return (
    <div className="pg-guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, [{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }]))} />

      <section className="gtop">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>/<span>Guides</span>
          </nav>
          <div className="gh">
            <div className="t">
              <p className="eyebrow">How-to guides</p>
              <h1 className="h1" style={{ marginTop: 14 }}>Plan it like a <i>pro.</i></h1>
              <p className="lede" style={{ marginTop: 16, maxWidth: 680 }}>
                Layout, utilities, materials, permits and hiring, plainly explained. Start with the layout: it decides almost everything else.
              </p>
            </div>
            {liveCategories.length > 0 && (
              <div className="m">
                <div className="byline" style={{ gridTemplateColumns: `repeat(${bylineCols}, minmax(0, 1fr))` }}>
                  {liveCategories.map((c) => (
                    <div key={c.id}><small>{c.label}</small><b>Live</b></div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className={layout.className}>
            {published.map((g) => {
              const body = GUIDE_BODIES[g.slug];
              if (!body) return null;
              return (
                <Link key={g.slug} className="gcard-x zoom" href={`/guides/${g.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
                  <Photo k={body.photo} alt={body.photoAlt} sizes={`(max-width: 760px) 100vw, ${Math.round(100 / layout.cols)}vw`} className="gi-ph" />
                  <h3 className="gi-t">{g.title}</h3>
                  <p className="gi-p">{g.summary}</p>
                  <span className="link">Read the guide <Arrow /></span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
