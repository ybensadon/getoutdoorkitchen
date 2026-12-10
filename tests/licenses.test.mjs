import { test } from "node:test";
import assert from "node:assert/strict";
import { parseNcResults, pickWaRecord, parseCsv, indexCslb, licensingFor, checkLicense } from "../scripts/lib/licenses.mjs";

test("NC board results: number, active flag, AKA", () => {
  const html = '<tbody><tr>\n<td>\n<a onclick="x" href="#void">L.105466</a>\n</td>\n<td style="">License</td>\n<td>\nCurrin Outdoor Living, LLC.\n</td>\n</tr>' +
    '<tr><td><a href="#void">L.69802</a> &nbsp; - &nbsp; License Not Active</td><td style="">License</td><td>Pool Authority and Outdoor Living, LLC</td></tr>' +
    '<tr><td><a href="#void">L.88573</a></td><td>License</td><td>The Pro Fixer LLC AKA: Royal Outdoor Living</td></tr>' +
    '<tr><td><a href="#void">Q.110674</a></td><td>Qualifier</td><td>Shawn Davis</td></tr></tbody>';
  const rows = parseNcResults(html);
  assert.equal(rows.length, 4);
  assert.deepEqual(rows[0], { kind: "L", number: "105466", type: "License", active: true, name: "Currin Outdoor Living, LLC.", aka: null });
  assert.equal(rows[1].active, false);
  assert.equal(rows[2].aka, "Royal Outdoor Living");
  assert.equal(rows[3].kind, "Q");
});

test("WA record picking prefers active name matches; phone alone needs a shared word", () => {
  const rows = [
    { businessname: "EMERALD OUTDOOR KITCHENS LLC", contractorlicensenumber: "EMERAOK800AB", contractorlicensestatus: "EXPIRED", phonenumber: "2065550100" },
    { businessname: "EMERALD OUTDOOR KITCHENS LLC", contractorlicensenumber: "EMERAOK811CD", contractorlicensestatus: "ACTIVE", phonenumber: "2065550100" },
    { businessname: "UNRELATED ROOFING INC", contractorlicensenumber: "UNRELRI900ZZ", contractorlicensestatus: "ACTIVE", phonenumber: "2065550100" },
  ];
  const c = { name: "Emerald Outdoor Kitchens", phone: "+12065550100", siteLicenseNumbers: [] };
  assert.equal(pickWaRecord(rows, c).contractorlicensenumber, "EMERAOK811CD");
  assert.equal(pickWaRecord([rows[2]], c), null);
});

test("CSV parser handles quotes, commas and CRLF; CSLB index matches loose headers", () => {
  assert.deepEqual(parseCsv('a,"b,c","d ""e"""\r\n1,2,3\r\n'), [["a", "b,c", 'd "e"'], ["1", "2", "3"]]);
  const idx = indexCslb('LicenseNo,BusinessName,BusinessPhone,PrimaryStatus,Classifications(s)\n1012345,"ACME PAVERS, INC.",(619) 555-0101,CLEAR,C-27|C-29\n');
  assert.equal(idx.byNumber.get("1012345").name, "ACME PAVERS, INC.");
  assert.equal(idx.byPhone.get("6195550101")[0].number, "1012345");
});

test("Texas is 'not_required' without any network call; unknown states are 'no_adapter'", async () => {
  assert.equal(licensingFor("TX").model, "not_required");
  const tx = await checkLicense({ name: "Any", region: "TX" });
  assert.equal(tx.licenseStatus, "not_required");
  assert.match(tx.licenseUrl, /sunset\.texas\.gov/);
  const co = await checkLicense({ name: "Any", region: "CO" });
  assert.equal(co.licenseStatus, "no_adapter");
  const az = await checkLicense({ name: "Any", region: "AZ" });
  assert.equal(az.licenseStatus, "no_adapter");
  assert.match(az.licenseNote, /Cloudflare/);
});
