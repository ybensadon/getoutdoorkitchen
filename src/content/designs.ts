/**
 * Curated outdoor kitchen designs for /designs and /designs/<slug> (Browse kitchens spec, DESIGN.md section 10).
 * Batch of Dec 22, 2026: seven search-validated concepts.
 *
 * `config` uses the homepage designer's own state keys, so the preview, the block strip, the estimate and the
 * "Start from this layout" link all come from the same designer engine (src/lib/designer/engine.js).
 * Prices are never stored here: ranges are computed from src/content/prices.json at render time.
 */

export type DesignConfig = {
  layout: "straight" | "l-shape" | "u-shape" | "galley" | "island";
  ft: number;
  bar: boolean;
  seats: number;
  framing: string;
  clad: string;
  top: string;
  patio: string;
  cook: string[];
  grill: "30" | "36" | "42";
  store: string[];
  cover: "open" | "pergola" | "roof" | "louvered";
  comfort: string[];
  gfci: boolean;
  arr: string[][] | null;
};

export type DesignNote = { text: string; guideSlug?: string; guideLabel?: string };

/** A priced part of the concept that the designer cannot place (for example a fireplace beside the kitchen). */
export type DesignExtra = { id: string; label: string; note: string };

export type CuratedDesign = {
  slug: string;
  title: string;
  subtitle: string;
  summary: string;
  query: string;
  config: DesignConfig;
  signatureFeatures: string[];
  featureTags: string[];
  /** Footprint as the concept describes it, e.g. "12 x 8 ft". */
  footprint: string;
  extras: DesignExtra[];
  /** Parts of the concept that have no sourced price (shown as "Get a quote"). */
  quoteOnly: string[];
  notes: DesignNote[];
  relatedSlugs: string[];
  guideSlugs: string[];
  published: boolean;
  updatedAt: string;
};

const BASE: Pick<DesignConfig, "framing" | "clad" | "top" | "patio" | "cover" | "comfort" | "gfci" | "arr"> = { framing: "concrete-block", clad: "stone-veneer", top: "granite", patio: "pavers", cover: "open", comfort: [] as string[], gfci: true, arr: null as string[][] | null };

export const DESIGNS: CuratedDesign[] = [
  {
    slug: "wood-fired-pizza-oven-patio",
    title: "Wood-Fire Pizza Lover Sanctuary",
    subtitle: "12 ft straight outdoor kitchen with a wood-fired pizza oven and built-in gas grill",
    summary: "For cooks who want pizza night and weeknight grilling in one run. The oven and the grill share a 12 ft counter, with room between them to land peels, boards and platters.",
    query: "outdoor kitchen with pizza oven and grill",
    config: { ...BASE, layout: "straight", ft: 12, bar: false, seats: 0, cook: ["built-in-gas-grill", "wood-fired-pizza-oven"], grill: "36", store: ["outdoor-refrigerator"] },
    signatureFeatures: ["pizza-oven"],
    featureTags: ["Wood-fired pizza oven", "36 in gas grill", "Outdoor fridge"],
    footprint: "12 ft",
    extras: [],
    quoteOnly: ["Firewood storage under the counter"],
    notes: [
      { text: "Put the oven's clearances on the plan before anything else. The two oven manuals in our wood-fired guide give different distances to combustibles, so use the manual for the oven you buy.", guideSlug: "wood-fired-outdoor-kitchen", guideLabel: "Wood-fired outdoor kitchen guide" },
      { text: "Keep a landing counter beside the oven mouth for peels and hot pans, and choose a smooth, cleanable, noncombustible surface there, as the oven manuals ask.", guideSlug: "what-fits-in-a-12-ft-outdoor-kitchen", guideLabel: "What fits in a 12 ft outdoor kitchen" },
      { text: "A log bay under the oven is allowed by both manuals with a gap below the oven. Keep the main woodpile outdoors, off the ground and away from the house wall.", guideSlug: "wood-fired-outdoor-kitchen", guideLabel: "Wood-fired guide: firewood storage" },
      { text: "Place the oven so smoke drifts away from seating and windows, and plan the chimney with the manual and your building department if a cover is added later.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances and distance from the house" },
      { text: "The fridge needs power. Plan a GFCI-protected outdoor circuit before the finish goes on.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical and GFCI guide" },
    ],
    relatedSlugs: ["pitmaster-smoker-and-griddle-station", "covered-pergola-grill-and-fireplace", "l-shaped-backyard-entertainer"],
    guideSlugs: ["wood-fired-outdoor-kitchen", "what-fits-in-a-12-ft-outdoor-kitchen", "outdoor-kitchen-distance-from-house-and-clearances"],
    published: true,
    updatedAt: "2026-12-22",
  },
  {
    slug: "small-10-ft-grill-bar",
    title: "Compact Patio Grill Bar",
    subtitle: "Small 10 ft outdoor kitchen with a built-in grill, ice bin and bar seating",
    summary: "A single 10 ft wall for tight patios and townhomes. A 30 in grill, a drop-in ice bin and a compact outdoor fridge sit under a counter with a bar overhang for three stools.",
    query: "small outdoor kitchen with bar seating",
    config: { ...BASE, layout: "straight", ft: 10, bar: true, seats: 3, cook: ["built-in-gas-grill"], grill: "30", store: ["drop-in-cooler", "outdoor-refrigerator"] },
    signatureFeatures: ["bar-seating", "ice-bin-cocktail"],
    featureTags: ["30 in gas grill", "Bar seating", "Drop-in ice bin"],
    footprint: "10 ft",
    extras: [],
    quoteOnly: [],
    notes: [
      { text: "On 10 ft, give the grill a landing spot on at least one side before you add cold storage.", guideSlug: "what-fits-in-a-10-ft-outdoor-kitchen", guideLabel: "What fits in a 10 ft outdoor kitchen" },
      { text: "NKBA's checklist gives 24 in of width per seat and 12 in of knee space at a 42 in bar, 15 in at a 36 in counter. Size the overhang with your fabricator.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter height, depth and bar dimensions" },
      { text: "Behind the stools, NKBA asks for 32 in with no traffic, 36 in if someone edges past and 44 in with a walkway.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter dimensions guide" },
      { text: "A drop-in ice bin needs no plumbing or power, which keeps a small patio simple. The fridge does need a GFCI-protected outlet.", guideSlug: "outdoor-kitchen-plumbing-and-sink-guide", guideLabel: "Plumbing and sink guide" },
      { text: "If the patio is a deck, check the framing for the weight first.", guideSlug: "outdoor-kitchen-on-a-deck", guideLabel: "Outdoor kitchen on a deck" },
    ],
    relatedSlugs: ["budget-diy-8-ft-grill-island", "l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar"],
    guideSlugs: ["what-fits-in-a-10-ft-outdoor-kitchen", "outdoor-kitchen-counter-height-and-depth", "outdoor-kitchen-on-a-deck"],
    published: true,
    updatedAt: "2026-12-22",
  },
  {
    slug: "game-day-tv-kegerator-bar",
    title: "Game-Day TV & Taproom Bar",
    subtitle: "L-shaped outdoor kitchen with a bar, kegerator and outdoor TV under a pergola",
    summary: "Built for watching the game outside. The cooking leg holds a 36 in grill and an ice bin, the bar leg holds the kegerator, and four stools face the counter under a pergola that can carry an outdoor TV.",
    query: "outdoor kitchen with tv and bar",
    config: { ...BASE, layout: "l-shape", ft: 12, bar: true, seats: 4, cover: "pergola", cook: ["built-in-gas-grill"], grill: "36", store: ["drop-in-cooler", "kegerator"], comfort: ["outdoor-tv"], arr: [["built-in-gas-grill", "drop-in-cooler"], ["kegerator"]] },
    signatureFeatures: ["outdoor-tv", "bar-seating"],
    featureTags: ["Outdoor TV", "Kegerator", "Bar seating"],
    footprint: "L-shaped, 12 ft",
    extras: [],
    quoteOnly: [],
    notes: [
      { text: "The kegerator sits on the bar leg, away from the grill, so it is not next to the heat.", guideSlug: "what-fits-in-a-12-ft-outdoor-kitchen", guideLabel: "What fits in a 12 ft outdoor kitchen" },
      { text: "A kegerator, an outdoor TV and lighting all need power. Plan a dedicated GFCI-protected circuit and weather-resistant outlets with in-use covers.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical and GFCI guide" },
      { text: "Mount the TV where it is shaded from direct sun and out of the grill's heat and smoke path, and follow the TV maker's outdoor rating.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical guide" },
      { text: "Four stools need knee space under the bar and room behind them; the counter dimensions guide lists NKBA's figures.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter height, depth and bar dimensions" },
    ],
    relatedSlugs: ["l-shaped-backyard-entertainer", "covered-pergola-grill-and-fireplace", "small-10-ft-grill-bar"],
    guideSlugs: ["outdoor-kitchen-electrical-requirements", "what-fits-in-a-12-ft-outdoor-kitchen", "outdoor-kitchen-counter-height-and-depth"],
    published: true,
    updatedAt: "2026-12-22",
  },
  {
    slug: "pitmaster-smoker-and-griddle-station",
    title: "Pitmaster's Caveman Digs",
    subtitle: "15 ft straight outdoor kitchen with a kamado, flat-top griddle and gas grill",
    summary: "A long cooking wall for people who cook low and slow and sear hot. A kamado, a flat-top griddle and a 30 in grill share a 15 ft counter with a trash pull-out and storage.",
    query: "outdoor kitchen with smoker and griddle",
    config: { ...BASE, layout: "straight", ft: 15, bar: false, seats: 0, cook: ["kamado", "flat-top-plancha", "built-in-gas-grill"], grill: "30", store: ["trash-pull-out", "storage-drawers-and-doors"] },
    signatureFeatures: ["smoker-kamado", "flat-top"],
    featureTags: ["Kamado", "Flat-top griddle", "Trash pull-out"],
    footprint: "15 ft",
    extras: [{ id: "offset-smoker", label: "Offset smoker (instead of, or beside, the kamado; usually freestanding)", note: "Priced from the same sourced price file." }],
    quoteOnly: ["Charcoal and pellet storage"],
    notes: [
      { text: "Three hot appliances need landing space between them. Plan a stretch of counter beside each one for boards, trays and tools.", guideSlug: "planning-your-outdoor-kitchen-layout", guideLabel: "Layout planning guide" },
      { text: "A kamado is heavy and radiates heat. Use the clearances in its manual, and check the framing if it sits on a deck.", guideSlug: "outdoor-kitchen-on-a-deck", guideLabel: "Outdoor kitchen on a deck" },
      { text: "Charcoal and wood smoke drifts. Put the cooking wall downwind of seating and away from the house, eaves and anything that can burn.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances and distance from the house" },
      { text: "Keep a metal can with a tight lid for cold coals and ash, as NFPA advises.", guideSlug: "wood-fired-outdoor-kitchen", guideLabel: "Wood-fired guide: ash and cleanup" },
      { text: "If 15 ft is more than you have, see what a shorter run can hold.", guideSlug: "what-fits-in-a-12-ft-outdoor-kitchen", guideLabel: "What fits in a 12 ft outdoor kitchen" },
    ],
    relatedSlugs: ["wood-fired-pizza-oven-patio", "l-shaped-backyard-entertainer", "covered-pergola-grill-and-fireplace"],
    guideSlugs: ["wood-fired-outdoor-kitchen", "outdoor-kitchen-distance-from-house-and-clearances", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-22",
  },
  {
    slug: "l-shaped-backyard-entertainer",
    title: "Backyard Host's L-Shaped Bar",
    subtitle: "L-shaped outdoor kitchen with a gas grill, side burner, sink and bar seating",
    summary: "An L-shape that splits the work: the grill and side burner cook on the main leg, while the sink and fridge serve drinks and prep on the bar leg, with four stools on the guest side.",
    query: "l shaped outdoor kitchen with bar seating",
    config: { ...BASE, layout: "l-shape", ft: 12, bar: true, seats: 4, cook: ["built-in-gas-grill", "side-burner"], grill: "36", store: ["sink-and-faucet", "outdoor-refrigerator"] },
    signatureFeatures: ["bar-seating"],
    featureTags: ["L-shaped", "Sink", "Bar seating"],
    footprint: "L-shaped, 12 ft",
    extras: [],
    quoteOnly: [],
    notes: [
      { text: "Keep the inside corner reachable, and leave a walkway of at least 36 in along the open sides (NKBA).", guideSlug: "planning-your-outdoor-kitchen-layout", guideLabel: "Layout planning guide" },
      { text: "A sink needs a water supply and a drain, or a plan for the waste water. Decide which before the island is built.", guideSlug: "outdoor-kitchen-plumbing-and-sink-guide", guideLabel: "Plumbing and sink guide" },
      { text: "The fridge and any lighting need a GFCI-protected outdoor circuit.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical and GFCI guide" },
      { text: "Four bar seats: NKBA gives 24 in of width per seat and knee space that depends on the bar height.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter height, depth and bar dimensions" },
    ],
    relatedSlugs: ["game-day-tv-kegerator-bar", "small-10-ft-grill-bar", "covered-pergola-grill-and-fireplace", "u-shaped-outdoor-kitchen-with-bar"],
    guideSlugs: ["what-fits-in-a-12-ft-outdoor-kitchen", "planning-your-outdoor-kitchen-layout", "outdoor-kitchen-plumbing-and-sink-guide"],
    published: true,
    updatedAt: "2026-12-22",
  },
  {
    slug: "covered-pergola-grill-and-fireplace",
    title: "Four-Season Pergola & Hearth Patio",
    subtitle: "L-shaped outdoor kitchen under a pergola with a built-in grill, fireplace and patio heater",
    summary: "For patios used past summer. A 36 in grill sits under a pergola on the main leg, with storage beside it, and a fireplace and patio heater warm the seating area nearby.",
    query: "outdoor kitchen with pergola and fireplace",
    config: { ...BASE, layout: "l-shape", ft: 15, bar: false, seats: 0, cover: "pergola", cook: ["built-in-gas-grill"], grill: "36", store: ["storage-drawers-and-doors"], comfort: ["vent-hood", "patio-heater"] },
    signatureFeatures: [],
    featureTags: ["Pergola", "Outdoor fireplace", "Patio heater"],
    footprint: "L-shaped, 15 ft",
    extras: [{ id: "outdoor-fireplace", label: "Outdoor fireplace (beside the kitchen, in the seating area)", note: "Priced from the same sourced price file." }],
    quoteOnly: [],
    notes: [
      { text: "A grill under a cover needs the overhead clearance in its manual. Many built-in grills are not approved under a combustible roof; check before you build the pergola.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances and distance from the house" },
      { text: "A vent hood over the grill helps move smoke out from under the cover. Size it to the grill maker's guidance.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances guide" },
      { text: "Place the fireplace away from the house, eaves and anything that can burn, following its manual.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances guide" },
      { text: "The grill, patio heater and fireplace may all use gas. Add up their ratings when the gas line is sized.", guideSlug: "outdoor-kitchen-gas-line-and-fuel-guide", guideLabel: "Gas line and fuel guide" },
      { text: "Pick a countertop that suits your climate and the heat near the grill.", guideSlug: "outdoor-kitchen-countertop-materials", guideLabel: "Countertop materials guide" },
    ],
    relatedSlugs: ["game-day-tv-kegerator-bar", "wood-fired-pizza-oven-patio", "l-shaped-backyard-entertainer"],
    guideSlugs: ["outdoor-kitchen-distance-from-house-and-clearances", "outdoor-kitchen-countertop-materials", "outdoor-kitchen-gas-line-and-fuel-guide"],
    published: true,
    updatedAt: "2026-12-22",
  },
  {
    slug: "budget-diy-8-ft-grill-island",
    title: "Weekend DIY Budget Grill Island",
    subtitle: "Budget 8 ft straight outdoor kitchen island with a grill and drop-in cooler",
    summary: "A simple concrete-block island for a first build. An 8 ft run holds a 30 in grill and a drop-in cooler, finished with stucco and a butcher-block top, with no plumbing or wiring required for the cooler.",
    query: "budget outdoor kitchen diy",
    config: { ...BASE, layout: "straight", ft: 8, bar: false, seats: 0, clad: "stucco", top: "butcher-block", cook: ["built-in-gas-grill"], grill: "30", store: ["drop-in-cooler"] },
    signatureFeatures: ["ice-bin-cocktail"],
    featureTags: ["Concrete block", "Butcher block", "Drop-in cooler"],
    footprint: "8 ft",
    extras: [{ id: "freestanding-gas-grill", label: "Freestanding gas grill (a lower-cost alternative to the built-in grill; sits beside the island)", note: "Priced from the same sourced price file." }],
    quoteOnly: ["Stucco finish"],
    notes: [
      { text: "On 8 ft, keep to one grill and one small cold or storage piece, and leave landing space beside the grill.", guideSlug: "what-fits-in-an-8-ft-outdoor-kitchen", guideLabel: "What fits in an 8 ft outdoor kitchen" },
      { text: "Butcher block is warm-looking but needs care outdoors. Compare it with granite, porcelain and concrete for your climate.", guideSlug: "outdoor-kitchen-countertop-materials", guideLabel: "Countertop materials guide" },
      { text: "A propane tank keeps gas work simple; a natural gas line needs a permit and usually a licensed installer.", guideSlug: "outdoor-kitchen-gas-line-and-fuel-guide", guideLabel: "Gas line and fuel guide" },
    ],
    relatedSlugs: ["small-10-ft-grill-bar", "l-shaped-backyard-entertainer", "pitmaster-smoker-and-griddle-station"],
    guideSlugs: ["what-fits-in-an-8-ft-outdoor-kitchen", "outdoor-kitchen-countertop-materials", "outdoor-kitchen-gas-line-and-fuel-guide"],
    published: true,
    updatedAt: "2026-12-22",
  },
  {
    slug: "u-shaped-outdoor-kitchen-with-bar",
    title: "Horseshoe Host's U-Shaped Bar",
    subtitle: "U-shaped outdoor kitchen with a bar, 36 in gas grill, side burner, sink and outdoor fridge",
    summary:
      "A three-sided kitchen that wraps around the cook and seats guests on the outside of the U. The grill and side burner cook on the back run, the sink and trash pull-out handle prep and cleanup on the left leg, and the fridge and storage serve drinks on the right leg, with four bar seats facing the guests.",
    query: "u shaped outdoor kitchen with bar",
    config: {
      ...BASE,
      layout: "u-shape",
      ft: 22,
      bar: true,
      seats: 4,
      cook: ["built-in-gas-grill", "side-burner"],
      grill: "36",
      store: ["sink-and-faucet", "outdoor-refrigerator", "storage-drawers-and-doors", "trash-pull-out"],
      arr: [
        ["built-in-gas-grill", "side-burner"],
        ["sink-and-faucet", "trash-pull-out"],
        ["outdoor-refrigerator", "storage-drawers-and-doors"],
      ],
    },
    signatureFeatures: ["bar-seating"],
    featureTags: ["U-shaped", "Bar seating", "Sink and fridge"],
    footprint: "U-shaped, 22 linear ft",
    extras: [],
    quoteOnly: ["Bar overhang on the outside faces of the U (counter extension)"],
    notes: [
      {
        text: "Give the gap between the two side legs a real work aisle. NKBA's checklist asks for 42 in for one cook and 48 in for two. In the designer's 22 ft U-shape the gap between the legs is about 4.2 ft (about 51 in), which covers both; at 18 ft it would be about 2.6 ft (about 31 in), too tight to cook in.",
        guideSlug: "planning-your-outdoor-kitchen-layout",
        guideLabel: "Layout guide: U-shape measurements",
      },
      {
        text: "In the designer's preview, 22 linear ft draws as a back run of about 9.2 ft and two side legs of about 8.9 ft (outside lengths), so the U is roughly 9.2 ft wide and 8.9 ft deep before walkways around the outside.",
        guideSlug: "what-fits-in-a-14-ft-outdoor-kitchen",
        guideLabel: "What fits in a 14 ft outdoor kitchen",
      },
      {
        text: "Keep each hot appliance's landing counter: NKBA asks for at least 15 in on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to the grill manual), and a prep section at least 36 in wide next to the sink.",
        guideSlug: "outdoor-kitchen-counter-height-and-depth",
        guideLabel: "Counter height and depth guide",
      },
      {
        text: "Four bar seats need about 24 in of width each (NKBA), with knee space under the overhang and 32 to 44 in behind the seats depending on whether anyone passes.",
        guideSlug: "outdoor-kitchen-counter-height-and-depth",
        guideLabel: "Bar overhang and knee space",
      },
      {
        text: "Plan three utilities before the island is built: gas for the grill and side burner, water and a drain for the sink, and a GFCI-protected outlet for the fridge.",
        guideSlug: "outdoor-kitchen-plumbing-and-sink-guide",
        guideLabel: "Plumbing and sink guide",
      },
      {
        text: "Put the grill on the back run so smoke drifts away from the bar seats, and check the grill's clearances to any wall or cover behind it.",
        guideSlug: "outdoor-kitchen-distance-from-house-and-clearances",
        guideLabel: "Clearances and distance from the house",
      },
    ],
    relatedSlugs: ["l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar", "pitmaster-smoker-and-griddle-station", "covered-pergola-grill-and-fireplace"],
    guideSlugs: ["planning-your-outdoor-kitchen-layout", "outdoor-kitchen-counter-height-and-depth", "outdoor-kitchen-plumbing-and-sink-guide", "what-fits-in-a-14-ft-outdoor-kitchen"],
    published: true,
    updatedAt: "2026-12-22",
  },
];

export const publishedDesigns = () => DESIGNS.filter((d) => d.published);
export const getDesign = (slug: string) => publishedDesigns().find((d) => d.slug === slug);
