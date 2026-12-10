// Local check of a state license file, no database and no writes.
//   node scripts/admin/license-files-check.mjs fl|ca [path-or-url] ["Business name"]...
// Without a path it downloads the board's default file (robots.txt checked) and streams it. Prints row
// counts and, for each business name given (FL), which record the matcher would pick.
import { createFlIndexer, createCslbIndexer, flSources, caSources, loadIndexFromSources, pickFlRecord, flDisplayName } from "../lib/license-files.mjs";
import { openLicenseFile } from "../lib/licenses.mjs";

const [kind, maybeSrc, ...rest] = process.argv.slice(2);
if (!["fl", "ca"].includes(kind)) {
  console.error('usage: license-files-check.mjs fl|ca [path-or-url] ["Business name"]...');
  process.exit(1);
}
const isSource = maybeSrc && /^(https?:\/\/|[./~])/.test(maybeSrc);
const names = (isSource ? rest : [maybeSrc, ...rest]).filter(Boolean);
const sources = isSource ? [maybeSrc] : kind === "fl" ? flSources() : caSources();
const t0 = Date.now();
const { index } = await loadIndexFromSources(sources, () => (kind === "fl" ? createFlIndexer() : createCslbIndexer()), openLicenseFile);
console.log(kind.toUpperCase() + " file read in " + Math.round((Date.now() - t0) / 1000) + "s; RSS " + Math.round(process.memoryUsage().rss / 1048576) + " MB");
console.log(JSON.stringify(index.stats));
if (kind === "fl") {
  for (const name of names) {
    const m = pickFlRecord(index, { name, locality: null, postcode: null, siteLicenseNumbers: [] });
    console.log(name + " -> " + (m ? m.rec.number + " " + (m.rec.active ? "active" : "inactive") + " " + (flDisplayName(m) || "(person)") + " [" + m.rec.city + "]" : "not found"));
  }
}
