#!/usr/bin/env node
// Upserts the calculator catalog (src/content/calculator.json: 9 rows, 79 items) into Appliance.
// Only names, rows, order and icons are written. Cost fields (lowCost, likelyCost, highCost, unit,
// costSource, costSourceUrl, costUpdatedAt) are never touched: an editor fills them only from a
// dated, cited source. Items removed from the catalog are marked inactive, not deleted.
// Usage: DATABASE_URL=... node scripts/seed-appliances.mjs   (idempotent)
import fs from "node:fs";
import { requireDatabase } from "./lib/db.mjs";

const catalog = JSON.parse(fs.readFileSync(new URL("../src/content/calculator.json", import.meta.url), "utf8"));
const prisma = requireDatabase("seed-appliances");
try {
  const ids = [];
  for (const row of catalog.rows) {
    for (const [i, it] of row.items.entries()) {
      ids.push(it.id);
      const data = { category: row.name, sortOrder: i, name: it.name, subtitle: it.subtitle, icon: it.icon, active: true };
      await prisma.appliance.upsert({ where: { id: it.id }, update: data, create: { id: it.id, ...data } });
    }
  }
  const off = await prisma.appliance.updateMany({ where: { id: { notIn: ids }, active: true }, data: { active: false } });
  const priced = await prisma.appliance.count({ where: { costSource: { not: null }, costSourceUrl: { not: null }, lowCost: { not: null }, highCost: { not: null } } });
  console.log("[seed-appliances] " + ids.length + " items in " + catalog.rows.length + " rows; " + off.count + " deactivated; " + priced + " with cited prices");
} finally {
  await prisma.$disconnect();
}
