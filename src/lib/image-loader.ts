import manifest from "./photo-variants.json";
import { variantSrc, type VariantManifest } from "./photo-variant-src";

/**
 * next/image loader (see images.loaderFile in next.config.ts). Photos in public/photos are pre-sized at build time
 * (scripts/build-photo-variants.mjs), so the server never resizes anything: each srcset width maps to the
 * smallest stored copy that is at least that wide.
 */
export default function photoLoader({ src, width }: { src: string; width: number; quality?: number }): string {
  return variantSrc(src, width, manifest as VariantManifest);
}
