/**
 * Picks the self-hosted size variant of a photo for a requested width. Pure on purpose (no imports), so tests
 * can call it. The manifest is written by scripts/build-photo-variants.mjs: { "/photos/x.avif": { width, variants } }.
 * Anything not in the manifest (for example the /photo-assets/{id} route) is returned untouched.
 */
export type VariantManifest = Record<string, { width: number; variants: number[] }>;

export function variantSrc(src: string, width: number, manifest: VariantManifest): string {
  const entry = manifest[src];
  if (!entry) return src;
  const v = [...entry.variants].sort((a, b) => a - b).find((w) => w >= width);
  if (!v) return src; // the original is the largest copy
  return src.replace(/\.(avif|jpg)$/, "-" + v + ".$1");
}
