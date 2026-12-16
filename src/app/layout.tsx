import type { Metadata, Viewport } from "next";
import { DM_Mono, Figtree, Instrument_Serif } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PILLARS, SITE_NAME, SITE_URL } from "@/lib/site";
import { Suspense } from "react";
import { connection } from "next/server";
import { GoogleAnalytics } from "@/components/GoogleAnalytics";
import { getLinkGate } from "@/lib/link-gate.server";
import { computeLinkGate, isNavLinked } from "@/lib/link-gate";
import { gaMeasurementId } from "@/lib/ga";
import { isRecipesHubIndexable } from "@/lib/recipes";
import "./globals.css";
import { EntryUrlRecorder } from "@/components/ScrollTopOnNavigate";

const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const sans = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
const mono = DM_Mono({ variable: "--font-dm-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GetOutdoorKitchen: build an outdoor kitchen, cook outside",
    template: `%s · ${SITE_NAME}`,
  },
  description:
    "Design an outdoor kitchen, see what it could cost, find builders near you, then cook under the open sky with recipes for every kind of fire.",
  applicationName: SITE_NAME,
  // No canonical and no og:url here: Next.js merges root metadata into every page,
  // including the 404 page, so a root default would canonicalize other pages to home.
  // Each page sets its own through pageMetadata() in src/lib/seo.ts.
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#F7F1E8",
};

// The header and footer link to sections based on the database (which cities are indexable). They are
// rendered per request (after connection()), so a deploy, whose build has no database, never bakes in a
// header or footer without the city links. The fallback header has no city links. Recipes stay in the
// header even while /recipes is noindex.
async function SiteHeader() {
  await connection();
  const gate = await getLinkGate();
  const pillars = PILLARS.filter((p) => isNavLinked(gate, p.href));
  return <Header pillars={pillars} findBuilder={gate.contractors} />;
}

function BuildHeader() {
  const gate = computeLinkGate({ indexableCities: 0, recipesHubIndexable: isRecipesHubIndexable() });
  return <Header pillars={PILLARS.filter((p) => isNavLinked(gate, p.href))} findBuilder={false} />;
}

async function SiteFooter() {
  await connection();
  return <Footer />;
}

// Read after connection() so the id is taken at request time and the rest of the layout can still prerender.
// An unset, off, or invalid GA_MEASUREMENT_ID renders nothing.
async function SiteAnalytics() {
  await connection();
  const measurementId = gaMeasurementId();
  if (!measurementId) return null;
  return <GoogleAnalytics measurementId={measurementId} />;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={serif.variable + " " + sans.variable + " " + mono.variable}>
      <body>
        <EntryUrlRecorder />
        <Suspense fallback={<BuildHeader />}>
          <SiteHeader />
        </Suspense>
        <main id="main">{children}</main>
        <Suspense fallback={null}>
          <SiteFooter />
        </Suspense>
        <Suspense fallback={null}>
          <SiteAnalytics />
        </Suspense>
      </body>
    </html>
  );
}
