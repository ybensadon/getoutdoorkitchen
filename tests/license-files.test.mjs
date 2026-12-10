import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import {
  createCsvParser, parseCsv, parseFlRow, createFlIndexer, pickFlRecord, flDisplayName, flNumberKey, flSources, caSources,
  createCslbIndexer, indexCslb, loadIndexFromSources, CSLB_DEFAULT_URL, FL_DEFAULT_URL, describeSource,
} from "../scripts/lib/license-files.mjs";
import { checkLicense, prepareLicenseChecks, resetLicenseIndexes, openLicenseFile, licensingFor } from "../scripts/lib/licenses.mjs";
import { extractLicenseNumbers } from "../scripts/lib/evidence.mjs";

// Florida rows: no header, 22 columns (board, occupation, licensee, DBA, class, address 1-3, city, state,
// zip, county, license no., primary, secondary, original, effective, expiration, blank, renewal, alt no., blank).
const flRow = (o) => {
  const f = { occ: "CGC", name: "SMITH, JOHN A", dba: "", cls: "", city: "TAMPA", zip: "33602", lic: "1234567", primary: "C", secondary: "A", orig: "01/02/2005", eff: "09/01/2026", exp: "08/31/2028", alt: null, ...o };
  const alt = f.alt ?? f.occ + f.lic;
  const q = (v) => '"' + String(v).replace(/"/g, '""') + '"';
  return [ "06", f.occ, f.name, f.dba, f.cls, "1 MAIN ST", "", "", f.city, "FL", f.zip, "29", f.lic, f.primary, f.secondary, f.orig, f.eff, f.exp, "", "", alt, "" ].map(q).join(",");
};
const FIXTURE = [
  flRow({ name: "SMITH, JOHN A", dba: "SUNCOAST OUTDOOR KITCHENS LLC", lic: "1234567" }), // active, DBA match
  flRow({ occ: "CBC", name: "ACME BUILDERS INC", lic: "0006261", alt: "CBC006261", city: "OCALA", zip: "34471" }), // active, business name
  flRow({ occ: "CRC", name: "LOPEZ, MARIA", dba: "INDIVIDUAL", lic: "1111111" }), // INDIVIDUAL is not a trade name
  flRow({ occ: "RG", name: "REG, ROB", dba: "BAYSIDE PAVERS AND GRILLS", lic: "0012345", alt: "RG0012345", city: "ST PETERSBURG", zip: "33701" }),
  flRow({ occ: "CGC", name: "GONE, GUS", dba: "SUNSET PATIOS LLC", lic: "2222222", primary: "C", secondary: "I", city: "MIAMI", zip: "33101" }), // inactive
  flRow({ occ: "CGC", name: "SUSP, SAM", dba: "WESTSIDE PATIOS LLC", lic: "3333333", primary: "S", secondary: "A", city: "MIAMI", zip: "33101" }), // primary not current
  flRow({ occ: "SCC", cls: "SM", name: "STONE, SAL", dba: "JI MASONRY SOLUTIONS LLC", lic: "131153283", alt: "SCC131153283", city: "SAFETY HARBOR", zip: "34695" }),
  flRow({ occ: "SCC", cls: "PLC", name: "PLUMB, PAT", dba: "PLUMB CO", lic: "999999999", alt: "SCC999999999" }), // other specialty
  flRow({ occ: "QB", name: "SUNCOAST OUTDOOR KITCHENS LLC", lic: "", alt: "" }),
  flRow({ occ: "FRO", name: "FRO, FRED", lic: "0000221", alt: "FRO221" }),
  flRow({ occ: "CCC", name: "ROOF, RICK", dba: "ROOF CO", lic: "5555555" }), // roofing: not relevant
  flRow({ occ: "CGC", name: "TWIN, TOM", dba: "PREMIER OUTDOOR LIVING", lic: "4444441", city: "MIAMI", zip: "33101" }),
  flRow({ occ: "CBC", name: "OTHER, OLIVE", dba: "PREMIER OUTDOOR LIVING", lic: "4444442", city: "JACKSONVILLE", zip: "32202" }),
].join("\r\n") + "\r\n";

const flIndex = (text = FIXTURE) => {
  const ix = createFlIndexer({ minRelevant: 1 });
  ix.write(text);
  return ix.end();
};
async function* chunks(text, size) {
  for (let i = 0; i < text.length; i += size) yield text.slice(i, i + size);
}

test("streaming CSV parser matches parseCsv for any chunk size (quotes, doubled quotes, CRLF, newline in quotes)", () => {
  const text = 'a,"b,c","d ""e"""\r\n1,"two\nlines",3\r\n\r\nlast,row';
  const expected = parseCsv(text);
  assert.deepEqual(expected[0], ["a", "b,c", 'd "e"']);
  assert.deepEqual(expected[1], ["1", "two\nlines", "3"]);
  for (const size of [1, 2, 3, 5, 7, 64]) {
    const rows = [];
    const p = createCsvParser((r) => rows.push(r));
    for (let i = 0; i < text.length; i += size) p.write(text.slice(i, i + size));
    p.end();
    assert.deepEqual(rows, expected, "chunk size " + size);
  }
});

test("Florida row parsing: relevant classes, QB/FRO skipped, SCC only for SM, INDIVIDUAL is not a DBA", () => {
  const rows = parseCsv(FIXTURE);
  const parsed = rows.map(parseFlRow);
  assert.equal(parsed[0].rec.number, "CGC1234567");
  assert.equal(parsed[0].rec.className, "Certified General Contractor");
  assert.equal(parsed[0].rec.dba, "SUNCOAST OUTDOOR KITCHENS LLC");
  assert.equal(parsed[2].rec.dba, ""); // INDIVIDUAL
  assert.equal(parsed[3].rec.className, "Registered General Contractor");
  assert.equal(parsed[6].rec.className, "Specialty Structural Masonry Contractor");
  assert.equal(parsed[7].skip, "other"); // SCC but not SM
  assert.equal(parsed[8].skip, "qb");
  assert.equal(parsed[9].skip, "fro");
  assert.equal(parsed[10].skip, "other"); // CCC roofing
  assert.equal(parseFlRow(["06", "CGC"]).skip, "malformed");
});

test("Florida status filter: active is primary C and secondary A only", () => {
  const byNumber = (n) => parseFlRow(parseCsv(FIXTURE).find((r) => r[20] === n)).rec;
  assert.equal(byNumber("CGC1234567").active, true);
  assert.equal(byNumber("CGC2222222").active, false); // C / I
  assert.equal(byNumber("CGC3333333").active, false); // S / A
  const { stats } = flIndex();
  assert.equal(stats.rows, 13);
  assert.equal(stats.relevant, 9);
  assert.equal(stats.active, 7);
  assert.equal(stats.skipped_qb, 1);
  assert.equal(stats.skipped_fro, 1);
  assert.equal(stats.malformed, 0);
});

test("Florida indexer reads the same result from tiny chunks as from one string", async () => {
  const ix = createFlIndexer({ minRelevant: 1 });
  for await (const c of chunks(FIXTURE, 13)) ix.write(c);
  assert.deepEqual(ix.end().stats, flIndex().stats);
});

test("Florida indexer refuses a wrong layout or a truncated file instead of verifying nobody", () => {
  const bad = createFlIndexer({ minRelevant: 1 });
  bad.write('"a","b"\n"c","d"\n');
  assert.throws(() => bad.end(), /unexpected column layout/);
  const small = createFlIndexer();
  small.write(FIXTURE);
  assert.throws(() => small.end(), /truncated or changed/);
});

test("Florida matching: DBA or business name in the same city/ZIP; license number shown is the alt number", () => {
  const idx = flIndex();
  let m = pickFlRecord(idx, { name: "Suncoast Outdoor Kitchens", locality: "Tampa", postcode: "33602", siteLicenseNumbers: [] });
  assert.equal(m.rec.number, "CGC1234567");
  assert.equal(m.matchedBy, "dba");
  assert.equal(flDisplayName(m), "SUNCOAST OUTDOOR KITCHENS LLC"); // trade name, not the person
  m = pickFlRecord(idx, { name: "Acme Builders", locality: "Ocala", postcode: null, siteLicenseNumbers: [] });
  assert.equal(m.rec.number, "CBC006261");
  assert.equal(flDisplayName(m), "ACME BUILDERS INC");
  m = pickFlRecord(idx, { name: "Lopez Maria", locality: "Tampa", postcode: "33602", siteLicenseNumbers: [] });
  assert.equal(flDisplayName(m), null); // person name is never displayed
  // Not found is not revoked.
  assert.equal(pickFlRecord(idx, { name: "Nobody Outdoor Kitchens", locality: "Tampa", postcode: "33602", siteLicenseNumbers: [] }), null);
});

test("Florida matching: an inactive license reports inactive; same name in another city needs to be unique", () => {
  const idx = flIndex();
  const gone = pickFlRecord(idx, { name: "Sunset Patios", locality: "Miami", postcode: "33101", siteLicenseNumbers: [] });
  assert.equal(gone.rec.active, false);
  // Exact same name statewide, one licensee: accepted even when the license address is in another city.
  const far = pickFlRecord(idx, { name: "Sunset Patios LLC", locality: "Orlando", postcode: "32801", siteLicenseNumbers: [] });
  assert.equal(far.rec.number, "CGC2222222");
  // Two different licensees share a trade name: without a city or ZIP match nobody is picked.
  assert.equal(pickFlRecord(idx, { name: "Premier Outdoor Living", locality: "Orlando", postcode: "32801", siteLicenseNumbers: [] }), null);
  assert.equal(pickFlRecord(idx, { name: "Premier Outdoor Living", locality: "Jacksonville", postcode: "32202", siteLicenseNumbers: [] }).rec.number, "CBC4444442");
  // Partial name overlap in a different city is not enough.
  assert.equal(pickFlRecord(idx, { name: "Suncoast Outdoor Living Group", locality: "Orlando", postcode: "32801", siteLicenseNumbers: [] }), null);
});

test("Florida matching by a license number printed on the site, with or without leading zeros", () => {
  const idx = flIndex();
  assert.equal(flNumberKey("CBC 0006261"), flNumberKey("CBC006261"));
  const c = { name: "Acme Builders", locality: "Orlando", postcode: "32801", siteLicenseNumbers: ["CBC0006261"] };
  assert.equal(pickFlRecord(idx, c).rec.number, "CBC006261");
  const mismatch = pickFlRecord(idx, { ...c, name: "Totally Different Name" });
  assert.equal(mismatch.mismatch, true);
  assert.deepEqual(extractLicenseNumbers("State Certified General Contractor CGC1234567 | RG 0012345 | call 813-555-0100", "FL"), ["CGC1234567", "RG0012345"]);
});

test("California: default is the CSLB direct download; CSLB_MASTER_CSV overrides and falls back", () => {
  assert.deepEqual(caSources({}), [CSLB_DEFAULT_URL]);
  assert.match(CSLB_DEFAULT_URL, /cslb\.ca\.gov\/OnlineServices\/DataPortal\/DownLoadFile\.ashx\?fName=MasterLicenseData&type=C$/);
  assert.deepEqual(caSources({ CSLB_MASTER_CSV: "/data/master.csv" }), ["/data/master.csv", CSLB_DEFAULT_URL]);
  assert.deepEqual(caSources({ CSLB_MASTER_CSV: CSLB_DEFAULT_URL }), [CSLB_DEFAULT_URL]);
  assert.deepEqual(flSources({}), [FL_DEFAULT_URL]);
  assert.equal(describeSource(CSLB_DEFAULT_URL), "https://www.cslb.ca.gov/OnlineServices/DataPortal/DownLoadFile.ashx");
});

const CA_CSV = "LicenseNo,BusinessName,BusinessPhone,PrimaryStatus,Classifications(s)\n1012345,\"ACME PAVERS, INC.\",(619) 555-0101,CLEAR,C-27|C-29\n2000001,OTHER CO,(310) 555-0100,CLEAR,B\n";

test("California loader: falls back to the next source when a download fails, and reports every failure", async () => {
  const tried = [];
  const open = (src) => {
    tried.push(src);
    if (src === "/stale/override.csv") return (async function* () { throw new Error("ENOENT"); })();
    if (src === CSLB_DEFAULT_URL) return chunks(CA_CSV, 9);
    throw new Error("unexpected " + src);
  };
  const r = await loadIndexFromSources(["/stale/override.csv", CSLB_DEFAULT_URL], () => createCslbIndexer(), open);
  assert.deepEqual(tried, ["/stale/override.csv", CSLB_DEFAULT_URL]);
  assert.equal(r.source, CSLB_DEFAULT_URL);
  assert.equal(r.failures.length, 1);
  assert.equal(r.index.byNumber.get("1012345").name, "ACME PAVERS, INC.");
  await assert.rejects(
    loadIndexFromSources(["/a.csv", "https://x.test/f.csv?token=SECRET"], () => createCslbIndexer(), () => (async function* () { throw new Error("HTTP 403"); })()),
    (e) => /a\.csv: ENOENT|a\.csv: HTTP 403/.test(e.message) && /x\.test\/f\.csv: HTTP 403/.test(e.message) && !/SECRET/.test(e.message),
  );
});

test("California indexer keeps only wanted rows when given wants (memory), all rows otherwise", () => {
  const all = indexCslb(CA_CSV);
  assert.equal(all.stats.kept, 2);
  const some = indexCslb(CA_CSV, { numbers: new Set(), phones: new Set(["3105550100"]) });
  assert.equal(some.stats.rows, 2);
  assert.equal(some.stats.kept, 1);
  assert.equal(some.byPhone.get("3105550100")[0].number, "2000001");
  assert.throws(() => indexCslb("foo,bar\n1,2\n"), /license number or business name column not found/);
});

test("openLicenseFile streams a download, checks robots, and rejects HTML pages and short bodies (no network)", async () => {
  const body = (parts) => new ReadableStream({ start(c) { for (const p of parts) c.enqueue(new TextEncoder().encode(p)); c.close(); } });
  const resp = (parts, headers = {}, status = 200) => new Response(body(parts), { status, headers });
  const ok = async () => true;
  const read = async (it) => { let s = ""; for await (const c of it) s += c; return s; };
  assert.equal(await read(openLicenseFile("https://x.test/f.csv", { fetchFn: async () => resp(["a,b\n", "1,2\n"], { "content-type": "text/csv" }), robots: ok })), "a,b\n1,2\n");
  await assert.rejects(read(openLicenseFile("https://x.test/f.csv", { fetchFn: async () => resp(["<html>"], { "content-type": "text/html" }), robots: ok })), /HTML page/);
  await assert.rejects(read(openLicenseFile("https://x.test/f.csv", { fetchFn: async () => resp(["x"], { "content-type": "text/csv" }, 403), robots: ok })), /HTTP 403/);
  await assert.rejects(read(openLicenseFile("https://x.test/f.csv", { fetchFn: async () => resp(["abc"], { "content-type": "text/csv", "content-length": "10" }), robots: ok })), /cut short/);
  await assert.rejects(read(openLicenseFile("https://x.test/f.csv", { fetchFn: async () => assert.fail("must not fetch"), robots: async () => false })), /robots\.txt/);
});

beforeEach(() => resetLicenseIndexes());

test("checkLicense for FL and CA uses the prepared file index (no network, no per-contractor lookup)", async () => {
  assert.equal(licensingFor("FL").adapter, "fl-dbpr-file");
  assert.equal(licensingFor("CA").adapter, "ca-cslb-file");
  assert.equal(licensingFor("AZ").model, "blocked");
  assert.equal(licensingFor("NV").model, "blocked");
  const opened = [];
  const open = (src) => {
    opened.push(src);
    return chunks(src === CSLB_DEFAULT_URL ? CA_CSV : FIXTURE, 50);
  };
  const fl = { name: "Suncoast Outdoor Kitchens", region: "FL", locality: "Tampa", postcode: "33602", phone: null, siteLicenseNumbers: [] };
  const ca = { name: "Acme Pavers", region: "CA", locality: "San Diego", postcode: "92101", phone: "+16195550101", siteLicenseNumbers: [] };
  const counts = await prepareLicenseChecks([fl, ca, { ...fl, name: "Another" }], { open, env: {}, minRelevant: 1 });
  assert.deepEqual(opened.sort(), [CSLB_DEFAULT_URL, FL_DEFAULT_URL].sort()); // each file is read once
  assert.equal(counts.fl_file_relevant, 9);
  assert.equal(counts.ca_file_matched_rows, 1);
  const f = await checkLicense(fl);
  assert.equal(f.licenseStatus, "active");
  assert.equal(f.licenseNumber, "CGC1234567");
  assert.equal(f.licenseClass, "Certified General Contractor");
  assert.equal(f.licenseSource, "fl-dbpr-file");
  assert.equal(f.licenseName, "SUNCOAST OUTDOOR KITCHENS LLC");
  assert.ok(f.licenseCheckedAt instanceof Date);
  assert.equal(f.licenseExpiresAt.toISOString().slice(0, 10), "2028-08-31");
  assert.equal((await checkLicense({ ...fl, name: "Nobody At All" })).licenseStatus, "not_found");
  const c = await checkLicense(ca);
  assert.equal(c.licenseStatus, "active");
  assert.equal(c.licenseNumber, "1012345");
  const reg = await checkLicense({ ...fl, name: "Bayside Pavers and Grills", locality: "St. Petersburg", postcode: "33701" });
  assert.equal(reg.licenseNumber, "RG0012345");
  assert.match(reg.licenseNote, /registered with the state but licensed through a local jurisdiction/);
});

test("a file that cannot be loaded makes checks throw (retried next run), never 'not found'", async () => {
  const open = () => (async function* () { throw new Error("HTTP 503"); })();
  const fl = { name: "Any", region: "FL", locality: "Tampa", postcode: null, siteLicenseNumbers: [] };
  await prepareLicenseChecks([fl], { open, env: {}, minRelevant: 1 });
  await assert.rejects(checkLicense(fl), /license file unavailable/);
});
