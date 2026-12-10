/** Display helpers for contractor listings. */

const CATEGORY_LABELS: Record<string, string> = {
  landscaping: "Landscaping",
  landscape_architect: "Landscape design",
  masonry_concrete: "Masonry & concrete",
  masonry_contractor: "Masonry",
  stone_and_masonry: "Stone & masonry",
  patio_covers: "Patios & covers",
  paving_contractor: "Paving & hardscape",
  deck_and_railing_sales_service: "Decks & railings",
  fireplace_service: "Fireplaces",
  kitchen_remodeling: "Kitchen remodeling",
  contractor: "Contractor",
  building_contractor: "Building contractor",
  general_contractor: "General contractor",
  building_or_construction_service: "Construction",
  altering_and_remodeling_contractor: "Remodeling",
  pool_and_hot_tub_service: "Pools & spas",
  swimming_pool: "Pools",
  pool_cleaning: "Pools",
  countertop_installation: "Countertops",
  carpenter: "Carpentry",
};

export function categoryLabel(categories: string[]): string {
  const labels = [...new Set(categories.map((c) => CATEGORY_LABELS[c]).filter(Boolean))];
  return labels.slice(0, 2).join(" · ") || "Outdoor living";
}

const BOARDS: Record<string, string> = {
  "wa-lni": "Washington L&I",
  "or-ccb": "Oregon CCB",
  "nc-lbgc": "NC Licensing Board for General Contractors",
  "ca-cslb-file": "California CSLB",
  "fl-dbpr-file": "Florida DBPR",
};

export function licenseBoardName(source: string | null): string {
  return (source && BOARDS[source]) || "State";
}

export function formatDate(d: Date | string): string {
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

export function formatPhone(e164: string | null): string | null {
  const d = e164?.replace(/^\+1/, "");
  return d && d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : null;
}

export function milesFrom(km: number): string {
  const mi = km * 0.621371;
  return mi < 1 ? "1 mi" : `${Math.round(mi)} mi`;
}
