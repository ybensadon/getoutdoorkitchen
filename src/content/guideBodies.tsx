import type { ComponentType, ReactNode } from "react";
import type { GuideBodyProps } from "./guide-links";
import { LAYOUT_TOC, LayoutGuideBody } from "./LayoutGuide";
import { COUNTERTOP_TOC, CountertopGuideBody } from "./outdoor-kitchen-countertop-materials";
import { DECK_TOC, DeckGuideBody } from "./outdoor-kitchen-on-a-deck";
import { DIMENSIONS_TOC, DimensionsGuideBody } from "./outdoor-kitchen-counter-height-and-depth";
import { WOOD_FIRED_TOC, WoodFiredGuideBody } from "./wood-fired-outdoor-kitchen";
import {
  CLEARANCE_TOC, ClearanceGuideBody, ELECTRICAL_TOC, ElectricalGuideBody, FIT_8_TOC, Fit8GuideBody, FIT_10_TOC, Fit10GuideBody,
  FIT_12_TOC, Fit12GuideBody, GAS_TOC, GasGuideBody, PLUMBING_TOC, PlumbingGuideBody,
} from "./batch-guides-1222";
import { FIT_14_TOC, Fit14GuideBody } from "./what-fits-in-a-14-ft-outdoor-kitchen";
import {
  FIT_16_TOC, Fit16GuideBody, FRAME_TOC, FrameGuideBody, FRIDGE_TOC, FridgeGuideBody, HOOD_TOC, HoodGuideBody,
  LSHAPE_TOC, LShapeGuideBody, PERMIT_TOC, PermitGuideBody, WINTER_TOC, WinterGuideBody,
} from "./batch-guides-1224";
import { U_SHAPE_TOC, UShapeGuideBody } from "./u-shaped-outdoor-kitchen-dimensions";
import {
  CABINET_TOC, CabinetGuideBody, CUT_TOC, CutGuideBody, FIT_6_TOC, Fit6GuideBody, FLOOR_TOC, FloorGuideBody,
  LIGHT_TOC, LightGuideBody, SPLASH_TOC, SplashGuideBody, STRAIGHT_TOC, StraightGuideBody,
} from "./batch-guides-1229";
import { GALLEY_TOC, GalleyGuideBody } from "./galley-outdoor-kitchen-dimensions";
import {
  CLIMATE_TOC, ClimateGuideBody, DIY_TOC, DiyGuideBody, KITS_TOC, KitsGuideBody, MAINT_TOC, MaintGuideBody,
  SIZE_TOC, SizeGuideBody, STUCCO_TOC, StuccoGuideBody, WORTH_TOC, WorthGuideBody,
} from "./batch-guides-1231";
import { SLOPE_TOC, SlopeGuideBody } from "./outdoor-kitchen-on-a-sloped-patio";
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
    readTime: "9 minutes",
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
  "what-fits-in-an-8-ft-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>What fits in an <i>8 ft</i> outdoor kitchen?</>, lede: "An 8 ft run is 96 in of counter. Here is what it holds, what crowds it, and what to check before you build.", crumbLabel: "8 ft kitchen", readTime: "5 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill in an outdoor kitchen island", toc: FIT_8_TOC, Body: Fit8GuideBody },
  "what-fits-in-a-10-ft-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>What fits in a <i>10 ft</i> outdoor kitchen?</>, lede: "A 10 ft run is 120 in of counter: room for a grill, cold storage, landing space and often bar seating. Here is how to add it up.", crumbLabel: "10 ft kitchen", readTime: "5 minutes", level: "Beginner", photo: "ok_bar", photoAlt: "Outdoor kitchen with a bar counter and wooden stools", toc: FIT_10_TOC, Body: Fit10GuideBody },
  "what-fits-in-a-12-ft-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>What fits in a <i>12 ft</i> outdoor kitchen?</>, lede: "A 12 ft run is 144 in of counter, straight or L-shaped. Here is what fits, how to split hot and cold zones, and the walkways to leave.", crumbLabel: "12 ft kitchen", readTime: "5 minutes", level: "Beginner", photo: "ok_island", photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill", toc: FIT_12_TOC, Body: Fit12GuideBody },
  "what-fits-in-a-14-ft-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>What fits in a <i>14 ft</i> outdoor kitchen?</>, lede: "A 14 ft run is 168 in of counter: room for a grill, a second cooker, a sink and a fridge, straight or L-shaped. Here is how to add it up.", crumbLabel: "14 ft kitchen", readTime: "5 minutes", level: "Beginner", photo: "ok_island", photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill", toc: FIT_14_TOC, Body: Fit14GuideBody },
  "outdoor-kitchen-distance-from-house-and-clearances": { eyebrow: "Guide · Planning", h1: <>Outdoor kitchen clearances and distance from your <i>house.</i></>, lede: "There is no single distance. NFPA, grill manuals and local code each have a say. Here is what they say, with sources.", crumbLabel: "Clearances", readTime: "6 minutes", level: "Beginner", photo: "ok_covered", photoAlt: "A covered patio with a grill and a table", toc: CLEARANCE_TOC, Body: ClearanceGuideBody },
  "outdoor-kitchen-electrical-requirements": { eyebrow: "Guide · Utilities", h1: <>Outdoor kitchen electrical and <i>GFCI</i> requirements.</>, lede: "Fridges, kegerators, TVs and lights all need power. Plan GFCI protection, outdoor BBQ wiring, wet-location outlets and underground burial depths before the island is finished.", crumbLabel: "Electrical", readTime: "8 minutes", level: "Beginner", photo: "ok_plants", photoAlt: "A grill outside with plants in the back", toc: ELECTRICAL_TOC, Body: ElectricalGuideBody },
  "outdoor-kitchen-plumbing-and-sink-guide": { eyebrow: "Guide · Utilities", h1: <>Outdoor kitchen plumbing, sinks and <i>drainage.</i></>, lede: "A sink needs water and somewhere for it to go. Here are three ways to handle it, from a full drain to no plumbing at all.", crumbLabel: "Plumbing and sinks", readTime: "5 minutes", level: "Beginner", photo: "ok_pool", photoAlt: "Outdoor kitchen with a stone counter beside a pool", toc: PLUMBING_TOC, Body: PlumbingGuideBody },
  "outdoor-kitchen-gas-line-and-fuel-guide": { eyebrow: "Guide · Utilities", h1: <>Outdoor kitchen gas line: natural gas vs <i>propane.</i></>, lede: "Choose the fuel, add up the appliances, plan vents and a shutoff, and know when a permit is needed.", crumbLabel: "Gas line", readTime: "5 minutes", level: "Beginner", photo: "grill_garden", photoAlt: "Fire burning under a grill grate in a green yard", toc: GAS_TOC, Body: GasGuideBody },
  "what-fits-in-a-16-ft-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>What fits in a <i>16 ft</i> outdoor kitchen?</>, lede: "A 16 ft run is 192 in of counter: room for a grill, a second cooker, a sink, a fridge and a trash pull-out, straight or L-shaped. Here is how to add it up.", crumbLabel: "16 ft kitchen", readTime: "5 minutes", level: "Beginner", photo: "ok_island", photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill", toc: FIT_16_TOC, Body: Fit16GuideBody },
  "l-shaped-outdoor-kitchen-dimensions": { eyebrow: "Guide · Planning", h1: <>L-shaped outdoor kitchen <i>dimensions.</i></>, lede: "Two legs, a shared corner and walkways around the open sides. Here is how 8x8, 10x8 and 12x8 ft L-shapes compare with a straight run.", crumbLabel: "L-shaped dimensions", readTime: "6 minutes", level: "Beginner", photo: "ok_bar", photoAlt: "Outdoor kitchen with a bar counter and wooden stools", toc: LSHAPE_TOC, Body: LShapeGuideBody },
  "u-shaped-outdoor-kitchen-dimensions": { eyebrow: "Guide · Planning", h1: <>U-shaped outdoor kitchen <i>dimensions.</i></>, lede: "Three runs, two corners and the gap between the legs. Here is how a U-shape's linear feet split, and when the aisle is wide enough to cook in.", crumbLabel: "U-shaped dimensions", readTime: "6 minutes", level: "Beginner", photo: "ok_pool", photoAlt: "U-shaped outdoor kitchen with bar seating beside a pool", toc: U_SHAPE_TOC, Body: UShapeGuideBody },
  "do-you-need-a-permit-for-an-outdoor-kitchen": { eyebrow: "Guide · Permits", h1: <>Do you need a permit for an outdoor <i>kitchen?</i></>, lede: "Gas, power, water, a roof and a property line each have a say. Here is the usual trigger list, and what often stays finish work.", crumbLabel: "Permits", readTime: "5 minutes", level: "Beginner", photo: "ok_covered", photoAlt: "A covered patio with a grill and a table", toc: PERMIT_TOC, Body: PermitGuideBody },
  "outdoor-kitchen-vent-hood-and-cover-guide": { eyebrow: "Guide · Planning", h1: <>Outdoor kitchen vent hoods and covered patio <i>clearances.</i></>, lede: "A cover traps smoke. Here is when a hood belongs on the plan, how to size it from the manuals, and what ducting and jackets change.", crumbLabel: "Vent hoods", readTime: "8 minutes", level: "Beginner", photo: "ok_covered", photoAlt: "A covered patio with a grill and a table", toc: HOOD_TOC, Body: HoodGuideBody },
  "outdoor-fridge-for-outdoor-kitchen": { eyebrow: "Guide · Utilities", h1: <>Outdoor kitchen refrigerators: ratings, sizing and <i>cut-outs.</i></>, lede: "An indoor mini-fridge is not built for a patio. Here is what an outdoor-rated fridge needs: a cut-out, venting, a GFCI circuit, and when a cooler is enough.", crumbLabel: "Outdoor fridges", readTime: "5 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill and drawers in a stone-topped outdoor kitchen island", toc: FRIDGE_TOC, Body: FridgeGuideBody },
  "winterizing-an-outdoor-kitchen-for-cold-climates": { eyebrow: "Guide · Materials", h1: <>Winterizing an outdoor kitchen for cold <i>climates.</i></>, lede: "Get the water out, shut the gas, and pick counters and stainless that can live through freeze and thaw.", crumbLabel: "Winterizing", readTime: "6 minutes", level: "Beginner", photo: "ok_pergola", photoAlt: "A wooden bench sitting under a wooden pergola", toc: WINTER_TOC, Body: WinterGuideBody },
  "cinder-block-and-cement-board-outdoor-kitchen-framing": { eyebrow: "Guide · Materials", h1: <>Outdoor kitchen framing: cinder block vs cement <i>board.</i></>, lede: "Block, steel studs with cement board, or a modular kit. Here is how they compare on weight, fire resistance, vents and finish.", crumbLabel: "Framing", readTime: "6 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill in an outdoor kitchen island", toc: FRAME_TOC, Body: FrameGuideBody },
  "what-fits-in-a-6-ft-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>What fits in a <i>6 ft</i> outdoor kitchen?</>, lede: "A 6 ft run is 72 in of counter. A grill with landing on both sides can fit, with little room for anything else. Here is the sum, the counter sizes to check, and when to step up to 8 ft.", crumbLabel: "6 ft kitchen", readTime: "5 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill in an outdoor kitchen island", toc: FIT_6_TOC, Body: Fit6GuideBody },
  "straight-vs-l-shaped-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>Straight vs L-shaped outdoor kitchen: which <i>footprint</i> fits?</>, lede: "A straight run, an L-shape and a U-shape use the patio differently. Here is how they compare on size, zones, corners and seating.", crumbLabel: "Straight vs L", readTime: "6 minutes", level: "Beginner", photo: "ok_bar", photoAlt: "Outdoor kitchen with a bar counter and wooden stools", toc: STRAIGHT_TOC, Body: StraightGuideBody },
  "outdoor-kitchen-cabinet-materials": { eyebrow: "Guide · Materials", h1: <>Outdoor kitchen cabinet materials: stainless vs polymer vs <i>masonry.</i></>, lede: "304 and 316 stainless, polymer, powder-coat and masonry islands with access doors. Here is how they compare on weather, the coast, and door and drawer sizing.", crumbLabel: "Cabinet materials", readTime: "6 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill and drawers in a stone-topped outdoor kitchen island", toc: CABINET_TOC, Body: CabinetGuideBody },
  "outdoor-kitchen-flooring-and-pavers": { eyebrow: "Guide · Materials", h1: <>Outdoor kitchen flooring and pavers: what holds up under a <i>grill.</i></>, lede: "Pavers, concrete, porcelain, stone and deck boards each have a job under an outdoor kitchen. Here is what to ask, and when existing pavers can carry an island.", crumbLabel: "Flooring and pavers", readTime: "6 minutes", level: "Beginner", photo: "ok_pool", photoAlt: "Outdoor kitchen with a stone counter and gas hob beside a timber deck and pool", toc: FLOOR_TOC, Body: FloorGuideBody },
  "outdoor-kitchen-lighting-ideas": { eyebrow: "Guide · Utilities", h1: <>Outdoor kitchen lighting: task, under-counter and <i>ambient.</i></>, lede: "Light the grate and the board, wash the cabinet faces, and keep guests able to see the bar. Here is a layered plan, with GFCI and wet-location notes.", crumbLabel: "Lighting", readTime: "5 minutes", level: "Beginner", photo: "ok_pergola", photoAlt: "A wooden bench sitting under a wooden pergola", toc: LIGHT_TOC, Body: LightGuideBody },
  "outdoor-kitchen-backsplash-height-and-materials": { eyebrow: "Guide · Materials", h1: <>Outdoor kitchen backsplash: height, materials and <i>heat.</i></>, lede: "The grill sets the backsplash height. Here is how that differs from a prep wall, a raised bar splash, and tile, stone or stainless.", crumbLabel: "Backsplash", readTime: "5 minutes", level: "Beginner", photo: "ok_covered", photoAlt: "A covered patio with a grill and a table", toc: SPLASH_TOC, Body: SplashGuideBody },
  "built-in-grill-cutout-dimensions": { eyebrow: "Guide · Planning", h1: <>Built-in grill cutout dimensions and island <i>openings.</i></>, lede: "The island opening is not the cooking-grate width. Here is how cut-out width, depth and height relate to grill size class, and why the spec sheet decides.", crumbLabel: "Grill cut-outs", readTime: "5 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill in an outdoor kitchen island", toc: CUT_TOC, Body: CutGuideBody },
  "galley-outdoor-kitchen-dimensions": { eyebrow: "Guide · Planning", h1: <>Galley outdoor kitchen <i>dimensions.</i></>, lede: "Two parallel runs and the aisle between them. Here is how wide a galley needs to be, and what fits on each side.", crumbLabel: "Galley dimensions", readTime: "5 minutes", level: "Beginner", photo: "ok_island", photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill under a reed roof", toc: GALLEY_TOC, Body: GalleyGuideBody },
  "what-size-should-an-outdoor-kitchen-be": { eyebrow: "Guide · Planning", h1: <>What size should an outdoor kitchen <i>be?</i></>, lede: "Start from the patio and from what you cook. Here is a size ladder from 6 to 16 ft, plus L, U and galley, with a link to every what-fits and dimensions guide.", crumbLabel: "Kitchen size", readTime: "6 minutes", level: "Beginner", photo: "ok_island", photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill", toc: SIZE_TOC, Body: SizeGuideBody },
  "is-an-outdoor-kitchen-worth-it": { eyebrow: "Guide · Planning", h1: <>Is an outdoor kitchen <i>worth it?</i></>, lede: "Decide from how often you cook outside, how long your season is, and what drives cost.", crumbLabel: "Worth it", readTime: "5 minutes", level: "Beginner", photo: "ok_bar", photoAlt: "Outdoor kitchen with a bar counter and wooden stools", toc: WORTH_TOC, Body: WorthGuideBody },
  "can-you-build-your-own-outdoor-kitchen": { eyebrow: "Guide · Planning", h1: <>Can you build your own outdoor <i>kitchen?</i></>, lede: "The island can be a DIY project. Gas, electrical and plumbing hookups are licensed work. Here is the scope map, the build order, and what to leave to a pro.", crumbLabel: "DIY kitchen", readTime: "6 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill in an outdoor kitchen island", toc: DIY_TOC, Body: DiyGuideBody },
  "outdoor-kitchen-kits-vs-custom-built": { eyebrow: "Guide · Planning", h1: <>Outdoor kitchen kits vs <i>custom-built.</i></>, lede: "A kit is a factory frame with a set size. A custom kitchen is framed to the patio. Here is what a kit includes or leaves out.", crumbLabel: "Kits vs custom", readTime: "5 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill and drawers in a stone-topped outdoor kitchen island", toc: KITS_TOC, Body: KitsGuideBody },
  "outdoor-kitchen-stucco-vs-stone-veneer": { eyebrow: "Guide · Materials", h1: <>Outdoor kitchen stucco vs stone <i>veneer.</i></>, lede: "Stucco is a coating. Stone veneer is a heavier facing. Brick is a third masonry finish. Here is how they compare on weight, weather, finish and care.", crumbLabel: "Stucco vs stone", readTime: "5 minutes", level: "Beginner", photo: "ok_covered", photoAlt: "A covered patio with a grill and a table", toc: STUCCO_TOC, Body: StuccoGuideBody },
  "outdoor-kitchen-maintenance-and-cleaning": { eyebrow: "Guide · Materials", h1: <>Outdoor kitchen maintenance and <i>cleaning.</i></>, lede: "A seasonal checklist: stainless, sealed tops, gas leak checks, the sink and drain, covers, and spring start-up.", crumbLabel: "Maintenance", readTime: "5 minutes", level: "Beginner", photo: "ok_steel", photoAlt: "Stainless steel built-in grill and drawers in a stone-topped outdoor kitchen island", toc: MAINT_TOC, Body: MaintGuideBody },
  "outdoor-kitchen-materials-for-hot-humid-and-coastal-climates": { eyebrow: "Guide · Materials", h1: <>Outdoor kitchen materials for hot, humid and coastal <i>climates.</i></>, lede: "Heat, humidity and salt air change cabinets, stainless grade, tops and fasteners. Here is what to ask, with a short dry-climate note.", crumbLabel: "Hot and coastal", readTime: "6 minutes", level: "Beginner", photo: "ok_pool", photoAlt: "Outdoor kitchen with a stone counter beside a pool", toc: CLIMATE_TOC, Body: ClimateGuideBody },
  "outdoor-kitchen-on-a-sloped-patio": { eyebrow: "Guide · Planning", h1: <>Outdoor kitchen on a <i>sloped patio.</i></>, lede: "Let the patio keep draining water away, and make the kitchen above it level.", crumbLabel: "Sloped patio", readTime: "4 minutes", level: "Beginner", photo: "ok_island", photoAlt: "Outdoor kitchen with a long island, bar stools and built-in grill under a reed roof", toc: SLOPE_TOC, Body: SlopeGuideBody },
};

