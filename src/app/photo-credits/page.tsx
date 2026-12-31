import Link from "next/link";
import type { Metadata } from "next";
import { PHOTOS, photographerUrl, unsplashUrl, UTM } from "@/lib/photos";
import { allLivePhotos, providerHome, providerName } from "@/lib/db-photos";
import "@/components/coming-soon.css";
import { pageMetadata, webPageJsonLd, jsonLdScript } from "@/lib/seo";
import { CreatedDate } from "@/components/CreatedDate";
import { PAGE_PUBLISHED } from "@/content/page-dates";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/photo-credits",
  title: "Photo credits",
  description: "Credits and licenses for every photo on GetOutdoorKitchen.",
});

export default async function PhotoCredits() {
  const list = Object.values(PHOTOS);
  const live = await allLivePhotos();
  return (
    <div className="pg-soon">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageJsonLd({ siteUrl: SITE_URL, path: "/photo-credits", name: "Photo credits", datePublished: PAGE_PUBLISHED["/photo-credits"] }))} />
      <section className="soon-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb"><Link href="/">Home</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><span>Photo credits</span></span>
          </nav>
          <div className="soon-head">
            <div className="t">
              <p className="eyebrow">Photo credits</p>
              <h1 className="h1">The photographers <i>behind the fire.</i></h1>
              <CreatedDate date={PAGE_PUBLISHED["/photo-credits"]} />
              <p className="lede">
                Every photo on this site is licensed and credited on the image itself. Photos via <a className="link" href={unsplashUrl} rel="noopener">Unsplash</a> (<a className="link" href="https://unsplash.com/license" rel="noopener">Unsplash License</a>) and <a className="link" href="https://pixabay.com/" rel="noopener">Pixabay</a> (<a className="link" href="https://pixabay.com/service/license-summary/" rel="noopener">Pixabay Content License</a>). These licensed photos are chosen automatically, and each one carries full credit to its photographer and source.
              </p>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <div className="g g3">
            {list.map((p) => (
              <div key={p.src} className="soon-card" style={{ minHeight: 0 }}>
                <p style={{ font: "650 15.5px/1.35 var(--sans)", color: "var(--ink)" }}>{p.title}</p>
                <p style={{ marginTop: 8 }}>
                  <a href={photographerUrl(p)} rel="noopener">{p.photographer}</a> ·{" "}
                  <a href={`${p.sourceUrl}?${UTM}`} rel="noopener">Photo page</a>
                </p>
                <p className="small muted" style={{ marginTop: 6 }}>{p.license}, checked {p.checkedOn}</p>
              </div>
            ))}
            {live.map((p) => (
              <div key={p.id} className="soon-card" style={{ minHeight: 0 }}>
                <p style={{ font: "650 15.5px/1.35 var(--sans)", color: "var(--ink)" }}>{p.alt || "Photo"}</p>
                <p style={{ marginTop: 8 }}>
                  <a href={p.photographerUrl} rel="noopener">{p.photographer}</a> ·{" "}
                  <a href={p.sourceUrl} rel="noopener">Photo page</a> ·{" "}
                  <a href={providerHome(p.source)} rel="noopener">{providerName(p.source)}</a>
                </p>
                <p className="small muted" style={{ marginTop: 6 }}>
                  {p.licenseUrl ? <a href={p.licenseUrl} rel="noopener">{p.licenseText}</a> : p.licenseText}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
