import Link from "next/link";
import type { Metadata } from "next";
import { Photo } from "@/components/Photo";
import { Icon, Arrow } from "@/components/Icon";
import { GUIDES, GUIDE_CATEGORIES, renderableGuides } from "@/content/guides";
import { GUIDE_BODIES } from "@/content/guideBodies";
import type { IconName } from "@/lib/icons";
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

const CAT_ICON: Record<string, IconName> = { planning: "ruler", utilities: "bolt", materials: "layers", permits: "shield", hiring: "users" };

export default function GuidesIndex() {
  // Only guides that render (published and have a body) are listed as links.
  const published = renderableGuides();
  const planned = GUIDES.filter((g) => !g.published);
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
            <div className="m">
              <div className="byline">
                {GUIDE_CATEGORIES.slice(0, 4).map((c) => (
                  <div key={c.id}><small>{c.label}</small><b>{GUIDES.filter((g) => g.category === c.id && g.published).length ? "Live" : "Coming soon"}</b></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <div className="g g3">
            {published.map((g) => (
              <Link key={g.slug} id={g.category} className="gcard-x zoom" href={`/guides/${g.slug}`} style={{ textDecoration: "none", color: "inherit" }}>
                <Photo k={GUIDE_BODIES[g.slug]?.photo ?? "ok_island"} alt={GUIDE_BODIES[g.slug]?.photoAlt ?? "Outdoor kitchen island"} sizes="(max-width: 760px) 100vw, 33vw" className="gi-ph" />
                <h3 className="gi-t">{g.title}</h3>
                <p className="gi-p">{g.summary}</p>
                <span className="link">Read the guide <Arrow /></span>
              </Link>
            ))}
            {planned.map((g) => (
              <div key={g.slug} className="ncard">
                <Icon name={CAT_ICON[g.category]} />
                <h3>{g.title}</h3>
                <p>{g.summary}</p>
                <p style={{ marginTop: 14 }}><span className="tag ex">Coming soon · {GUIDE_CATEGORIES.find((c) => c.id === g.category)?.label}</span></p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
