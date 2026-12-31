import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Arrow } from "@/components/Icon";
import { guidesHubGridClass, renderableGuides } from "@/content/guides";
import { GUIDE_BODIES } from "@/content/guideBodies";
import "./guide.css";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { SHARE_IMAGES } from "@/lib/photos";
import { CreatedDate } from "@/components/CreatedDate";
import { PAGE_PUBLISHED } from "@/content/page-dates";
import { webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/guides",
  title: "Outdoor kitchen guides",
  description: "Plain-spoken guides to planning an outdoor kitchen: layout, utilities, materials, permits and hiring a builder.",
  image: SHARE_IMAGES.guides,
});

export default function GuidesIndex() {
  // Only guides that render (published and have a body) are listed as links.
  const published = renderableGuides();
  return (
    <div className="pg-guide">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageJsonLd({ siteUrl: SITE_URL, path: "/guides", name: "Outdoor kitchen guides", datePublished: PAGE_PUBLISHED["/guides"] }))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, [{ name: "Home", path: "/" }, { name: "Guides", path: "/guides" }]))} />

      <section className="gtop">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>/<span>Guides</span>
          </nav>
          <div className="gh">
            <div className="t">
              <p className="eyebrow">How-to guides</p>
              <h1 className="h1" style={{ marginTop: 14 }}>Outdoor kitchen guides</h1>
              <CreatedDate date={PAGE_PUBLISHED["/guides"]} />
              <p className="lede" style={{ marginTop: 16, maxWidth: 680 }}>
                Layout, utilities, materials, permits and hiring, plainly explained. Start with the <Link className="link" href="/guides/planning-your-outdoor-kitchen-layout">layout guide</Link>: it decides almost everything else.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className={guidesHubGridClass(published.length)}>
            {published.map((g) => (
              <Link key={g.slug} id={g.category} className="gcard-x zoom" href={`/guides/${g.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
                <Photo k={GUIDE_BODIES[g.slug]?.photo ?? "ok_island"} alt={GUIDE_BODIES[g.slug]?.photoAlt ?? "Outdoor kitchen island"} sizes="(max-width: 760px) 100vw, 33vw" className="gi-ph" />
                <h3 className="gi-t">{g.title}</h3>
                <p className="gi-p">{g.summary}</p>
                <span className="link">Read the guide <Arrow /></span>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
