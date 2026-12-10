// Streaming readers for state license files (bulk public records), used by the monthly licenses job.
// Nothing here touches the network or the database directly: callers pass in a chunk source, so the
// parsers are unit-tested with small fixtures (tests/license-files.test.mjs).
//
// Why files: the jobs run on a schedule and write results to Postgres; pages read the database and
// never look a license up at request time. A state file is downloaded once per run, streamed through
// an incremental CSV parser (so memory stays flat, well under the 512 MB cron plan) and reduced to
// the few records that matter.
import { namesMatch, normalizeName, nameTokens } from "./normalize.mjs";

// ---------------------------------------------------------------------------------------------
// Incremental CSV parser (RFC 4180 style: quotes, doubled quotes, CRLF, newlines inside quotes).
// write() accepts string chunks split anywhere; onRow receives each finished row (string[]).
const DELIM = /["\r\n,]/g;
export function createCsvParser(onRow) {
  let row = [];
  let field = "";
  let q = false; // inside a quoted field
  let qq = false; // the last chunk ended on a quote seen inside a quoted field
  let skipLf = false; // the last chunk ended on a CR
  return {
    write(chunk) {
      const n = chunk.length;
      let i = 0;
      while (i < n) {
        if (skipLf) {
          skipLf = false;
          if (chunk[i] === "\n") {
            i++;
            continue;
          }
        }
        if (qq) {
          qq = false;
          if (chunk[i] === '"') {
            field += '"';
            i++;
            continue;
          }
          q = false;
        }
        if (q) {
          const j = chunk.indexOf('"', i);
          if (j < 0) {
            field += chunk.slice(i);
            return;
          }
          field += chunk.slice(i, j);
          i = j + 1;
          if (i >= n) qq = true;
          else if (chunk[i] === '"') {
            field += '"';
            i++;
          } else q = false;
          continue;
        }
        DELIM.lastIndex = i;
        const m = DELIM.exec(chunk);
        if (!m) {
          field += chunk.slice(i);
          return;
        }
        field += chunk.slice(i, m.index);
        i = m.index + 1;
        const ch = m[0];
        if (ch === '"') q = true;
        else if (ch === ",") {
          row.push(field);
          field = "";
        } else {
          row.push(field);
          onRow(row);
          row = [];
          field = "";
          if (ch === "\r") {
            if (i < n) {
              if (chunk[i] === "\n") i++;
            } else skipLf = true;
          }
        }
      }
    },
    end() {
      qq = false;
      q = false;
      if (field || row.length) {
        row.push(field);
        onRow(row);
      }
      row = [];
      field = "";
    },
  };
}

/** Parse a whole CSV string (small inputs and tests). */
export function parseCsv(text) {
  const rows = [];
  const p = createCsvParser((r) => rows.push(r));
  p.write(String(text));
  p.end();
  return rows;
}

/** Feed an async iterable of string chunks through an indexer ({ write, end }) and return its result. */
export async function feed(chunks, indexer) {
  for await (const chunk of chunks) indexer.write(chunk);
  return indexer.end();
}

/** Short, secret-free label for a source in logs and errors (no query string). */
export function describeSource(src) {
  try {
    const u = new URL(src);
    return u.origin + u.pathname;
  } catch {
    return String(src).split("/").pop() || String(src);
  }
}

/**
 * Try each source in order (an override first, then the default download) and return the first
 * index that loads. makeIndexer() returns a fresh { write, end }; open(src) returns an async
 * iterable of string chunks. Throws one error that lists every failure when all of them fail.
 */
export async function loadIndexFromSources(sources, makeIndexer, open) {
  const failures = [];
  for (const src of sources) {
    try {
      const index = await feed(open(src), makeIndexer());
      return { index, source: src, failures };
    } catch (e) {
      failures.push(describeSource(src) + ": " + String(e?.message || e).slice(0, 200));
    }
  }
  throw new Error("license file unavailable (" + failures.join("; ") + ")");
}

// ---------------------------------------------------------------------------------------------
// California: CSLB License Master file (public data portal, public domain).
export const CSLB_DEFAULT_URL = "https://www.cslb.ca.gov/OnlineServices/DataPortal/DownLoadFile.ashx?fName=MasterLicenseData&type=C";

/** Sources to try for California, override first. CSLB_MASTER_CSV may be a path or an https URL. */
export function caSources(env = process.env) {
  const override = String(env.CSLB_MASTER_CSV || "").trim();
  return [...new Set([override, CSLB_DEFAULT_URL].filter(Boolean))];
}

/**
 * Header-driven CSLB indexer. With wants = { numbers:Set, phones:Set } only rows whose license
 * number or phone is wanted are kept (the full file has about 245,000 rows); without wants all rows
 * are kept. Column names are matched loosely.
 */
export function createCslbIndexer(wants = null) {
  let ix = null;
  let rows = 0;
  const byNumber = new Map();
  const byPhone = new Map();
  const parser = createCsvParser((r) => {
    if (!ix) {
      const head = r.map((h) => h.trim().toLowerCase());
      const col = (re) => head.findIndex((h) => re.test(h));
      ix = {
        number: col(/^lic(ense)?\s*(no|num|number)/), name: col(/business\s*name/), phone: col(/phone/), status: col(/(primary\s*)?status/),
        cls: col(/classif/), issued: col(/issue/), expires: col(/expir/),
      };
      if (ix.number < 0 || ix.name < 0) throw new Error("CSLB file: license number or business name column not found");
      return;
    }
    rows++;
    const number = (r[ix.number] || "").trim();
    if (!number) return;
    const phone = ix.phone >= 0 ? (r[ix.phone] || "").replace(/\D/g, "").slice(-10) : "";
    if (wants && !wants.numbers.has(number) && !(phone && wants.phones.has(phone))) return;
    const rec = { number: own(number), name: own((r[ix.name] || "").trim()), phone, status: ix.status >= 0 ? r[ix.status] : "", cls: ix.cls >= 0 ? r[ix.cls] : "", issued: ix.issued >= 0 ? r[ix.issued] : "", expires: ix.expires >= 0 ? r[ix.expires] : "" };
    byNumber.set(number, rec);
    if (phone) byPhone.set(phone, [...(byPhone.get(phone) || []), rec]);
  });
  return {
    write: (c) => parser.write(c),
    end() {
      parser.end();
      if (!ix) throw new Error("CSLB file: empty or no header row");
      return { byNumber, byPhone, stats: { rows, kept: byNumber.size } };
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Florida: DBPR Construction Industry Licensing Board file (Chapter 119 public record, no header row).
// https://www2.myfloridalicense.com/construction-industry/public-records/
export const FL_DEFAULT_URL = "https://www2.myfloridalicense.com/sto/file_download/extracts/CONSTRUCTIONLICENSE_1.csv";

/** Sources to try for Florida, override first (FL_CONSTRUCTION_CSV: a path or an https URL). */
export function flSources(env = process.env) {
  const override = String(env.FL_CONSTRUCTION_CSV || "").trim();
  return [...new Set([override, FL_DEFAULT_URL].filter(Boolean))];
}

// Column positions (0-based) in CONSTRUCTIONLICENSE_1.csv.
export const FL_COL = { board: 0, occ: 1, name: 2, dba: 3, cls: 4, city: 8, state: 9, zip: 10, licNo: 12, primary: 13, secondary: 14, orig: 15, effective: 16, expires: 17, alt: 20 };

// Occupation codes we keep: certified (statewide) and registered (local) general, building and
// residential contractors. Specialty contractors (SCC) only when their class is SM, structural masonry.
// QB (qualifying business) rows have no license number and FRO (financially responsible officer)
// rows are not licenses, so both are skipped.
export const FL_OCCUPATIONS = {
  CGC: "Certified General Contractor",
  CBC: "Certified Building Contractor",
  CRC: "Certified Residential Contractor",
  RG: "Registered General Contractor",
  RB: "Registered Building Contractor",
  RR: "Registered Residential Contractor",
};
export const FL_SM_LABEL = "Specialty Structural Masonry Contractor";

const cell = (r, i) => String(r[i] ?? "").trim();
// V8 keeps a long substring pointing at the whole input chunk. Copy the strings we keep so the
// chunks can be freed and memory stays flat while a 47 MB or 78 MB file streams through.
const own = (s) => (s.length > 12 ? Buffer.from(s, "utf8").toString("utf8") : s);

/**
 * One file row -> { rec } for a relevant license, or { skip: "qb" | "fro" | "other" | "malformed" }.
 * Active means primary status C (current) and secondary status A (active).
 */
export function parseFlRow(r) {
  if (!Array.isArray(r) || r.length < 21) return { skip: "malformed" };
  const occ = cell(r, FL_COL.occ).toUpperCase();
  const cls = cell(r, FL_COL.cls).toUpperCase();
  if (occ === "QB") return { skip: "qb" };
  if (occ === "FRO") return { skip: "fro" };
  const sm = occ === "SCC" && cls === "SM";
  if (!FL_OCCUPATIONS[occ] && !sm) return { skip: "other" };
  const dbaRaw = cell(r, FL_COL.dba);
  const number = cell(r, FL_COL.alt).toUpperCase() || occ + cell(r, FL_COL.licNo);
  if (!number) return { skip: "malformed" };
  return {
    rec: {
      number,
      occ,
      className: sm ? FL_SM_LABEL : FL_OCCUPATIONS[occ],
      name: own(cell(r, FL_COL.name)),
      // The DBA column holds the literal word INDIVIDUAL for sole proprietors with no trade name.
      dba: dbaRaw && dbaRaw.toUpperCase() !== "INDIVIDUAL" ? own(dbaRaw) : "",
      city: normalizeCity(cell(r, FL_COL.city)),
      zip: cell(r, FL_COL.zip).slice(0, 5),
      active: cell(r, FL_COL.primary).toUpperCase() === "C" && cell(r, FL_COL.secondary).toUpperCase() === "A",
      original: cell(r, FL_COL.orig),
      effective: cell(r, FL_COL.effective),
      expires: cell(r, FL_COL.expires),
    },
  };
}

export const normalizeCity = (s) => String(s || "").toLowerCase().replace(/\bsaint\b/g, "st").replace(/\bst\./g, "st").replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Streaming Florida indexer. Keeps only relevant license rows (about 70,000 of 265,000) with an
 * inverted index on name tokens. end() throws when the file does not look right (wrong layout or
 * truncated download) so a bad file never turns into "everyone is unlicensed".
 */
export function createFlIndexer({ minRelevant = 5000 } = {}) {
  const stats = { rows: 0, relevant: 0, active: 0, skipped_qb: 0, skipped_fro: 0, skipped_other: 0, malformed: 0 };
  const byNumber = new Map();
  const byToken = new Map();
  const byName = new Map();
  const push = (map, key, rec) => {
    const list = map.get(key);
    if (list) list.push(rec);
    else map.set(key, [rec]);
  };
  const parser = createCsvParser((r) => {
    if (r.length === 1 && r[0] === "") return; // blank line
    stats.rows++;
    const res = parseFlRow(r);
    if (res.skip) {
      stats[res.skip === "malformed" ? "malformed" : "skipped_" + res.skip]++;
      return;
    }
    const rec = res.rec;
    stats.relevant++;
    if (rec.active) stats.active++;
    byNumber.set(flNumberKey(rec.number), rec);
    const toks = new Set();
    for (const n of [rec.name, rec.dba]) {
      if (!n) continue;
      push(byName, normalizeName(n), rec);
      for (const t of nameTokens(n)) toks.add(t);
    }
    for (const t of toks) push(byToken, t, rec);
  });
  return {
    write: (c) => parser.write(c),
    end() {
      parser.end();
      if (stats.rows > 0 && stats.malformed / stats.rows > 0.01) throw new Error("Florida file: unexpected column layout (" + stats.malformed + " of " + stats.rows + " rows too short)");
      if (stats.relevant < minRelevant) throw new Error("Florida file: only " + stats.relevant + " relevant license rows (expected tens of thousands); file looks truncated or changed");
      return { byNumber, byToken, byName, stats };
    },
  };
}

const zip5 = (z) => String(z || "").replace(/\D/g, "").slice(0, 5);
/** Lookup key for a Florida license number: letters + digits without leading zeros (CBC006261 = CBC 0006261). */
export const flNumberKey = (s) => {
  const t = String(s || "").replace(/[^A-Za-z0-9]/g, "").toUpperCase();
  const m = t.match(/^([A-Z]+)0*(\d+)$/);
  return m ? m[1] + m[2] : t;
};
const looksLikePerson = (n) => n.includes(",");

/**
 * Pick the Florida license record for a contractor (or null), matching the licensee name and the DBA
 * (trade name) with the shared name matcher. A license number printed on the builder's site is the
 * strongest signal. Otherwise a name match counts when the license address is in the same city or
 * ZIP code, or when the normalized name is identical and only one license holder in the state has it.
 * Returns { rec, matchedBy: "dba" | "name" | null, viaNumber?, mismatch? } or null.
 */
export function pickFlRecord(index, c) {
  const cityKey = normalizeCity(c.locality);
  const zip = zip5(c.postcode);
  const nameHit = (rec) => (rec.dba && namesMatch(rec.dba, c.name) ? "dba" : namesMatch(rec.name, c.name) ? "name" : null);
  const rank = (m) => [Number(m.rec.active), Number(m.rec.occ.startsWith("C")), m.rec.expires ? Date.parse(m.rec.expires) || 0 : 0];
  const best = (list) =>
    list.sort((a, b) => {
      const A = rank(a);
      const B = rank(b);
      for (let i = 0; i < A.length; i++) if (A[i] !== B[i]) return B[i] - A[i];
      return 0;
    })[0];

  const byNumber = (c.siteLicenseNumbers || []).map((n) => index.byNumber.get(flNumberKey(n))).filter(Boolean);
  const numberHits = byNumber.map((rec) => ({ rec, matchedBy: nameHit(rec) })).filter((m) => m.matchedBy);
  if (numberHits.length) return { ...best(numberHits), viaNumber: true };

  const cands = new Set();
  for (const t of nameTokens(c.name)) for (const rec of index.byToken.get(t) || []) cands.add(rec);
  for (const rec of index.byName.get(normalizeName(c.name)) || []) cands.add(rec);
  const hits = [...cands].map((rec) => ({ rec, matchedBy: nameHit(rec) })).filter((m) => m.matchedBy);
  const local = hits.filter((m) => (cityKey && m.rec.city === cityKey) || (zip && m.rec.zip === zip));
  if (local.length) return best(local);
  // Same name elsewhere in the state: accept only an identical name held by a single licensee.
  const exact = hits.filter((m) => normalizeName(m.matchedBy === "dba" ? m.rec.dba : m.rec.name) === normalizeName(c.name));
  if (exact.length && new Set(exact.map((m) => normalizeName(m.rec.name))).size === 1) return best(exact);
  if (byNumber.length) return { rec: byNumber[0], matchedBy: null, mismatch: true };
  return null;
}

/** Name to show for a matched record: the trade name, else the licensee when it is a business. */
export function flDisplayName(m) {
  if (m.rec.dba && m.matchedBy !== "name") return m.rec.dba;
  return looksLikePerson(m.rec.name) ? null : m.rec.name;
}

/** Index a whole CSLB CSV string (small inputs and tests). */
export function indexCslb(text, wants = null) {
  const ix = createCslbIndexer(wants);
  ix.write(String(text));
  return ix.end();
}
