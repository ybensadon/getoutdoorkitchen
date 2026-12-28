/**
 * Curated outdoor kitchen designs for /designs and /designs/<slug> (Browse kitchens spec, DESIGN.md section 10).
 * Batches of Dec 22, 2026 and Dec 24, 2026: search-validated concepts.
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
    relatedSlugs: ["kamado-charcoal-grill-and-prep-station", "pitmaster-smoker-and-griddle-station", "covered-pergola-grill-and-fireplace", "l-shaped-backyard-entertainer"],
    guideSlugs: ["wood-fired-outdoor-kitchen", "what-fits-in-a-12-ft-outdoor-kitchen", "outdoor-kitchen-distance-from-house-and-clearances", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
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
    relatedSlugs: ["built-in-griddle-and-breakfast-bar", "budget-diy-8-ft-grill-island", "l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar"],
    guideSlugs: ["what-fits-in-a-10-ft-outdoor-kitchen", "outdoor-kitchen-counter-height-and-depth", "outdoor-kitchen-on-a-deck", "outdoor-fridge-for-outdoor-kitchen", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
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
    relatedSlugs: ["poolside-swim-up-grill-and-cocktail-bar", "l-shaped-backyard-entertainer", "covered-pergola-grill-and-fireplace", "small-10-ft-grill-bar"],
    guideSlugs: ["outdoor-kitchen-electrical-requirements", "what-fits-in-a-12-ft-outdoor-kitchen", "outdoor-kitchen-counter-height-and-depth", "outdoor-fridge-for-outdoor-kitchen", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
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
    relatedSlugs: ["kamado-charcoal-grill-and-prep-station", "built-in-griddle-and-breakfast-bar", "wood-fired-pizza-oven-patio", "l-shaped-backyard-entertainer"],
    guideSlugs: ["wood-fired-outdoor-kitchen", "outdoor-kitchen-distance-from-house-and-clearances", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-24",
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
    relatedSlugs: ["poolside-swim-up-grill-and-cocktail-bar", "galley-two-wall-chef-outdoor-kitchen", "game-day-tv-kegerator-bar", "u-shaped-outdoor-kitchen-with-bar"],
    guideSlugs: ["what-fits-in-a-12-ft-outdoor-kitchen", "planning-your-outdoor-kitchen-layout", "outdoor-kitchen-plumbing-and-sink-guide", "l-shaped-outdoor-kitchen-dimensions"],
    published: true,
    updatedAt: "2026-12-24",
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
    relatedSlugs: ["screened-porch-lanai-kitchen-with-vent-hood", "backyard-grill-and-fire-pit-lounge", "game-day-tv-kegerator-bar", "l-shaped-backyard-entertainer"],
    guideSlugs: ["outdoor-kitchen-distance-from-house-and-clearances", "outdoor-kitchen-vent-hood-and-cover-guide", "outdoor-kitchen-gas-line-and-fuel-guide", "winterizing-an-outdoor-kitchen-for-cold-climates", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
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
    relatedSlugs: ["small-deck-grill-and-prep-station", "small-10-ft-grill-bar", "l-shaped-backyard-entertainer", "built-in-griddle-and-breakfast-bar"],
    guideSlugs: ["what-fits-in-an-8-ft-outdoor-kitchen", "outdoor-kitchen-countertop-materials", "cinder-block-and-cement-board-outdoor-kitchen-framing", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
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
        text: "For how the 22 linear ft splits into a back run and two legs, and the gap between the legs, see U-shaped outdoor kitchen dimensions.",
        guideSlug: "u-shaped-outdoor-kitchen-dimensions",
        guideLabel: "U-shaped outdoor kitchen dimensions",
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
    relatedSlugs: ["galley-two-wall-chef-outdoor-kitchen", "l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar", "poolside-swim-up-grill-and-cocktail-bar"],
    guideSlugs: ["planning-your-outdoor-kitchen-layout", "what-fits-in-a-16-ft-outdoor-kitchen", "outdoor-kitchen-plumbing-and-sink-guide", "what-fits-in-a-14-ft-outdoor-kitchen", "u-shaped-outdoor-kitchen-dimensions"],
    published: true,
    updatedAt: "2026-12-24",
  },
  {
    slug: "poolside-swim-up-grill-and-cocktail-bar",
    title: "Poolside Resort & Cocktail Bar",
    subtitle: "L-shaped pool-deck outdoor kitchen with a 36 in gas grill, cocktail station, sink and bar seating",
    summary: "An L-shaped island for a pool deck. A 36 in grill cooks on the main leg, while a cocktail station, sink, drop-in cooler and outdoor fridge serve drinks on the bar leg, with four stools on the guest side.",
    query: "poolside outdoor kitchen",
    config: { ...BASE, layout: "l-shape", ft: 22, bar: true, seats: 4, cook: ["built-in-gas-grill"], grill: "36", store: ["cocktail-station", "sink-and-faucet", "drop-in-cooler", "outdoor-refrigerator"], arr: [["built-in-gas-grill"], ["cocktail-station", "sink-and-faucet", "drop-in-cooler", "outdoor-refrigerator"]] },
    signatureFeatures: ["bar-seating", "ice-bin-cocktail"],
    featureTags: ["Poolside bar", "Cocktail station", "36 in gas grill"],
    footprint: "L-shaped, 14 x 8 ft",
    extras: [{ id: "umbrella-shade-sail", label: "Umbrella or shade sail (beside the island, over the bar seats)", note: "Priced from the same sourced price file." }],
    quoteOnly: ["Pool-deck electrical bonding", "Custom masonry"],
    notes: [
      { text: "Keep the grill on the cooking leg and the drinks on the bar leg, so wet feet and hot grates stay apart. Leave a walkway of at least 36 in along the open sides (NKBA).", guideSlug: "planning-your-outdoor-kitchen-layout", guideLabel: "Layout planning guide" },
      { text: "A sink needs a water supply and a drain, or a plan for the waste water. Decide which before the island is built.", guideSlug: "outdoor-kitchen-plumbing-and-sink-guide", guideLabel: "Plumbing and sink guide" },
      { text: "The fridge, cocktail station and any lighting need a GFCI-protected outdoor circuit. Pool-deck bonding is a separate electrical job and is marked Get a quote.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical and GFCI guide" },
      { text: "Four bar seats: NKBA gives 24 in of width per seat and knee space that depends on the bar height. Behind the stools, leave 32 to 44 in depending on whether anyone passes.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter height, depth and bar dimensions" },
      { text: "Near a pool, ask the fabricator about a slip-resistant counter edge and hardware rated for wet, splashy use. Compare 304 and 316 stainless in the countertop guide if the site is coastal.", guideSlug: "outdoor-kitchen-countertop-materials", guideLabel: "Countertop materials guide" },
      { text: "A 14 ft L-shaped run is the size this concept starts from. See what that footage holds before you add more cold storage.", guideSlug: "what-fits-in-a-14-ft-outdoor-kitchen", guideLabel: "What fits in a 14 ft outdoor kitchen" },
    ],
    relatedSlugs: ["l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar", "u-shaped-outdoor-kitchen-with-bar", "galley-two-wall-chef-outdoor-kitchen"],
    guideSlugs: ["what-fits-in-a-14-ft-outdoor-kitchen", "outdoor-kitchen-plumbing-and-sink-guide", "outdoor-kitchen-electrical-requirements", "l-shaped-outdoor-kitchen-dimensions", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
  },
  {
    slug: "kamado-charcoal-grill-and-prep-station",
    title: "Charcoal Purist's Kamado & Gas Duo",
    subtitle: "12 ft straight outdoor kitchen with a kamado, a built-in gas grill and a prep landing between them",
    summary: "A 12 ft masonry run for cooks who want charcoal flavour and a gas grill for weeknights. The kamado and the gas grill sit with a heat-proof landing between them, plus drawers, charcoal storage and a drop-in cooler.",
    query: "outdoor kitchen with kamado grill",
    config: { ...BASE, layout: "straight", ft: 12, bar: false, seats: 0, framing: "masonry", cook: ["kamado", "built-in-gas-grill"], grill: "36", store: ["storage-drawers-and-doors", "drop-in-cooler"] },
    signatureFeatures: ["smoker-kamado"],
    featureTags: ["Kamado", "36 in gas grill", "Prep landing"],
    footprint: "12 ft",
    extras: [{ id: "log-and-pellet-storage", label: "Log and charcoal storage (beside the island)", note: "Priced from the same sourced price file." }],
    quoteOnly: ["Custom granite cut-out for the kamado", "Stone veneer finish"],
    notes: [
      { text: "Give the kamado and the gas grill landing counter between them. NKBA asks for at least 15 in on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to each manual).", guideSlug: "what-fits-in-a-12-ft-outdoor-kitchen", guideLabel: "What fits in a 12 ft outdoor kitchen" },
      { text: "A kamado is heavy and radiates heat. Use the clearances and the drop-in opening in its manual, and keep charcoal smoke downwind of seating.", guideSlug: "wood-fired-outdoor-kitchen", guideLabel: "Wood-fired outdoor kitchen guide" },
      { text: "Place both cookers away from siding, eaves and anything that can burn, following each manual.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances and distance from the house" },
      { text: "Napoleon's built-in manual says the cabinet frame, cabinet and countertop must be noncombustible. Use cement board or another noncombustible enclosure, not wood or drywall.", guideSlug: "cinder-block-and-cement-board-outdoor-kitchen-framing", guideLabel: "Cinder block and cement board framing" },
      { text: "Keep a metal can with a tight lid for cold coals and ash, as NFPA advises.", guideSlug: "wood-fired-outdoor-kitchen", guideLabel: "Wood-fired guide: ash and cleanup" },
    ],
    relatedSlugs: ["pitmaster-smoker-and-griddle-station", "wood-fired-pizza-oven-patio", "l-shaped-backyard-entertainer", "built-in-griddle-and-breakfast-bar"],
    guideSlugs: ["what-fits-in-a-12-ft-outdoor-kitchen", "wood-fired-outdoor-kitchen", "outdoor-kitchen-distance-from-house-and-clearances", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
  },
  {
    slug: "built-in-griddle-and-breakfast-bar",
    title: "Hibachi & Sunday Breakfast Griddle Bar",
    subtitle: "10 ft outdoor kitchen built around a flat-top griddle, side burner, fridge and three-seat counter",
    summary: "A 10 ft run for breakfast, smash burgers and hibachi nights. A built-in flat-top griddle is the main cooker, with a side burner, an outdoor fridge, a trash pull-out and a three-seat overhang on the guest side.",
    query: "outdoor kitchen with flat top griddle",
    config: { ...BASE, layout: "straight", ft: 10, bar: true, seats: 3, cook: ["flat-top-plancha", "side-burner"], grill: "36", store: ["outdoor-refrigerator", "trash-pull-out"] },
    signatureFeatures: ["flat-top", "bar-seating"],
    featureTags: ["Flat-top griddle", "Side burner", "Bar seating"],
    footprint: "10 ft",
    extras: [],
    quoteOnly: ["Island framing", "Stone finish"],
    notes: [
      { text: "On 10 ft, give the griddle a landing spot on at least one side before you add cold storage.", guideSlug: "what-fits-in-a-10-ft-outdoor-kitchen", guideLabel: "What fits in a 10 ft outdoor kitchen" },
      { text: "Three stools need knee space under the overhang. NKBA gives 24 in of width per seat and 12 in of knee space at a 42 in bar, 15 in at a 36 in counter.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter height, depth and bar dimensions" },
      { text: "A griddle and a side burner both use gas. Add up their ratings when the gas line is sized, and plan a shutoff you can reach.", guideSlug: "outdoor-kitchen-gas-line-and-fuel-guide", guideLabel: "Gas line and fuel guide" },
      { text: "Leave rear access for the griddle's grease tray, and keep a wind guard if the maker's manual asks for one.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter dimensions guide" },
      { text: "The fridge needs a GFCI-protected outdoor outlet.", guideSlug: "outdoor-fridge-for-outdoor-kitchen", guideLabel: "Outdoor fridge guide" },
    ],
    relatedSlugs: ["pitmaster-smoker-and-griddle-station", "small-10-ft-grill-bar", "budget-diy-8-ft-grill-island", "kamado-charcoal-grill-and-prep-station"],
    guideSlugs: ["what-fits-in-a-10-ft-outdoor-kitchen", "outdoor-kitchen-counter-height-and-depth", "outdoor-kitchen-gas-line-and-fuel-guide", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
  },
  {
    slug: "screened-porch-lanai-kitchen-with-vent-hood",
    title: "Bug-Free Covered Lanai & Vent-Hood Kitchen",
    subtitle: "12 ft covered lanai outdoor kitchen with a 36 in gas grill, outdoor vent hood, fridge and sink",
    summary: "A wall-backed 12 ft run under a solid cover, for a screened porch or lanai. A 36 in grill sits under an outdoor-rated vent hood, with a fridge, bar sink, ceiling fan and lighting, and a checklist for ceiling clearance and airflow through the screens.",
    query: "screened porch outdoor kitchen",
    config: { ...BASE, layout: "straight", ft: 12, bar: false, seats: 0, cover: "roof", cook: ["built-in-gas-grill"], grill: "36", store: ["outdoor-refrigerator", "sink-and-faucet"], comfort: ["vent-hood", "ceiling-fans", "lighting"] },
    signatureFeatures: [],
    featureTags: ["Covered lanai", "Vent hood", "36 in gas grill"],
    footprint: "12 ft",
    extras: [],
    quoteOnly: ["Ducting", "Roof penetration", "Insulated grill jacket"],
    notes: [
      { text: "A grill under a cover needs the overhead clearance in its manual. Many built-in grills are not approved under a combustible ceiling; check before you finish the porch.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances and distance from the house" },
      { text: "An outdoor-rated vent hood helps move smoke out from under the cover. Size it to the grill maker's guidance, and treat ducting and any roof penetration as quote-only work.", guideSlug: "outdoor-kitchen-vent-hood-and-cover-guide", guideLabel: "Vent hood and cover guide" },
      { text: "Traeger says to use its built-in grills only in a well-ventilated area and never in a garage, breezeway, shed or other enclosed space. Screens still need airflow; ask the grill maker and your building department.", guideSlug: "outdoor-kitchen-vent-hood-and-cover-guide", guideLabel: "Covered patio ventilation" },
      { text: "The fridge, hood, fan and lights all need power. Plan a GFCI-protected outdoor circuit before the finish goes on.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical and GFCI guide" },
      { text: "A sink needs water and a drain. On a 12 ft run, keep landing space beside the grill.", guideSlug: "what-fits-in-a-12-ft-outdoor-kitchen", guideLabel: "What fits in a 12 ft outdoor kitchen" },
    ],
    relatedSlugs: ["covered-pergola-grill-and-fireplace", "l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar", "galley-two-wall-chef-outdoor-kitchen"],
    guideSlugs: ["outdoor-kitchen-vent-hood-and-cover-guide", "outdoor-kitchen-distance-from-house-and-clearances", "outdoor-kitchen-electrical-requirements", "what-fits-in-a-12-ft-outdoor-kitchen", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
  },
  {
    slug: "backyard-grill-and-fire-pit-lounge",
    title: "Fireside Patio & Evening Grill Lounge",
    subtitle: "10 ft grill island with a nearby fire-pit conversation zone, wine fridge, cooler and patio heater",
    summary: "A 10 ft grill island for cooking, with a fire-pit table in a separate seating zone so guests are not standing at the grate. A wine fridge and drop-in cooler serve drinks, and a patio heater and lighting keep the evening going.",
    query: "outdoor kitchen with fire pit",
    config: { ...BASE, layout: "straight", ft: 10, bar: false, seats: 0, cook: ["built-in-gas-grill"], grill: "36", store: ["wine-fridge", "drop-in-cooler"], comfort: ["fire-pit-cooking-table", "patio-heater", "lighting"] },
    signatureFeatures: ["ice-bin-cocktail"],
    featureTags: ["Fire pit table", "Wine fridge", "Patio heater"],
    footprint: "10 ft island plus fire-pit seating",
    extras: [],
    quoteOnly: ["Hardscape patio", "Seating wall"],
    notes: [
      { text: "Keep the fire pit in the seating zone, not against the grill island. NFPA says to place a grill well away from the home, and a fire feature needs the same care with anything that can burn.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances and distance from the house" },
      { text: "Leave a walkway of at least 36 in between the island and the seating so people carrying plates are not walking through the fire-pit circle (NKBA).", guideSlug: "planning-your-outdoor-kitchen-layout", guideLabel: "Layout planning guide" },
      { text: "On 10 ft, keep landing space beside the grill. The wine fridge and cooler sit on the cold end of the run.", guideSlug: "what-fits-in-a-10-ft-outdoor-kitchen", guideLabel: "What fits in a 10 ft outdoor kitchen" },
      { text: "The grill, patio heater and any gas fire feature may all use gas. Add up their ratings when the gas line is sized.", guideSlug: "outdoor-kitchen-gas-line-and-fuel-guide", guideLabel: "Gas line and fuel guide" },
      { text: "The wine fridge and lighting need a GFCI-protected outdoor circuit.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical and GFCI guide" },
    ],
    relatedSlugs: ["covered-pergola-grill-and-fireplace", "l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar", "small-10-ft-grill-bar"],
    guideSlugs: ["planning-your-outdoor-kitchen-layout", "what-fits-in-a-10-ft-outdoor-kitchen", "outdoor-kitchen-gas-line-and-fuel-guide", "winterizing-an-outdoor-kitchen-for-cold-climates"],
    published: true,
    updatedAt: "2026-12-24",
  },
  {
    slug: "small-deck-grill-and-prep-station",
    title: "Lightweight Deck-Safe Grill Station",
    subtitle: "8 ft modular outdoor kitchen for a wood or composite deck, with a 30 in grill, propane drawer and compact fridge",
    summary: "An 8 ft modular island for a deck, using a lighter kit instead of a heavy block core. A 30 in grill with an insulated liner, a propane tank drawer and a compact outdoor fridge sit on a run that still needs the deck framing checked for weight.",
    query: "small outdoor kitchen on deck",
    config: { ...BASE, layout: "straight", ft: 8, bar: false, seats: 0, framing: "modular-kit", clad: "stucco", top: "stainless", patio: "deck", cook: ["built-in-gas-grill"], grill: "30", store: ["outdoor-refrigerator"] },
    signatureFeatures: [],
    featureTags: ["Modular kit", "Deck", "30 in gas grill"],
    footprint: "8 ft",
    extras: [{ id: "propane-tank-drawer", label: "Propane tank drawer (in the island; follow the grill manual on tank placement)", note: "Priced from the same sourced price file." }],
    quoteOnly: ["Structural joist inspection", "Under-grill heat shield"],
    notes: [
      { text: "A standard residential deck is designed for 40 pounds per square foot spread evenly. An island is a concentrated load, so have the framing checked before you set anything on the boards.", guideSlug: "outdoor-kitchen-on-a-deck", guideLabel: "Outdoor kitchen on a deck" },
      { text: "On 8 ft, keep to one grill and one compact fridge, and leave landing space beside the grill.", guideSlug: "what-fits-in-an-8-ft-outdoor-kitchen", guideLabel: "What fits in an 8 ft outdoor kitchen" },
      { text: "Trex recommends 18 to 30 in of air space between a grill and the railing. Keep the grill clear of railings, eaves and the house.", guideSlug: "outdoor-kitchen-distance-from-house-and-clearances", guideLabel: "Clearances and distance from the house" },
      { text: "Napoleon says a propane tank cannot be stored below the grill. Plan where the tank sits, even if the island has a tank drawer.", guideSlug: "outdoor-kitchen-gas-line-and-fuel-guide", guideLabel: "Gas line and fuel guide" },
      { text: "A modular kit is lighter than a block-and-stone island, but the deck still needs a load check. Compare framing options in the cinder-block and cement-board guide.", guideSlug: "cinder-block-and-cement-board-outdoor-kitchen-framing", guideLabel: "Framing guide" },
    ],
    relatedSlugs: ["budget-diy-8-ft-grill-island", "small-10-ft-grill-bar", "l-shaped-backyard-entertainer", "built-in-griddle-and-breakfast-bar"],
    guideSlugs: ["outdoor-kitchen-on-a-deck", "what-fits-in-an-8-ft-outdoor-kitchen", "outdoor-kitchen-distance-from-house-and-clearances", "cinder-block-and-cement-board-outdoor-kitchen-framing", "planning-your-outdoor-kitchen-layout"],
    published: true,
    updatedAt: "2026-12-28",
  },
  {
    slug: "galley-two-wall-chef-outdoor-kitchen",
    title: "Two-Wall Chef's Galley Kitchen",
    subtitle: "Galley outdoor kitchen with a cook wall, a serving island, a 36 in grill, sink, ice maker and bar seating",
    summary: "Two parallel runs with a chef aisle between them. The cook wall holds a 36 in grill, a side burner and a sink; the serving island holds an ice maker, a beverage center and a four-stool overhang, so guests stay off the cooking side.",
    query: "galley outdoor kitchen",
    config: { ...BASE, layout: "galley", ft: 22, bar: true, seats: 4, cook: ["built-in-gas-grill", "side-burner"], grill: "36", store: ["sink-and-faucet", "ice-maker", "beverage-center"], arr: [["built-in-gas-grill", "side-burner", "sink-and-faucet"], ["ice-maker", "beverage-center"]] },
    signatureFeatures: ["bar-seating"],
    featureTags: ["Galley", "Ice maker", "Bar seating"],
    footprint: "Galley, 12 ft cook wall + 10 ft serving island",
    extras: [],
    quoteOnly: ["Custom masonry", "Countertop fabrication"],
    notes: [
      { text: "Give the gap between the two runs a real work aisle. NKBA's checklist asks for 42 in for one cook and 48 in for two. The designer's galley preview uses a 3.5 ft (42 in) aisle, which covers one cook; widen it if two people cook at once.", guideSlug: "planning-your-outdoor-kitchen-layout", guideLabel: "Layout planning guide" },
      { text: "The designer splits 22 linear ft into two equal runs. Draw your own cook wall and serving island from the cabinet widths if you want 12 ft and 10 ft.", guideSlug: "what-fits-in-a-12-ft-outdoor-kitchen", guideLabel: "What fits in a 12 ft outdoor kitchen" },
      { text: "A sink needs a water supply and a drain. An ice maker also needs water; plan both before the islands are built.", guideSlug: "outdoor-kitchen-plumbing-and-sink-guide", guideLabel: "Plumbing and sink guide" },
      { text: "The ice maker, beverage center and fridge-style appliances need a GFCI-protected outdoor circuit.", guideSlug: "outdoor-kitchen-electrical-requirements", guideLabel: "Electrical and GFCI guide" },
      { text: "Four bar seats need about 24 in of width each (NKBA), with knee space under the overhang and 32 to 44 in behind the seats depending on whether anyone passes.", guideSlug: "outdoor-kitchen-counter-height-and-depth", guideLabel: "Counter height, depth and bar dimensions" },
      { text: "If you have more linear footage, compare a 16 ft straight or L-shaped run before you commit to two walls.", guideSlug: "what-fits-in-a-16-ft-outdoor-kitchen", guideLabel: "What fits in a 16 ft outdoor kitchen" },
    ],
    relatedSlugs: ["u-shaped-outdoor-kitchen-with-bar", "l-shaped-backyard-entertainer", "game-day-tv-kegerator-bar", "poolside-swim-up-grill-and-cocktail-bar"],
    guideSlugs: ["planning-your-outdoor-kitchen-layout", "what-fits-in-a-12-ft-outdoor-kitchen", "outdoor-kitchen-plumbing-and-sink-guide", "what-fits-in-a-16-ft-outdoor-kitchen"],
    published: true,
    updatedAt: "2026-12-24",
  },
  {
    slug: "outdoor-kitchen-island-with-seating",
    title: "Gather-Round Island Bar",
    subtitle: "Freestanding 12 ft outdoor kitchen island with a 36 in gas grill, sink, fridge and four bar seats",
    summary:
      "A freestanding island in the middle of the patio, so guests can sit on the bar side while the cook works on the other. A 36 in built-in grill, a sink, an outdoor fridge and storage drawers share the 12 ft counter, and a bar overhang on the guest side seats four.",
    query: "outdoor kitchen island with seating",
    config: {
      ...BASE,
      layout: "island",
      ft: 12,
      bar: true,
      seats: 4,
      cook: ["built-in-gas-grill"],
      grill: "36",
      store: ["sink-and-faucet", "outdoor-refrigerator", "storage-drawers-and-doors"],
    },
    signatureFeatures: ["bar-seating"],
    featureTags: ["Freestanding island", "Bar seating", "Sink and fridge"],
    footprint: "Island, 12 ft long",
    extras: [],
    quoteOnly: ["Bar overhang on the guest side (counter extension and supports)"],
    notes: [
      {
        text: "The designer draws this island 12 ft long and 3 ft deep, with a 1 ft bar overhang on the guest side. For a real build, start from your cabinet depth and add knee space on the seating side: on a 26 in cabinet with a 42 in bar, the counter dimensions guide works out about 38 in front to back.",
        guideSlug: "outdoor-kitchen-counter-height-and-depth",
        guideLabel: "Island dimensions: length, depth and height",
      },
      {
        text: "Four bar seats need about 24 in of width each (NKBA), which is 8 ft of the 12 ft guest side, with knee space under the overhang and 32 to 44 in behind the stools depending on whether anyone passes.",
        guideSlug: "outdoor-kitchen-counter-height-and-depth",
        guideLabel: "Bar overhang and knee space",
      },
      {
        text: "Because the island stands free, people walk on every side. NKBA asks for a walkway of at least 36 in, and a work aisle of 42 in for one cook or 48 in for two on the cooking side.",
        guideSlug: "planning-your-outdoor-kitchen-layout",
        guideLabel: "Layout guide: aisles and walkways",
      },
      {
        text: "Give the grill landing counter on at least one side: NKBA asks for at least 15 in on one side of a cooking surface and 12 in on the other (indoor cooktop figures; defer to the grill manual). At 12 ft, a side burner as well as storage made the designer report that the storage block needed more counter, so add length before adding a second cooker.",
        guideSlug: "what-fits-in-a-12-ft-outdoor-kitchen",
        guideLabel: "What fits in a 12 ft outdoor kitchen",
      },
      {
        text: "Keep a prep section next to the sink: NKBA asks for a continuous section at least 36 in wide. On 12 ft, keep that prep counter in the plan rather than filling every inch with appliances.",
        guideSlug: "outdoor-kitchen-plumbing-and-sink-guide",
        guideLabel: "Plumbing and sink guide",
      },
      {
        text: "A freestanding island still needs its utilities brought to it: gas for the grill, water and a drain for the sink, and a GFCI-protected outlet for the fridge. Plan the routes under the patio before it is finished.",
        guideSlug: "outdoor-kitchen-electrical-requirements",
        guideLabel: "Electrical and GFCI guide",
      },
      {
        text: "Put the grill so its smoke drifts away from the seats and the house, and check the grill manual's clearances to anything that can burn nearby.",
        guideSlug: "outdoor-kitchen-distance-from-house-and-clearances",
        guideLabel: "Clearances and distance from the house",
      },
    ],
    relatedSlugs: ["small-10-ft-grill-bar", "budget-diy-8-ft-grill-island", "l-shaped-backyard-entertainer", "u-shaped-outdoor-kitchen-with-bar"],
    guideSlugs: ["outdoor-kitchen-counter-height-and-depth", "what-fits-in-a-12-ft-outdoor-kitchen", "planning-your-outdoor-kitchen-layout", "outdoor-kitchen-plumbing-and-sink-guide"],
    published: true,
    updatedAt: "2026-12-24",
  },
];

export const publishedDesigns = () => DESIGNS.filter((d) => d.published);
export const getDesign = (slug: string) => publishedDesigns().find((d) => d.slug === slug);
