import Image from "next/image";
import type { ReactNode } from "react";
import { PHOTOS, photographerUrl, unsplashUrl, type PhotoKey } from "@/lib/photos";

/** Attribution line in the mock's format: "Name / Unsplash", both linked with UTM params. */
export function Credit({ k, left = false }: { k: PhotoKey; left?: boolean }) {
  const p = PHOTOS[k];
  return (
    <span className={`credit${left ? " left" : ""}`}>
      <a href={photographerUrl(p)} rel="noopener">{p.photographer}</a>
      <span aria-hidden="true">/</span>
      <a href={unsplashUrl} rel="noopener">Unsplash</a>
    </span>
  );
}

/** A licensed photo block (.ph) with its credit. Only photos in PHOTOS can render. */
export function Photo({
  k,
  alt,
  pos,
  className = "",
  priority = false,
  sizes = "(max-width: 760px) 100vw, 33vw",
  creditLeft = false,
  children,
}: {
  k: PhotoKey;
  alt: string;
  pos?: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
  creditLeft?: boolean;
  children?: ReactNode;
}) {
  const p = PHOTOS[k];
  return (
    <div className={`ph scrim ${className}`.trim()}>
      <Image src={p.src} alt={alt} fill sizes={sizes} priority={priority} style={pos ? { objectPosition: pos } : undefined} />
      <Credit k={k} left={creditLeft} />
      {children}
    </div>
  );
}
