import { cacheLife, cacheTag } from "next/cache";
import catalog from "@/content/calculator.json";
import { db } from "./db";
import type { IconName } from "./icons";

export type CalcItem = { id: string; name: string; subtitle: string; icon: IconName };
export type CalcRow = { name: string; icon: IconName; items: CalcItem[] };
export type CalcOption = { id: string; name: string; note: string; swatch?: string; path?: string; rect?: boolean };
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

/** A dollar range that may be shown: every field present, including a source URL and date. */
export type CitedCost = { low: number; likely: number | null; high: number; unit: string | null; source: string; sourceUrl: string; updatedAt: string };

/**
 * Cited appliance ranges from the database. An item gets a range only when an editor has entered
 * low and high costs together with the source name, URL and date. Today there are none, so the
 * calculator shows labeled placeholders and no dollar figures.
 */
export async function citedApplianceCosts(): Promise<Record<string, CitedCost>> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86_400 });
  cacheTag("appliances");
  const prisma = db();
  if (!prisma) return {};
  try {
    const rows = await prisma.appliance.findMany({
      where: { active: true, lowCost: { not: null }, highCost: { not: null }, costSource: { not: null }, costSourceUrl: { not: null }, costUpdatedAt: { not: null } },
    });
    const out: Record<string, CitedCost> = {};
    for (const r of rows) {
      if (!/^https?:\/\//.test(r.costSourceUrl!)) continue;
      out[r.id] = { low: r.lowCost!, likely: r.likelyCost, high: r.highCost!, unit: r.unit, source: r.costSource!, sourceUrl: r.costSourceUrl!, updatedAt: r.costUpdatedAt!.toISOString().slice(0, 10) };
    }
    return out;
  } catch (err) {
    console.error("[calculator] database read failed:", (err as Error).message);
    return {};
  }
}
