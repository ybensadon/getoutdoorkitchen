import type { Metadata, Viewport } from "next";
import { DM_Mono, Figtree, Instrument_Serif } from "next/font/google";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "./globals.css";

const serif = Instrument_Serif({ variable: "--font-instrument-serif", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });
const sans = Figtree({ variable: "--font-figtree", subsets: ["latin"], display: "swap" });
const mono = DM_Mono({ variable: "--font-dm-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "GetOutdoorKitchen: build an outdoor kitchen, price it, cook outside",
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable} ${mono.variable}`}>
      <body>
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
