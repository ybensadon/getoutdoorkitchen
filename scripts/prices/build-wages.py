#!/usr/bin/env python3
"""Rebuild the wages block of src/content/prices.json from a BLS OEWS release (once a year, when BLS publishes it).

The monthly refresh (scripts/prices/refresh.mjs) logs when a newer release is out. Then, on a machine with
pandas + openpyxl:

  1. Download the metro, state and national files (BLS asks automated clients to send a User-Agent with contact info):
       https://www.bls.gov/oes/special-requests/oesmYYma.zip, oesmYYst.zip, oesmYYnat.zip   (YY = release year)
  2. Unzip them and run:
       python3 scripts/prices/build-wages.py "May 2026" MSA_M2026_dl.xlsx state_M2026_dl.xlsx national_M2026_dl.xlsx
  3. Review the diff of src/content/prices.json and commit it.

Each city in src/content/cities.json maps to its metro (MSA) by name; a few names are fixed by hand below. When the
metro figure is suppressed for an occupation, the state figure is used, then the national one, and the level is
recorded so the calculator can say which was used.
"""
import json, sys, datetime
import pandas as pd

OCC = {"47-2021": "brickmason", "47-2111": "electrician", "47-2152": "plumber", "47-2061": "laborer"}
MANUAL = {"louisville-ky": "31140", "honolulu-hi": "46520", "boise-id": "14260"}

def num(v):
    try:
        return round(float(v), 2)
    except (TypeError, ValueError):
        return None

def stat(r):
    return {"p25": num(r.get("H_PCT25")), "median": num(r.get("H_MEDIAN")), "p75": num(r.get("H_PCT75"))}

def ok(w):
    return w and all(w.get(k) for k in ("p25", "median", "p75"))

def load(path):
    df = pd.read_excel(path, dtype=str)
    df.columns = [c.upper() for c in df.columns]
    return df[df["OCC_CODE"].isin(OCC)].to_dict("records")

def main():
    release, msa_f, st_f, nat_f = sys.argv[1:5]
    msa, st, nat = load(msa_f), load(st_f), load(nat_f)
    titles, M, S = {}, {}, {}
    for r in msa:
        titles[r["AREA"]] = r["AREA_TITLE"]
        M.setdefault(r["AREA"], {})[OCC[r["OCC_CODE"]]] = stat(r)
    for r in st:
        S.setdefault(r["PRIM_STATE"], {})[OCC[r["OCC_CODE"]]] = stat(r)
    N = {OCC[r["OCC_CODE"]]: stat(r) for r in nat}
    cities = json.load(open("src/content/cities.json"))["cities"]
    out = {}
    for c in cities:
        area = MANUAL.get(c["slug"])
        if not area:
            for a, t in titles.items():
                names, _, sts = t.rpartition(", ")
                if c["state"] in sts.split("-") and c["name"] in [p.strip() for p in names.split("-")]:
                    area = a
                    break
        if not area:
            sys.exit("no metro for " + c["slug"] + "; add it to MANUAL")
        e = {"msa": area, "msaTitle": titles[area], "wages": {}}
        for o in OCC.values():
            w = M.get(area, {}).get(o)
            if ok(w):
                e["wages"][o] = dict(w, level="metro")
            elif ok(S.get(c["state"], {}).get(o)):
                e["wages"][o] = dict(S[c["state"]][o], level="state")
            else:
                e["wages"][o] = dict(N[o], level="national")
        out[c["slug"]] = e
    yy = release.split()[-1][2:]
    p = json.load(open("src/content/prices.json"))
    p["wages"].update({
        "release": release,
        "files": ["https://www.bls.gov/oes/special-requests/oesm%sma.zip" % yy, "https://www.bls.gov/oes/special-requests/oesm%sst.zip" % yy, "https://www.bls.gov/oes/special-requests/oesm%snat.zip" % yy],
        "source": "U.S. Bureau of Labor Statistics, Occupational Employment and Wage Statistics (OEWS), %s: metropolitan area, state and national files" % release,
        "checkedAt": datetime.date.today().isoformat(),
        "newerRelease": None,
        "national": N,
        "states": S,
        "cities": out,
    })
    with open("src/content/prices.json", "w") as f:
        json.dump(p, f, indent=1, ensure_ascii=False)
        f.write("\n")
    print("wages rebuilt for", len(out), "cities from", release)

if __name__ == "__main__":
    main()
