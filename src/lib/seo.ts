import type { Metadata } from "next";
import { SITE_NAME } from "./site";

/**
 * Per-page metadata. The root layout sets no canonical and no og:url, so every page
 * must pass its own path here. Pages that forget get no canonical rather than the
 * homepage canonical.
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
  image?: string;
  absoluteTitle?: boolean;
}): Metadata {
  const ogTitle = absoluteTitle ? title : `${title} · ${SITE_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    ...(description ? { description } : {}),
    alternates: { canonical: path },
    openGraph: {
      type: ogType,
      url: path,
      title: ogTitle,
      ...(description ? { description } : {}),
      ...(image ? { images: [{ url: image }] } : {}),
    },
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

export function jsonLdScript(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
