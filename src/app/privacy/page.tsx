import Link from "next/link";
import type { Metadata } from "next";
import "@/components/coming-soon.css";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";
import { CreatedDate } from "@/components/CreatedDate";
import { PAGE_PUBLISHED } from "@/content/page-dates";
import { webPageJsonLd } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy",
  description: "How GetOutdoorKitchen handles your data: no accounts, no lead forms and no email walls. Google Analytics measures visits and pages viewed. You contact builders directly.",
});

export default function Privacy() {
  return (
    <div className="pg-soon">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(webPageJsonLd({ siteUrl: SITE_URL, path: "/privacy", name: "Privacy", datePublished: PAGE_PUBLISHED["/privacy"] }))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, [{ name: "Home", path: "/" }, { name: "Privacy", path: "/privacy" }]))} />

      <section className="soon-top">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb"><Link href="/">Home</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><span>Privacy</span></span>
          </nav>
          <div className="soon-head">
            <div className="t">
              <p className="eyebrow">Privacy</p>
              <h1 className="h1">Your details stay <i>yours.</i></h1>
              <CreatedDate date={PAGE_PUBLISHED["/privacy"]} />
              <p className="lede">There are no accounts, no lead forms and no email walls on this site. You contact builders directly, and we never collect, sell or pass on your contact details.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <div className="g g3">
            <div className="soon-card"><h3>What we store</h3><p>Our hosting provider keeps standard server logs (such as the connection address, browser and the page requested) to run and secure the site.</p></div>
            <div className="soon-card"><h3>Builders near you</h3><p>To show the closest city lists, we look up your approximate city from the connection address of your visit in a database file on our own server (<a href="https://db-ip.com" rel="noopener">DB-IP</a> City Lite). This lookup doesn&apos;t store or log the address or its result. If no list covers your city yet, we count a request for that city (city name and state only, nothing about you). &quot;Use my location&quot; asks your browser only when you tap it, and the rounded location is used once and not stored.</p></div>
            <div className="soon-card"><h3>On your device</h3><p>Saved ideas, recipes and estimates, when those features arrive, stay in your browser&apos;s local storage.</p></div>
            <div className="soon-card"><h3>Analytics</h3><p>Google Analytics measures visits and pages viewed. It loads on every page of the live site, sets cookies in your browser, and sends those page views to Google.</p></div>
            <div className="soon-card"><h3>Changes</h3><p>If we change how this site handles personal data, we will update this page.</p></div>
          </div>
        </div>
      </section>
    </div>
  );
}
