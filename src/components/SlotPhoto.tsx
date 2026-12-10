import Image from "next/image";
import type { ReactNode } from "react";
import { Icon } from "@/components/Icon";
import { Photo } from "@/components/Photo";
import type { IconName } from "@/lib/icons";
import type { PhotoKey } from "@/lib/photos";
import { photoForSlot, providerHome, providerName, sizedSrc, type DbPhoto } from "@/lib/db-photos";

/** Credit in the mock's format, "Name / Provider", both linked (UTM links for Unsplash). */
export function DbCredit({ p, left = false }: { p: DbPhoto; left?: boolean }) {
  return (
    <span className={"credit" + (left ? " left" : "")}>
      <a href={p.photographerUrl} rel="noopener">{p.photographer}</a>
      <span aria-hidden="true">/</span>
      <a href={p.source === "unsplash" ? providerHome(p.source) : p.sourceUrl} rel="noopener">{providerName(p.source)}</a>
    </span>
  );
}

/** Renders an approved DB photo, as a .ph block with its credit. */
export function DbPhotoBlock({ p, alt, className = "", sizes, priority = false, children }: { p: DbPhoto; alt: string; className?: string; sizes: string; priority?: boolean; children?: ReactNode }) {
  return (
    <div className={("ph scrim " + className).trim()}>
      {p.source === "pixabay" ? (
        <Image src={p.src} alt={alt} fill sizes={sizes} priority={priority} />
      ) : (
        // Unsplash and Pexels images are hotlinked from their CDNs, as their API terms require or allow.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={sizedSrc(p, 1200)}
          srcSet={[480, 800, 1200, 1800].map((w) => sizedSrc(p, w) + " " + w + "w").join(", ")}
          sizes={sizes}
          alt={alt}
          loading={priority ? "eager" : "lazy"}
          decoding="async"
        />
      )}
      <DbCredit p={p} />
      {children}
    </div>
  );
}

/**
 * Photo for a slot: an approved database photo if one is live, else a self-hosted licensed photo
 * (src/lib/photos.ts), else a labeled illustration placeholder. Never an unlicensed image.
 */
export async function SlotPhoto({
  slot,
  fallback,
  alt,
  className = "",
  sizes = "(max-width: 760px) 100vw, 33vw",
  priority = false,
  placeholderIcon = "idea",
  placeholderLabel,
  style,
  children,
}: {
  slot: string;
  fallback: PhotoKey | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  placeholderIcon?: IconName;
  placeholderLabel?: string;
  style?: React.CSSProperties;
  children?: ReactNode;
}) {
  const p = await photoForSlot(slot);
  if (p) return <DbPhotoBlock p={p} alt={p.alt || alt} className={className} sizes={sizes} priority={priority}>{children}</DbPhotoBlock>;
  if (fallback) return <Photo k={fallback} alt={alt} className={className} sizes={sizes} priority={priority}>{children}</Photo>;
  return (
    <div className={("ph illus " + className).trim()} style={style} role="img" aria-label={alt}>
      <Icon name={placeholderIcon} />
      <em>Photo coming soon<br />{placeholderLabel ?? alt}</em>
      {children}
    </div>
  );
}
