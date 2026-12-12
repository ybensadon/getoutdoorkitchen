// State contractor-license adapters. Each adapter looks a contractor up in a public source and
// returns a normalized result. Only public records are used; we respect robots.txt and rate limits
// (politeFetch), and we never solve captchas or work around bot protection. A board that blocks
// automated access is listed in BLOCKED with the reason, and its contractors stay unverified.
import { politeFetch, robotsAllows, USER_AGENT } from "./http.mjs";
import { namesMatch, normalizeName, phoneDigits } from "./normalize.mjs";
import { decodeEntities } from "./evidence.mjs";
import {
  parseCsv, createCslbIndexer, caSources, createFlIndexer, flSources, pickFlRecord, flDisplayName, loadIndexFromSources, describeSource,
} from "./license-files.mjs";
import fs from "node:fs";

// Re-exported so callers and tests keep one import path.
export { parseCsv };

/**
 * Per-state licensing model:
 *  - adapter:      automated lookup exists (see ADAPTERS)
 *  - not_required: no statewide license for this kind of work; other evidence is required
 *  - blocked:      the board has a public lookup, but it blocks automated access (captcha/WAF)
 *  - none:         not researched yet; contractors stay "no_adapter" (unverified)
 */
export const STATE_LICENSING = {
  TX: {
    model: "not_required",
    note: "Texas has no statewide general contractor license. The Texas Residential Construction Commission, which registered home builders, was abolished on September 1, 2009. Trades such as electrical and plumbing are licensed separately, and cities may require registration.",
    sourceUrl: "https://www.sunset.texas.gov/reviews-and-reports/agencies/texas-residential-construction-commission",
  },
  WA: { model: "adapter", adapter: "wa-lni" },
  OR: { model: "adapter", adapter: "or-ccb" },
  NC: { model: "adapter", adapter: "nc-lbgc" },
  CA: { model: "adapter", adapter: "ca-cslb-file" },
  AZ: { model: "blocked", note: "AZ ROC publishes a posting list, but it and the search sit behind a Cloudflare bot challenge that blocks automated downloads (checked 2026-12-09)." },
  FL: { model: "adapter", adapter: "fl-dbpr-file" },
  NV: { model: "blocked", note: "NV State Contractors Board has no free licensee file, and its site sits behind a Cloudflare bot challenge (checked 2026-12-09)." },
};

export function licensingFor(state) {
  return STATE_LICENSING[state] || { model: "none" };
}

const today = () => new Date();
const parseDate = (s) => {
  if (!s) return null;
  const m = String(s).match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const d = m ? new Date(Date.UTC(+m[3], +m[1] - 1, +m[2])) : new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

// ---------------------------------------------------------------------------------------------
// Washington: L&I contractor license data on data.wa.gov (Open Data Commons PDDL).
// https://data.wa.gov/Labor/L-I-Contractor-License-Data-General/m8qx-ubtq
async function socrata(base, where) {
  const url = base + "?$limit=25&$where=" + encodeURIComponent(where);
  const r = await politeFetch(url, { accept: "application/json" });
  if (r.blocked) throw new Error("robots.txt disallows " + base);
  if (!r.ok) throw new Error("HTTP " + r.status + " from " + base);
  return JSON.parse(r.text());
}
const soqlString = (s) => "'" + String(s).replace(/'/g, "''") + "'";

export function pickWaRecord(rows, c) {
  const digits = phoneDigits(c.phone);
  const scored = rows
    .map((r) => {
      const byName = namesMatch(r.businessname, c.name);
      const byPhone = digits && r.phonenumber && String(r.phonenumber).replace(/\D/g, "") === digits;
      const byNumber = c.siteLicenseNumbers?.includes(String(r.contractorlicensenumber).toUpperCase());
      return { r, ok: byNumber || byName || (byPhone && namesMatchLoose(r.businessname, c.name)), active: r.contractorlicensestatus === "ACTIVE" };
    })
    .filter((x) => x.ok)
    .sort((a, b) => Number(b.active) - Number(a.active));
  return scored[0]?.r || null;
}
function namesMatchLoose(a, b) {
  const A = new Set(normalizeName(a).split(" "));
  return normalizeName(b).split(" ").some((t) => t.length > 3 && A.has(t));
}

async function waLni(c) {
  const base = "https://data.wa.gov/resource/m8qx-ubtq.json";
  const clauses = [];
  const digits = phoneDigits(c.phone);
  if (digits) clauses.push("phonenumber=" + soqlString(digits));
  for (const n of c.siteLicenseNumbers || []) clauses.push("contractorlicensenumber=" + soqlString(n));
  const core = normalizeName(c.name).toUpperCase();
  if (core) clauses.push("upper(businessname) like " + soqlString(core.split(" ").slice(0, 3).join("%") + "%"));
  const rows = clauses.length ? await socrata(base, clauses.join(" OR ")) : [];
  const rec = pickWaRecord(rows, c);
  if (!rec) return { status: "not_found", source: "wa-lni", url: "https://secure.lni.wa.gov/verify/" };
  const status = rec.contractorlicensestatus === "ACTIVE" ? "active" : "inactive";
  return {
    status,
    source: "wa-lni",
    number: rec.contractorlicensenumber,
    name: rec.businessname,
    className: [rec.contractorlicensetypecodedesc, rec.specialtycode1desc, rec.specialtycode2desc].filter(Boolean).join(" · "),
    issuedAt: parseDate(rec.licenseeffectivedate),
    expiresAt: parseDate(rec.licenseexpirationdate),
    url: "https://secure.lni.wa.gov/verify/Detail.aspx?UBI=" + encodeURIComponent(rec.ubi || "") + "&LIC=" + encodeURIComponent(rec.contractorlicensenumber) + "&SAW=",
    note: "Washington L&I contractor registration (data.wa.gov, public domain).",
  };
}

// ---------------------------------------------------------------------------------------------
// Oregon: CCB active licenses on data.oregon.gov (public domain). Only active licenses are listed,
// so "not found" means not active or not matched. The CCB search site disallows robots, so we use
// the open dataset only and link people to the CCB search page.
async function orCcb(c) {
  const base = "https://data.oregon.gov/resource/g77e-6bhs.json";
  const clauses = [];
  const digits = phoneDigits(c.phone);
  if (digits) clauses.push("phone_number=" + soqlString(digits));
  for (const n of c.siteLicenseNumbers || []) clauses.push("license_number=" + soqlString(n));
  const core = normalizeName(c.name).toUpperCase();
  if (core) clauses.push("upper(full_name) like " + soqlString(core.split(" ").slice(0, 3).join("%") + "%"));
  const rows = clauses.length ? await socrata(base, clauses.join(" OR ")) : [];
  const digitsOk = (r) => digits && String(r.phone_number || "").replace(/\D/g, "") === digits;
  const rec = rows.find((r) => (c.siteLicenseNumbers || []).includes(String(r.license_number))) ||
    rows.find((r) => namesMatch(r.full_name, c.name)) ||
    rows.find((r) => digitsOk(r) && namesMatchLoose(r.full_name, c.name));
  if (!rec) return { status: "not_found", source: "or-ccb", url: "https://search.ccb.state.or.us/search/" };
  return {
    status: "active",
    source: "or-ccb",
    number: rec.license_number,
    name: rec.full_name,
    className: rec.endorsement_text || rec.license_type || null,
    issuedAt: parseDate(rec.orig_regis_date),
    expiresAt: parseDate(rec.lic_exp_date),
    insured: !!rec.ins_company,
    url: "https://search.ccb.state.or.us/search/",
    note: "Oregon CCB active license list (data.oregon.gov, public domain). Search the CCB site by license number to see the record.",
  };
}

// ---------------------------------------------------------------------------------------------
// North Carolina: Licensing Board for General Contractors public search (portal.nclbgc.org).
// Note: NC requires a GC license for projects of $40,000 or more, so smaller builders may be unlicensed.
export function parseNcResults(html) {
  const rows = [];
  for (const m of String(html).matchAll(/<tr>\s*<td>\s*<a[^>]*>([LQ])\.(\d+)<\/a>([\s\S]*?)<\/td>\s*<td[^>]*>([^<]*)<\/td>\s*<td>([\s\S]*?)<\/td>\s*<\/tr>/g)) {
    const kind = m[1];
    const inactive = /not\s+active/i.test(m[3]);
    const owner = decodeEntities(m[5].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();
    const [name, ...aka] = owner.split(/\s*AKA:\s*/i);
    rows.push({ kind, number: m[2], type: m[4].trim(), active: !inactive, name: name.trim(), aka: aka.join(" ").trim() || null });
  }
  return rows;
}

const NC_EXTRA_DELAY_MS = 1500;
const NC_RETRY_MS = 30_000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ncLbgc(c) {
  const search = async (fields) => {
    const body = new URLSearchParams({ ClassificationDefinitionIdnt: "", AccountNumber: "", QualifierAccountNumber: "", CompanyName: "", FirstName: "", LastName: "", PhoneNumber: "", streetAddress: "", PostalCode: "", City: "", StateCode: "", ...fields });
    const post = () => politeFetch("https://portal.nclbgc.org/Public/_Search/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", "X-Requested-With": "XMLHttpRequest" }, body: body.toString() });
    // The portal answers bursts with transient HTTP 400s: go slower than the shared per-host delay
    // and retry once after a pause.
    await sleep(NC_EXTRA_DELAY_MS);
    let r = await post();
    if (!r.blocked && !r.ok && (r.status === 400 || r.status === 429 || r.status >= 500)) {
      await sleep(NC_RETRY_MS);
      r = await post();
    }
    if (r.blocked) throw new Error("robots.txt disallows portal.nclbgc.org");
    if (!r.ok) throw new Error("HTTP " + r.status + " from portal.nclbgc.org");
    return parseNcResults(r.text()).filter((x) => x.kind === "L");
  };
  let rows = [];
  for (const n of c.siteLicenseNumbers || []) rows.push(...(await search({ AccountNumber: n })));
  const core = normalizeName(c.name).split(" ").slice(0, 3).join(" ");
  if (!rows.length && core) rows = await search({ CompanyName: core });
  const rec =
    rows.find((r) => (c.siteLicenseNumbers || []).includes(r.number)) ||
    rows.find((r) => namesMatch(r.name, c.name) || (r.aka && namesMatch(r.aka, c.name)));
  if (!rec) return { status: "not_found", source: "nc-lbgc", url: "https://portal.nclbgc.org/Public/Search" };
  return {
    status: rec.active ? "active" : "inactive",
    source: "nc-lbgc",
    number: "L." + rec.number,
    name: rec.aka ? rec.name + " (AKA " + rec.aka + ")" : rec.name,
    className: "General contractor license",
    url: "https://portal.nclbgc.org/Public/Search",
    note: "NC Licensing Board for General Contractors. Search by license number on the board's site to see the record.",
  };
}

// ---------------------------------------------------------------------------------------------
// File-based adapters (California, Florida). The state publishes its licensee list as a bulk file
// (public records), so the job downloads it once per run, streams it into a small in-memory index
// (see license-files.mjs) and matches every contractor against that index. Pages never trigger a
// lookup: they read the results the job wrote to Postgres.
// Note: a name that is not found is not evidence of an invalid license, so it stays "not_found"
// (unverified) and nothing is ever marked revoked from a missing match.
const CA_URL = "https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx";
const FL_URL = "https://www.myfloridalicense.com/wl11.asp?mode=0&SID=&brd=&typ=";
const DOWNLOAD_TIMEOUT_MS = Number(process.env.INGEST_DOWNLOAD_TIMEOUT_MS || 900_000);

/**
 * Open a license file as an async iterable of string chunks: an https URL (robots.txt checked, body
 * streamed, never buffered whole) or a local path. Rejects HTML (a bot-challenge page) and short bodies.
 */
export async function* openLicenseFile(src, { fetchFn = fetch, robots = robotsAllows } = {}) {
  if (!/^https?:\/\//i.test(src)) {
    yield* fs.createReadStream(src, { encoding: "utf8" });
    return;
  }
  if (!(await robots(src))) throw new Error("robots.txt disallows the file");
  const res = await fetchFn(src, {
    headers: { "User-Agent": USER_AGENT, Accept: "text/csv,text/plain;q=0.9,*/*;q=0.5" },
    redirect: "follow",
    signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error("HTTP " + res.status);
  const type = String(res.headers.get("content-type") || "").toLowerCase();
  if (type.includes("html")) throw new Error("got an HTML page instead of the file (bot challenge or moved)");
  const expected = Number(res.headers.get("content-length") || 0);
  const encoded = !!res.headers.get("content-encoding");
  const dec = new TextDecoder("utf-8");
  let bytes = 0;
  for await (const part of res.body) {
    bytes += part.length;
    yield dec.decode(part, { stream: true });
  }
  yield dec.decode();
  if (expected && !encoded && bytes < expected) throw new Error("download cut short (" + bytes + " of " + expected + " bytes)");
}

// Loaded indexes, shared by every check in the run (adapter id -> Promise<index>).
const loaded = new Map();

/** Reset loaded indexes (tests). */
export function resetLicenseIndexes() {
  loaded.clear();
}

function loadCa(wants, { open, env }) {
  return loadIndexFromSources(caSources(env), () => createCslbIndexer(wants), open);
}
function loadFl({ open, env, minRelevant, wants = null }) {
  return loadIndexFromSources(flSources(env), () => createFlIndexer({ minRelevant, wants }), open);
}

/** Forget a loaded state file index so its memory can be reclaimed (call after that state's checks). */
export function releaseLicenseIndex(adapter) {
  loaded.delete(adapter);
}

/**
 * Load the state files that this run's contractors need, once, one after the other (never both at the
 * same time, so the peak stays at one file). Returns counts for the
 * run log. A file that cannot be loaded does not stop the run: its contractors' checks throw the
 * same error (recorded per contractor) and are retried on the next run.
 */
export async function prepareLicenseChecks(contractors, { open = openLicenseFile, env = process.env, minRelevant } = {}) {
  const counts = {};
  const jobs = [];
  const states = (adapter) => contractors.filter((c) => licensingFor(c.region).adapter === adapter);
  const ca = states("ca-cslb-file");
  if (ca.length) {
    const wants = {
      numbers: new Set(ca.flatMap((c) => c.siteLicenseNumbers || [])),
      phones: new Set(ca.map((c) => phoneDigits(c.phone)).filter(Boolean)),
    };
    const p = loadCa(wants, { open, env });
    loaded.set("ca-cslb-file", p);
    jobs.push(p.then((r) => {
      counts.ca_file_rows = r.index.stats.rows;
      counts.ca_file_matched_rows = r.index.stats.kept;
      if (r.failures.length) console.warn("[licenses] California: used " + describeSource(r.source) + " after: " + r.failures.join("; "));
    }, () => {}));
  }
  await Promise.all(jobs);
  jobs.length = 0;
  const fl = states("fl-dbpr-file");
  if (fl.length) {
    const p = loadFl({ open, env, minRelevant });
    loaded.set("fl-dbpr-file", p);
    jobs.push(p.then((r) => {
      Object.assign(counts, Object.fromEntries(Object.entries(r.index.stats).map(([k, v]) => ["fl_file_" + k, v])));
      if (r.failures.length) console.warn("[licenses] Florida: used " + describeSource(r.source) + " after: " + r.failures.join("; "));
    }, () => {}));
  }
  await Promise.all(jobs);
  return counts;
}

async function indexFor(adapter, c) {
  if (!loaded.has(adapter)) {
    // Not prepared (a single recheck): load for just this contractor and do not keep it.
    const wants = { numbers: new Set(c.siteLicenseNumbers || []), phones: new Set([phoneDigits(c.phone)].filter(Boolean)) };
    const env = process.env;
    const r = await (adapter === "ca-cslb-file" ? loadCa(wants, { open: openLicenseFile, env }) : loadFl({ open: openLicenseFile, env }));
    return r.index;
  }
  return (await loaded.get(adapter)).index;
}

async function caCslbFile(c) {
  const idx = await indexFor("ca-cslb-file", c);
  const cands = [
    ...(c.siteLicenseNumbers || []).map((n) => idx.byNumber.get(n)).filter(Boolean),
    ...(idx.byPhone.get(phoneDigits(c.phone) || "") || []),
  ];
  const rec = cands.find((r) => namesMatch(r.name, c.name)) || null;
  const mismatch = !rec && cands.length ? cands[0] : null;
  if (mismatch) return { status: "name_mismatch", source: "ca-cslb-file", number: mismatch.number, name: mismatch.name, url: CA_URL };
  if (!rec) return { status: "not_found", source: "ca-cslb-file", url: CA_URL };
  return {
    status: /active|clear/i.test(rec.status) ? "active" : "inactive",
    source: "ca-cslb-file",
    number: rec.number,
    name: rec.name,
    className: rec.cls || null,
    issuedAt: parseDate(rec.issued),
    expiresAt: parseDate(rec.expires),
    url: "https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/LicenseDetail.aspx?LicNum=" + encodeURIComponent(rec.number),
    note: "CSLB License Master file (California Contractors State License Board public data portal).",
  };
}

async function flDbprFile(c) {
  const idx = await indexFor("fl-dbpr-file", c);
  const m = pickFlRecord(idx, c);
  if (!m) return { status: "not_found", source: "fl-dbpr-file", url: FL_URL };
  if (m.mismatch) return { status: "name_mismatch", source: "fl-dbpr-file", number: m.rec.number, url: FL_URL };
  const registered = m.rec.occ.startsWith("R");
  return {
    status: m.rec.active ? "active" : "inactive",
    source: "fl-dbpr-file",
    number: m.rec.number,
    name: flDisplayName(m),
    className: m.rec.className,
    issuedAt: parseDate(m.rec.original || m.rec.effective),
    expiresAt: parseDate(m.rec.expires),
    url: FL_URL,
    note:
      "Florida DBPR Construction Industry Licensing Board license file (public record, Chapter 119)." +
      (registered ? " A registered contractor is registered with the state but licensed through a local jurisdiction." : "") +
      " Search the board's site by license number to see the record.",
  };
}

export const ADAPTERS = { "wa-lni": waLni, "or-ccb": orCcb, "nc-lbgc": ncLbgc, "ca-cslb-file": caCslbFile, "fl-dbpr-file": flDbprFile };

export { indexCslb } from "./license-files.mjs";

/**
 * Check one contractor. Returns the fields to write on Contractor (license*), never throws for
 * "not found"; throws on network errors so the caller can record them and retry next run.
 */
export async function checkLicense(c) {
  const state = c.region;
  const model = licensingFor(state);
  const base = { licenseState: state, licenseCheckedAt: today() };
  if (model.model === "not_required") {
    return { ...base, licenseStatus: "not_required", licenseSource: state.toLowerCase() + "-none", licenseNumber: null, licenseName: null, licenseClass: null, licenseUrl: model.sourceUrl, licenseNote: model.note };
  }
  if (model.model !== "adapter") {
    return { ...base, licenseStatus: "no_adapter", licenseSource: null, licenseNote: model.note || "No automated license lookup for this state yet." };
  }
  const r = await ADAPTERS[model.adapter](c);
  return {
    ...base,
    licenseStatus: r.status,
    licenseSource: r.source,
    licenseNumber: r.number ?? null,
    licenseName: r.name ?? null,
    licenseClass: r.className ?? null,
    licenseUrl: r.url ?? null,
    licenseIssuedAt: r.issuedAt ?? null,
    licenseExpiresAt: r.expiresAt ?? null,
    licenseNote: r.note ?? null,
    ...(r.insured != null ? { insuredFlag: r.insured } : {}),
  };
}
