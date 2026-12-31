import Link from "next/link";
import type { Metadata } from "next";
import "@/components/coming-soon.css";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/seo";
import { AI_NOTE_LONG, SITE_URL } from "@/lib/site";
import { SHARE_IMAGES } from "@/lib/photos";
import { CreatedDate } from "@/components/CreatedDate";
import { PAGE_PUBLISHED } from "@/content/page-dates";
import { webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/about",
  title: "About",
  description: "What GetOutdoorKitchen is for and how we work: honest cost ranges, explained builder picks and recipes that start with the fire.",
  image: SHARE_IMAGES.about,
});

export default function About() {
  return (
    <div className="pg-soon">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageJsonLd({ siteUrl: SITE_URL, path: "/about", name: "About", datePublished: PAGE_PUBLISHED["/about"] }))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, [{ name: "Home", path: "/" }, { name: "About", path: "/about" }]))} />

      <section className="soon-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb"><Link href="/">Home</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><span>About</span></span>
          </nav>
          <div className="soon-head">
            <div className="t">
              <p className="eyebrow">About us</p>
              <h1 className="h1">Build it, price it, <i>cook in it.</i></h1>
              <CreatedDate date={PAGE_PUBLISHED["/about"]} />
              <p className="lede">GetOutdoorKitchen helps you plan an outdoor kitchen from first sketch to first fire: ideas, cost ranges, local builders and recipes for every kind of fire.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <div className="g g4">
            <div className="soon-card"><h3>Honest numbers</h3><p>Cost ranges show only when every line has a dated, cited source. Anything illustrative is labeled.</p></div>
            <div className="soon-card"><h3>Explained picks</h3><p>Builder lists show why each pick is there. No lead forms: you contact builders directly.</p></div>
            <div className="soon-card"><h3>Credited photos</h3><p>Every photo is licensed and carries its photographer&apos;s credit. See <Link href="/photo-credits" className="link">photo credits</Link>.</p></div>
            <div className="soon-card"><h3>How we use AI</h3><p>{AI_NOTE_LONG}</p></div>
          </div>
        </div>
      </section>
    </div>
  );
}
