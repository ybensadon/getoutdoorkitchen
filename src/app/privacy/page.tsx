import Link from "next/link";
import type { Metadata } from "next";
import "@/components/coming-soon.css";
import { pageMetadata } from "@/lib/seo";
import { breadcrumbJsonLd, jsonLdScript } from "@/lib/seo";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy",
  description: "How GetOutdoorKitchen handles your data: no accounts, no lead forms and no email walls. You contact builders directly.",
});

export default function Privacy() {
  return (
    <div className="pg-soon">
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
              <p className="lede">There are no accounts, no lead forms and no email walls on this site. You contact builders directly, and we never collect, sell or pass on your contact details.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <div className="g g3">
            <div className="soon-card"><h3>What we store</h3><p>Our hosting provider keeps standard server logs (such as IP address, browser and the page requested) to run and secure the site.</p></div>
            <div className="soon-card"><h3>On your device</h3><p>Saved ideas, recipes and estimates, when those features arrive, stay in your browser&apos;s local storage.</p></div>
            <div className="soon-card"><h3>Changes</h3><p>If we add analytics or anything else that handles personal data, we will update this page. Last updated December 2026.</p></div>
          </div>
        </div>
      </section>
    </div>
  );
}
