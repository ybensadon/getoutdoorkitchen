import type { PriceFile, WageStat } from "./price-data";

/** Hourly wage from the price file, two decimals, no rounding to the dollar. */
export function wageDollars(n: number): string {
  return "$" + n.toFixed(2);
}

/** Table cell: the median, with a fallback label when the figure is not the metro's. */
export function wageCell(stat: WageStat): string {
  const n = wageDollars(stat.median);
  if (stat.level === "state") return n + " (state)";
  if (stat.level === "national") return n + " (national)";
  return n;
}

function tradePhrase(stat: WageStat, stateName: string): string {
  const n = wageDollars(stat.median);
  if (stat.level === "state") return `${n}, ${stateName} (state figure, because BLS does not publish this occupation for the metro)`;
  if (stat.level === "national") return `${n}, the United States (national figure, because BLS does not publish this occupation for the metro or the state)`;
  return n;
}

/**
 * Local labor sentence for a city page. Numbers come only from the price file.
 * Returns null when the city has no electrician and brickmason wages.
 */
export function laborSentence(prices: PriceFile, slug: string, stateName: string): string | null {
  const city = prices.wages.cities[slug];
  const electrician = city?.wages.electrician;
  const brickmason = city?.wages.brickmason;
  if (!city || !electrician || !brickmason) return null;
  const e = tradePhrase(electrician, stateName);
  const b = tradePhrase(brickmason, stateName);
  return `Labor in the ${city.msaTitle} area: the Bureau of Labor Statistics (${prices.wages.release}) reports median hourly wages of ${e} for electricians and ${b} for brickmasons and blockmasons. These are wages paid to workers, not contractor rates, which add overhead and profit.`;
}

export type WageTableRow = {
  slug: string;
  name: string;
  state: string;
  area: string;
  electrician: string;
  brickmason: string;
};

/** One row per city that has wages. `cities` must already be the indexable set. Sorted by name. */
export function wageTableRows(prices: PriceFile, cities: readonly { slug: string; name: string; state: string }[]): WageTableRow[] {
  const rows: WageTableRow[] = [];
  for (const c of cities) {
    const entry = prices.wages.cities[c.slug];
    const electrician = entry?.wages.electrician;
    const brickmason = entry?.wages.brickmason;
    if (!entry || !electrician || !brickmason) continue;
    rows.push({
      slug: c.slug,
      name: c.name,
      state: c.state,
      area: entry.msaTitle,
      electrician: wageCell(electrician),
      brickmason: wageCell(brickmason),
    });
  }
  rows.sort((a, b) => a.name.localeCompare(b.name) || a.slug.localeCompare(b.slug));
  return rows;
}
