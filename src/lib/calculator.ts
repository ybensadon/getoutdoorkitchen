import { cacheLife, cacheTag } from "next/cache";
import catalog from "@/content/calculator.json";
import priceFile from "@/content/prices.json";
import { db } from "./db";
import type { IconName } from "./icons";
import { mergePrices, type PriceFile } from "./price-data";

export type CalcItem = { id: string; name: string; short?: string; subtitle: string; icon: IconName };
export type CalcRow = { name: string; icon: IconName; items: CalcItem[] };
export type CalcOption = { id: string; name: string; short?: string; note: string; swatch?: string; path?: string; rect?: boolean };
export type CalcCatalog = {
  layouts: CalcOption[];
  covers: CalcOption[];
  countertops: CalcOption[];
  bases: CalcOption[];
  distances: CalcOption[];
  fuels: CalcOption[];
  defaults: { layout: string; ft: number; cover: string; top: string; base: string; dist: string; fuel: string; items: string[] };
  rows: CalcRow[];
};

export const CATALOG = catalog as unknown as CalcCatalog;
export const ALL_ITEMS = CATALOG.rows.flatMap((r) => r.items);
/** The last catalog row (gas, power, water and the like) is the Utilities line. */
export const UTILITY_IDS = CATALOG.rows[CATALOG.rows.length - 1].items.map((i) => i.id);

export const PRICE_FILE = priceFile as unknown as PriceFile;

/**
 * Calculator prices: the monthly snapshot in the PriceSnapshot table (written by scripts/prices/refresh.mjs), entry
 * by entry, with src/content/prices.json as the seed and fallback. No database (build time), an empty table or a
 * failed read all give the file, so the calculator always has its sourced ranges.
 */
export async function loadPrices(): Promise<{ prices: PriceFile; from: "db" | "file" | "mixed" }> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 3600, expire: 86_400 });
  cacheTag("prices");
  const prisma = db();
  if (!prisma) return { prices: PRICE_FILE, from: "file" };
  try {
    const row = await prisma.priceSnapshot.findUnique({ where: { id: "current" } });
    return mergePrices(row?.data ?? null, PRICE_FILE);
  } catch (err) {
    console.error("[calculator] price snapshot read failed:", (err as Error).message);
    return { prices: PRICE_FILE, from: "file" };
  }
}
