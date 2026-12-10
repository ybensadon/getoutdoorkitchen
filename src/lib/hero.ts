// Home hero rotation: five licensed Unsplash photos from the design handoff
// (getoutdoorkitchen-mocks/home.html, PLACEHOLDERS.md "Home hero rotation").
// Photographer, title and photo page come from PHOTOS in src/lib/photos.ts, so the credit on each
// slide always matches the credits page. Files are self-hosted AVIF copies (never hotlinked).
// Slide 1 is the only one preloaded; the rest are added to the page after it has loaded.

import { PHOTOS, photographerUrl, unsplashUrl, type PhotoKey } from "@/lib/photos";

export interface HeroSlideData {
  src: string;
  width: number;
  height: number;
  alt: string;
  /** CSS object-position for the crop. */
  pos: string;
  /** Short label for the slide dot's accessible name. */
  label: string;
  photographer: string;
  photographerUrl: string;
  unsplashUrl: string;
}

const SLIDES: { k: PhotoKey; src: string; width: number; height: number; alt: string; pos: string; label: string }[] = [
  { k: "ok_pool", src: "/photos/hero-ok-pool.avif", width: 1800, height: 1013, alt: "Covered outdoor kitchen with a gas cooktop in the counter, beside a pool", pos: "62% 55%", label: "covered kitchen by the pool" },
  { k: "ok_steel", src: "/photos/hero-ok-steel.avif", width: 1800, height: 1201, alt: "Stainless steel built-in grill with cabinets in a backyard outdoor kitchen", pos: "62% 50%", label: "built-in stainless grill" },
  { k: "ok_covered", src: "/photos/ok-covered.avif", width: 1800, height: 1201, alt: "Covered patio with a built-in grill island under a timber pavilion roof", pos: "72% 55%", label: "covered patio grill island" },
  { k: "ok_island", src: "/photos/ok-island.avif", width: 1600, height: 2000, alt: "Covered outdoor kitchen with a long island and woven bar stools under a reed roof", pos: "60% 48%", label: "outdoor kitchen island and bar stools" },
  { k: "ok_bar", src: "/photos/hero-ok-bar.avif", width: 1800, height: 2400, alt: "White outdoor kitchen bar with wooden stools under a slatted pergola", pos: "55% 55%", label: "white outdoor kitchen bar" },
];

export const HERO_SLIDES: HeroSlideData[] = SLIDES.map(({ k, label, ...s }) => {
  const p = PHOTOS[k];
  return { ...s, label, photographer: p.photographer, photographerUrl: photographerUrl(p), unsplashUrl };
});
