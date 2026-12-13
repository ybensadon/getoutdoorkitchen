// City-link mismatch guard (Dec 12, 2026).
//
// Why: chains are merged into one Contractor row by shared domain/phone, across branches and across cities
// (dedupe within a city, findExisting across cities). The row keeps ONE address, state and coordinate, often the
// head office, while each ContractorCity link keeps the distance of that city's local branch. So Portland, OR
// listed "System Pavers, San Rafael, CA" with "about 8 mi from Portland" and a California license.
//
// Rule for one link (contractor c, city, link distance d):
//  1. Location: the builder's stored coordinates must be within the city's radius (city.radiusKm, default 40 km).
//     The stored coordinates come from the stored address, so this is the geocoding-consistency check: an address
//     that places the builder more than the radius from the city center excludes the link. It also catches
//     same-state chains (e.g. a Tulsa office shown on Oklahoma City).
//  2. State: when the address has a recognizable US state, it must match the city state. Neighbouring-state
//     suburbs inside the radius are legitimate (Maryland builders near Washington DC, Vancouver WA near
//     Portland OR), so a different state excludes the link only when rule 1 also fails (the address is not
//     near the city) - or when the coordinates are missing, where the state is the only evidence.
//  3. License: licenseState is the state whose board was checked for the builder's address; when it is present
//     and differs from the city state, the same test as rule 2 applies. "not_required" (e.g. Texas) is a normal
//     license state value and is treated like any other.
// Non-US addresses: region "CA" with a Canadian postal code (letter-digit-letter) means Canada, not California.
// Dirty region text that is not a US state/territory code is ignored.
//
// A mismatch never deletes anything: the link row is kept and marked with ContractorCity.excludedReason.

import { haversineKm } from "./normalize.mjs";

export const DEFAULT_RADIUS_KM = 40;

const US = new Set(
  ("AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR VI GU AS MP").split(" "),
);
const NAMES = {
  ALABAMA: "AL", ALASKA: "AK", ARIZONA: "AZ", ARKANSAS: "AR", CALIFORNIA: "CA", COLORADO: "CO", CONNECTICUT: "CT", DELAWARE: "DE",
  "DISTRICT OF COLUMBIA": "DC", FLORIDA: "FL", GEORGIA: "GA", HAWAII: "HI", IDAHO: "ID", ILLINOIS: "IL", INDIANA: "IN", IOWA: "IA",
  KANSAS: "KS", KENTUCKY: "KY", LOUISIANA: "LA", MAINE: "ME", MARYLAND: "MD", MASSACHUSETTS: "MA", MICHIGAN: "MI", MINNESOTA: "MN",
  MISSISSIPPI: "MS", MISSOURI: "MO", MONTANA: "MT", NEBRASKA: "NE", NEVADA: "NV", "NEW HAMPSHIRE": "NH", "NEW JERSEY": "NJ",
  "NEW MEXICO": "NM", "NEW YORK": "NY", "NORTH CAROLINA": "NC", "NORTH DAKOTA": "ND", OHIO: "OH", OKLAHOMA: "OK", OREGON: "OR",
  PENNSYLVANIA: "PA", "RHODE ISLAND": "RI", "SOUTH CAROLINA": "SC", "SOUTH DAKOTA": "SD", TENNESSEE: "TN", TEXAS: "TX", UTAH: "UT",
  VERMONT: "VT", VIRGINIA: "VA", WASHINGTON: "WA", "WEST VIRGINIA": "WV", WISCONSIN: "WI", WYOMING: "WY",
};
const CA_POSTCODE = /^[ABCEGHJ-NPRSTVXY]\d[ABCEGHJ-NPRSTV-Z][ -]?\d[ABCEGHJ-NPRSTV-Z]\d$/i;

/** US state code for a stored region value, "OTHER" for a Canadian address, or null when unknown. */
export function usState(region, postcode) {
  if (!region) return null;
  const r = String(region).trim().toUpperCase().replace(/^US-/, "");
  if (r === "CA" && postcode && CA_POSTCODE.test(String(postcode).trim())) return "OTHER";
  if (US.has(r)) return r;
  return NAMES[r] || null;
}

const fin = (x) => typeof x === "number" && Number.isFinite(x);

/** Distance in km from the builder's stored coordinates to the city center, or null. */
export function storedDistanceKm(c, city) {
  if (!fin(c.lat) || !fin(c.lng) || !fin(city.lat) || !fin(city.lng)) return null;
  return haversineKm(c.lat, c.lng, city.lat, city.lng);
}

/**
 * Reason string when the link must not be shown on this city's page, else null.
 * c: { region, postcode, lat, lng, licenseState }; city: { slug?, state, lat, lng, radiusKm }.
 */
export function linkMismatch(c, city) {
  const radius = fin(city.radiusKm) && city.radiusKm > 0 ? city.radiusKm : DEFAULT_RADIUS_KM;
  const km = storedDistanceKm(c, city);
  const far = km != null && km > radius;
  const where = c.locality ? c.locality + ", " + (c.region || "?") : c.region || "unknown address";
  const dist = km == null ? "" : " (stored location " + Math.round(km) + " km from " + (city.slug || "the city") + ", radius " + radius + " km)";
  if (far) {
    const addr = usState(c.region, c.postcode);
    const lic = usState(c.licenseState, c.postcode);
    const parts = ["address location outside the city radius"];
    if (addr && addr !== city.state) parts.push("address state " + addr + " != " + city.state);
    if (lic && lic !== city.state) parts.push("license state " + lic + " != " + city.state);
    return "location_mismatch: " + parts.join("; ") + "; " + where + dist;
  }
  if (km == null) {
    // No usable coordinates: fall back to the state checks.
    const addr = usState(c.region, c.postcode);
    const lic = usState(c.licenseState, c.postcode);
    const parts = [];
    if (addr && addr !== city.state) parts.push("address state " + addr + " != " + city.state);
    if (lic && lic !== city.state) parts.push("license state " + lic + " != " + city.state);
    if (parts.length) return "state_mismatch: " + parts.join("; ") + "; " + where + " (no coordinates)";
  }
  return null;
}
