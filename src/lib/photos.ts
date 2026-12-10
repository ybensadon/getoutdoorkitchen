// Licensed photos used on the site. Every entry is an Unsplash photo under the
// Unsplash License (https://unsplash.com/license): free for commercial use, credit given.
// License status was checked on each photo page on 2026-12-09 by the design team
// (free: true, Unsplash+: false; see getoutdoorkitchen-mocks/tools/verified*.json).
// Files are self-hosted copies, resized from the mock's img/ folder. Never hotlink.
// Only photos listed here may render, and every render shows the credit.

export type PhotoKey = "hero" | "ok_pool" | "ok_island" | "ok_pergola" | "ok_steel" | "pizza_oven" | "pizza_paddle" | "brisket" | "asado_fire" | "shawarma_wrap" | "ok_bar" | "ok_dining" | "ok_fireplace" | "ok_plants" | "grill_veg" | "ok_glass" | "grill_garden" | "ok_covered";

export interface LicensedPhoto {
  src: string;
  width: number;
  height: number;
  title: string;
  photographer: string;
  handle: string;
  sourceUrl: string;
  source: "unsplash";
  license: "Unsplash License";
  licenseUrl: string;
  checkedOn: string;
}

const LICENSE = {
  source: "unsplash",
  license: "Unsplash License",
  licenseUrl: "https://unsplash.com/license",
  checkedOn: "2026-12-09",
} as const;

export const PHOTOS: Record<PhotoKey, LicensedPhoto> = {
  hero: { ...LICENSE, src: "/photos/hero.avif", width: 1600, height: 2000, title: "Brown wooden table with chairs and trees", photographer: "Rawness Grow", handle: "rawness_grow_biza", sourceUrl: "https://unsplash.com/photos/brown-wooden-table-with-chairs-and-trees-_okIzHheWus" },
  ok_pool: { ...LICENSE, src: "/photos/ok-pool.jpg", width: 1100, height: 619, title: "Modern outdoor kitchen and pool area", photographer: "Alef Morais", handle: "alef_visuals", sourceUrl: "https://unsplash.com/photos/modern-outdoor-kitchen-and-pool-area-YTnLXCH0jWw" },
  ok_island: { ...LICENSE, src: "/photos/ok-island.avif", width: 1600, height: 2000, title: "Modern outdoor kitchen with island and bar stools", photographer: "Alef Morais", handle: "alef_visuals", sourceUrl: "https://unsplash.com/photos/modern-outdoor-kitchen-with-island-and-bar-stools-aUsRyb_gPTI" },
  ok_pergola: { ...LICENSE, src: "/photos/ok-pergola.jpg", width: 1100, height: 733, title: "A wooden bench sitting under a wooden pergoline", photographer: "Rafael Hoyos Weht", handle: "rhweht", sourceUrl: "https://unsplash.com/photos/a-wooden-bench-sitting-under-a-wooden-pergoline-mNgxr1qMDxI" },
  ok_steel: { ...LICENSE, src: "/photos/ok-steel.jpg", width: 1100, height: 734, title: "Stainless steel outdoor grill with built-in cabinets", photographer: "Kyle Ledyard", handle: "rosewooddecks", sourceUrl: "https://unsplash.com/photos/stainless-steel-outdoor-grill-with-built-in-cabinets-giUVzB5_QVY" },
  pizza_oven: { ...LICENSE, src: "/photos/pizza-oven.jpg", width: 1100, height: 733, title: "Pizza baking in wood-fired oven", photographer: "Fabrizio Pullara", handle: "fabrizio_photopf", sourceUrl: "https://unsplash.com/photos/pizza-baking-in-wood-fired-oven-vHRFraV4U00" },
  pizza_paddle: { ...LICENSE, src: "/photos/pizza-paddle.jpg", width: 1100, height: 735, title: "Pizza on brown wooden table", photographer: "Nik Owens", handle: "nik_owens", sourceUrl: "https://unsplash.com/photos/pizza-on-brown-wooden-table-40OJLYVWeeM" },
  brisket: { ...LICENSE, src: "/photos/brisket.jpg", width: 1100, height: 1540, title: "Sliced smoked brisket on pink butcher paper", photographer: "Kris Tian", handle: "kris_tian", sourceUrl: "https://unsplash.com/photos/sliced-smoked-brisket-on-pink-butcher-paper-APGihs2AsjQ" },
  asado_fire: { ...LICENSE, src: "/photos/asado-fire.jpg", width: 1100, height: 733, title: "A fire pit with logs and a fire pit", photographer: "Diego Rodriguez", handle: "diegorz_fotos", sourceUrl: "https://unsplash.com/photos/a-fire-pit-with-logs-and-a-fire-pit-ti2NzyxyRxE" },
  shawarma_wrap: { ...LICENSE, src: "/photos/shawarma-wrap.jpg", width: 1100, height: 733, title: "A cut in half sandwich sitting on top of a cutting board", photographer: "Bayuaji Abiyu", handle: "bayuajiabiyu", sourceUrl: "https://unsplash.com/photos/a-cut-in-half-sandwich-sitting-on-top-of-a-cutting-board-xq04aTV-LVk" },
  ok_bar: { ...LICENSE, src: "/photos/ok-bar.jpg", width: 1100, height: 1467, title: "An outdoor kitchen with a bar and stools", photographer: "Jubéo Hernandez", handle: "youbeyo", sourceUrl: "https://unsplash.com/photos/an-outdoor-kitchen-with-a-bar-and-stools-GimvAIWWmlI" },
  ok_dining: { ...LICENSE, src: "/photos/ok-dining.jpg", width: 1100, height: 825, title: "An outdoor dining area with tables and chairs", photographer: "Datingscout", handle: "datingscout", sourceUrl: "https://unsplash.com/photos/an-outdoor-dining-area-with-tables-and-chairs-9S_9IVeEzrU" },
  ok_fireplace: { ...LICENSE, src: "/photos/ok-fireplace.jpg", width: 1100, height: 1649, title: "Stone outdoor fireplace with brick chimney", photographer: "David Ohayon", handle: "davidohayon_", sourceUrl: "https://unsplash.com/photos/stone-outdoor-fireplace-with-brick-chimney-FRcAGuHD6uI" },
  ok_plants: { ...LICENSE, src: "/photos/ok-plants.jpg", width: 1100, height: 733, title: "A grill outside with plants in the back", photographer: "little plant", handle: "little_plant", sourceUrl: "https://unsplash.com/photos/a-grill-outside-with-plants-in-the-back-_iqtG29jKvQ" },
  grill_veg: { ...LICENSE, src: "/photos/grill-veg.jpg", width: 1100, height: 734, title: "A person is cooking food on a grill", photographer: "Jeremy Bishop", handle: "jeremybishop", sourceUrl: "https://unsplash.com/photos/a-person-is-cooking-food-on-a-grill-ifyCg2yVOSk" },
  ok_glass: { ...LICENSE, src: "/photos/ok-glass.jpg", width: 1100, height: 735, title: "Clear drinking glass on brown wooden table", photographer: "luana niemann", handle: "luana_niemann", sourceUrl: "https://unsplash.com/photos/clear-drinking-glass-on-brown-wooden-table-JKEu3R4RCkk" },
  grill_garden: { ...LICENSE, src: "/photos/grill-garden.avif", width: 1600, height: 2400, title: "Fire burning under a grill grate in a green yard", photographer: "zeliha turk", handle: "zaliha", sourceUrl: "https://unsplash.com/photos/fire-burning-under-a-grill-grate-in-a-green-yard--Cm583Ww2vo" },
  ok_covered: { ...LICENSE, src: "/photos/ok-covered.avif", width: 1800, height: 1201, title: "A covered patio with a grill and a table", photographer: "Brian Wangenheim", handle: "brianwangenheim", sourceUrl: "https://unsplash.com/photos/a-covered-patio-with-a-grill-and-a-table-YcPm9Z9b2m0" },
};

export const UTM = "utm_source=getoutdoorkitchen&utm_medium=referral";
export const photographerUrl = (p: LicensedPhoto) => `https://unsplash.com/@${p.handle}?${UTM}`;
export const unsplashUrl = `https://unsplash.com/?${UTM}`;
