import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";

/**
 * Approved photos from the database (the photos job approves licensed, credited photos by rule; an admin
 * can hide one). A photo is "live" only once
 * its provider's terms are met: Unsplash after the download endpoint was fired (we hotlink their
 * URL), Pixabay once our own copy is stored (no hotlinking), Pexels once approved (hotlink allowed).
 */
export type DbPhoto = {
  id: string;
  source: "unsplash" | "pixabay" | "pexels" | "own";
  slot: string | null;
  src: string; // what to render: provider URL (Unsplash/Pexels) or our /photo-assets/{id} route (Pixabay)
  width: number;
  height: number;
  alt: string | null;
  photographer: string;
  photographerUrl: string;
  sourceUrl: string;
  licenseText: string;
  licenseUrl: string | null;
};

const PROVIDER_HOME: Record<string, string> = {
  unsplash: "https://unsplash.com/?utm_source=getoutdoorkitchen&utm_medium=referral",
  pixabay: "https://pixabay.com/",
  pexels: "https://www.pexels.com/",
};
export const providerHome = (s: string) => PROVIDER_HOME[s] ?? "/";
export const providerName = (s: string) => ({ unsplash: "Unsplash", pixabay: "Pixabay", pexels: "Pexels" })[s] ?? s;

/** Width-specific URL for hotlinked providers (they resize on their CDN). */
export function sizedSrc(p: Pick<DbPhoto, "source" | "src">, w: number): string {
  if (p.source === "unsplash") return p.src + (p.src.includes("?") ? "&" : "?") + "w=" + w + "&q=75&fm=jpg&fit=max";
  if (p.source === "pexels") return p.src + (p.src.includes("?") ? "&" : "?") + "auto=compress&cs=tinysrgb&w=" + w;
  return p.src;
}

async function liveApproved(where: { slot?: string }): Promise<DbPhoto[]> {
  const prisma = db();
  if (!prisma) return [];
  try {
    const rows = await prisma.photo.findMany({
      where: { ...where, approvedAt: { not: null }, rejectedAt: null },
      orderBy: { approvedAt: "desc" },
      select: {
        id: true, source: true, slot: true, url: true, width: true, height: true, alt: true, photographer: true,
        photographerUrl: true, sourceUrl: true, licenseText: true, licenseUrl: true, downloadTrackedAt: true,
        asset: { select: { photoId: true, width: true, height: true } },
      },
    });
    return rows
      .filter((r) => (r.source === "unsplash" ? !!r.downloadTrackedAt : r.source === "pixabay" ? !!r.asset : r.source === "pexels"))
      .map((r) => ({
        id: r.id,
        source: r.source,
        slot: r.slot,
        src: r.source === "pixabay" ? "/photo-assets/" + r.id : r.url,
        width: (r.source === "pixabay" ? r.asset?.width : null) ?? r.width,
        height: (r.source === "pixabay" ? r.asset?.height : null) ?? r.height,
        alt: r.alt,
        photographer: r.photographer,
        photographerUrl: r.photographerUrl,
        sourceUrl: r.sourceUrl,
        licenseText: r.licenseText,
        licenseUrl: r.licenseUrl,
      }));
  } catch (err) {
    console.error("[photos] database read failed:", (err as Error).message);
    return [];
  }
}

/** The live approved photo for a slot, e.g. "recipe:wood-fired-margherita", or null. */
export async function photoForSlot(slot: string): Promise<DbPhoto | null> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86_400 });
  cacheTag("photos");
  return (await liveApproved({ slot }))[0] ?? null;
}

/** Every live approved photo (photo credits page). */
export async function allLivePhotos(): Promise<DbPhoto[]> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86_400 });
  cacheTag("photos");
  return liveApproved({});
}
