import type { ComponentType, ReactNode } from "react";
import { LAYOUT_TOC, LayoutGuideBody } from "./LayoutGuide";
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
  Body: ComponentType;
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
    lede: "Where the fire goes, where the food lands, and how guests move around it. Get this right and every cook feels easy.",
    crumbLabel: "Layout",
    readTime: "5 minutes",
    level: "Beginner",
    photo: "ok_island",
    photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill under a reed roof",
    toc: LAYOUT_TOC,
    Body: LayoutGuideBody,
  },
};
