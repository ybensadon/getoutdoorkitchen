import type { ComponentType, ReactNode } from "react";
import type { GuideBodyProps } from "./guide-links";
import { LAYOUT_TOC, LayoutGuideBody } from "./LayoutGuide";
import { COUNTERTOP_TOC, CountertopGuideBody } from "./outdoor-kitchen-countertop-materials";
import { DECK_TOC, DeckGuideBody } from "./outdoor-kitchen-on-a-deck";
import { DIMENSIONS_TOC, DimensionsGuideBody } from "./outdoor-kitchen-counter-height-and-depth";
import { WOOD_FIRED_TOC, WoodFiredGuideBody } from "./wood-fired-outdoor-kitchen";
import type { PhotoKey } from "@/lib/photos";

export type TocItem = { id: string; label: string };

export type GuideBody = {
  /** Small label above the H1, e.g. "Guide · Planning". */
  eyebrow: string;
  h1: ReactNode;
  lede: string;
  /** Short label for the last breadcrumb. */
  crumbLabel: string;
  readTime: string;
  level: string;
  photo: PhotoKey;
  photoAlt: string;
  toc: TocItem[];
  Body: ComponentType<GuideBodyProps>;
};

/** Per-guide content. Keys must match GUIDE_BODY_SLUGS in src/content/guides.ts. */
export const GUIDE_BODIES: Record<string, GuideBody> = {
  "planning-your-outdoor-kitchen-layout": {
    eyebrow: "Guide · Planning",
    h1: (
      <>
        Planning your outdoor kitchen <i>layout.</i>
      </>
    ),
    lede: "Where the fire goes, where the food lands, what is stored where, and how guests move around it. Get this right and every cook feels easy.",
    crumbLabel: "Layout",
    readTime: "7 minutes",
    level: "Beginner",
    photo: "ok_island",
    photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill under a reed roof",
    toc: LAYOUT_TOC,
    Body: LayoutGuideBody,
  },
  "outdoor-kitchen-countertop-materials": {
    eyebrow: "Guide · Materials",
    h1: (
      <>
        Outdoor kitchen countertop materials, <i>by climate.</i>
      </>
    ),
    lede: "Sun, freezing winters and salt air each favor a different surface. Here is how granite, porcelain and sintered stone, concrete, tile and stainless compare, and what to ask before you consider quartz.",
    crumbLabel: "Countertop materials",
    readTime: "8 minutes",
    level: "Beginner",
    photo: "ok_steel",
    photoAlt: "Stainless steel built-in grill and drawers in a stone-topped outdoor kitchen island beside a house",
    toc: COUNTERTOP_TOC,
    Body: CountertopGuideBody,
  },
  "outdoor-kitchen-on-a-deck": {
    eyebrow: "Guide · Planning",
    h1: (
      <>
        Can you build an outdoor kitchen on a <i>deck?</i>
      </>
    ),
    lede: "Yes, if the deck framing is confirmed for the weight and the grill is installed to its manual. Here is what to check on load, surfaces, gas, power and permits.",
    crumbLabel: "Kitchen on a deck",
    readTime: "7 minutes",
    level: "Beginner",
    photo: "ok_pool",
    photoAlt: "Outdoor kitchen with a stone counter and gas hob beside a timber deck and pool",
    toc: DECK_TOC,
    Body: DeckGuideBody,
  },
  "outdoor-kitchen-counter-height-and-depth": {
    eyebrow: "Guide · Planning",
    h1: (
      <>
        Outdoor kitchen counter height, depth and <i>dimensions.</i>
      </>
    ),
    lede: "Cabinet makers publish their sizes, grill makers publish their cut-outs, and NKBA publishes seating and aisle clearances. Here are the numbers, each with its source.",
    crumbLabel: "Counter dimensions",
    readTime: "7 minutes",
    level: "Beginner",
    photo: "ok_bar",
    photoAlt: "Outdoor kitchen with a bar counter and two wooden stools",
    toc: DIMENSIONS_TOC,
    Body: DimensionsGuideBody,
  },
  "wood-fired-outdoor-kitchen": {
    eyebrow: "Guide · Planning",
    h1: (
      <>
        Planning a wood-fired outdoor <i>kitchen.</i>
      </>
    ),
    lede: "A pizza oven, a parrilla or a smoker changes the plan: the manual sets the clearances, the base and enclosure must not burn, and the smoke needs somewhere to go. Here is what two oven makers require, with sources.",
    crumbLabel: "Wood-fired kitchen",
    readTime: "9 minutes",
    level: "Intermediate",
    photo: "pizza_oven",
    photoAlt: "Pizza baking in a wood-fired oven",
    toc: WOOD_FIRED_TOC,
    Body: WoodFiredGuideBody,
  },
};

