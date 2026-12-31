import type { Metadata } from "next";
import { SITE_NAME } from "./site";

export type OgImage = { url: string; width?: number; height?: number; alt?: string };

/**
 * Per-page metadata. The root layout sets no canonical and no og:url, so every page
 * must pass its own path here. Pages that forget get no canonical rather than the
 * homepage canonical.
 *
 * `image` becomes og:image and twitter:image (relative paths resolve against metadataBase).
 */
export function pageMetadata({
  path,
  title,
  description,
  index = true,
  ogType = "website",
  image,
  absoluteTitle = false,
}: {
  path: string;
  title: string;
  description?: string;
  index?: boolean;
  ogType?: "website" | "article";
  image?: string | OgImage;
  absoluteTitle?: boolean;
}): Metadata {
  const ogTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  const img: OgImage | undefined = typeof image === "string" ? { url: image } : image;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: ogType,
      url: path,
      title: ogTitle,
      ...(description ? { description } : {}),
      ...(img ? { images: [img] } : {}),
    },
    ...(img ? { twitter: { card: "summary_large_image" as const, title: ogTitle, ...(description ? { description } : {}), images: [img.url] } } : {}),
    ...(index ? {} : { robots: { index: false, follow: true } }),
  };
}

export type Crumb = { name: string; path?: string };

/** BreadcrumbList JSON-LD. The last crumb (current page) may omit `path`. */
export function breadcrumbJsonLd(siteUrl: string, crumbs: Crumb[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      ...(c.path ? { item: `${siteUrl}${c.path === "/" ? "/" : c.path}` } : {}),
    })),
  };
}

/** Brand logo for structured data: 512x512 PNG of the site mark (public/logo-512.png, made from src/app/icon.svg). */
export const LOGO_PATH = "/logo-512.png";

/** schema.org Organization used as publisher (and author) with its logo, for Article and Recipe markup. */
export function publisherJsonLd(siteUrl: string) {
  return {
    "@type": "Organization",
    name: SITE_NAME,
    url: siteUrl,
    logo: { "@type": "ImageObject", url: siteUrl + LOGO_PATH, width: 512, height: 512 },
  };
}

export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

/** WebPage JSON-LD. datePublished is included only when a real first-publish date is stored. dateModified is left out unless the page already had one. */
export function webPageJsonLd({
  siteUrl,
  path,
  name,
  description,
  datePublished,
  dateModified,
}: {
  siteUrl: string;
  path: string;
  name: string;
  description?: string;
  datePublished?: string | null;
  dateModified?: string | null;
}) {
  const published = datePublished && /^\d{4}-\d{2}-\d{2}$/.test(datePublished) ? datePublished : null;
  const modified = dateModified && /^\d{4}-\d{2}-\d{2}$/.test(dateModified) ? dateModified : null;
  return {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    ...(description ? { description } : {}),
    url: `${siteUrl}${path === "/" ? "/" : path}`,
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
  };
}

/**
 * Article JSON-LD with the same shape as the guide pages: headline, description, dateModified (only when a real
 * date is known), author and publisher (the site Organization with its logo), and mainEntityOfPage.
 * datePublished is left out unless a real publish date is stored for the page.
 */
export function articleJsonLd({
  siteUrl,
  path,
  headline,
  description,
  dateModified,
  datePublished,
  image,
}: {
  siteUrl: string;
  path: string;
  headline: string;
  description?: string;
  dateModified?: string | Date | null;
  datePublished?: string | null;
  image?: string[];
}) {
  const day = (d: string | Date | null | undefined): string | null => {
    if (!d) return null;
    if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) return d;
    const t = d instanceof Date ? d : new Date(d);
    return Number.isNaN(t.getTime()) ? null : t.toISOString().slice(0, 10);
  };
  const modified = day(dateModified);
  const published = day(datePublished);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline,
    ...(description ? { description } : {}),
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    ...(image && image.length ? { image } : {}),
    author: publisherJsonLd(siteUrl),
    publisher: publisherJsonLd(siteUrl),
    mainEntityOfPage: `${siteUrl}${path}`,
  };
}
