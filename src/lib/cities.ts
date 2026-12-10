import { cityEligibility, type CityEligibility, type CitySignals } from "./indexing";

export type City = {
  slug: string;
  name: string;
  state: string;
} & CitySignals;

/**
 * Main US cities and metros (one page per metro, no suburbs). Owner decision, Dec 9, 2026:
 * launch all main US cities at once, so this list is not limited to a pilot set.
 *
 * Signals start at zero / false because no contractor data has been ingested or verified yet.
 * With zero verified contractors every city resolves to "not_rendered" (404) today.
 * No businesses, ratings or counts are invented here.
 *
 * Source of contractor data (owner decision, Dec 9, 2026): open datasets (Foursquare OS Places,
 * Overture Maps), verified against state license boards and the contractors' own websites.
 * No third-party ratings.
 *
 * Later: when the City / Contractor tables are populated, build these records from Prisma
 * (verified contractor count, City.liveAt, word count, cited facts, overlap, freshness)
 * and keep calling cityEligibility on them.
 */
const NO_DATA: CitySignals = {
  verifiedContractors: 0,
  citySpecificWords: 0,
  citedLocalFacts: 0,
  maxOverlap: 0,
  dataFresh: false,
  approved: false,
};

const MAIN_US_CITIES: { slug: string; name: string; state: string }[] = [
  { slug: "new-york-ny", name: "New York", state: "NY" },
  { slug: "los-angeles-ca", name: "Los Angeles", state: "CA" },
  { slug: "chicago-il", name: "Chicago", state: "IL" },
  { slug: "houston-tx", name: "Houston", state: "TX" },
  { slug: "phoenix-az", name: "Phoenix", state: "AZ" },
  { slug: "philadelphia-pa", name: "Philadelphia", state: "PA" },
  { slug: "san-antonio-tx", name: "San Antonio", state: "TX" },
  { slug: "san-diego-ca", name: "San Diego", state: "CA" },
  { slug: "dallas-tx", name: "Dallas", state: "TX" },
  { slug: "austin-tx", name: "Austin", state: "TX" },
  { slug: "jacksonville-fl", name: "Jacksonville", state: "FL" },
  { slug: "fort-worth-tx", name: "Fort Worth", state: "TX" },
  { slug: "columbus-oh", name: "Columbus", state: "OH" },
  { slug: "charlotte-nc", name: "Charlotte", state: "NC" },
  { slug: "san-francisco-ca", name: "San Francisco", state: "CA" },
  { slug: "indianapolis-in", name: "Indianapolis", state: "IN" },
  { slug: "seattle-wa", name: "Seattle", state: "WA" },
  { slug: "denver-co", name: "Denver", state: "CO" },
  { slug: "washington-dc", name: "Washington", state: "DC" },
  { slug: "boston-ma", name: "Boston", state: "MA" },
  { slug: "nashville-tn", name: "Nashville", state: "TN" },
  { slug: "oklahoma-city-ok", name: "Oklahoma City", state: "OK" },
  { slug: "las-vegas-nv", name: "Las Vegas", state: "NV" },
  { slug: "detroit-mi", name: "Detroit", state: "MI" },
  { slug: "portland-or", name: "Portland", state: "OR" },
  { slug: "memphis-tn", name: "Memphis", state: "TN" },
  { slug: "louisville-ky", name: "Louisville", state: "KY" },
  { slug: "baltimore-md", name: "Baltimore", state: "MD" },
  { slug: "milwaukee-wi", name: "Milwaukee", state: "WI" },
  { slug: "albuquerque-nm", name: "Albuquerque", state: "NM" },
  { slug: "tucson-az", name: "Tucson", state: "AZ" },
  { slug: "fresno-ca", name: "Fresno", state: "CA" },
  { slug: "sacramento-ca", name: "Sacramento", state: "CA" },
  { slug: "kansas-city-mo", name: "Kansas City", state: "MO" },
  { slug: "atlanta-ga", name: "Atlanta", state: "GA" },
  { slug: "omaha-ne", name: "Omaha", state: "NE" },
  { slug: "colorado-springs-co", name: "Colorado Springs", state: "CO" },
  { slug: "raleigh-nc", name: "Raleigh", state: "NC" },
  { slug: "miami-fl", name: "Miami", state: "FL" },
  { slug: "virginia-beach-va", name: "Virginia Beach", state: "VA" },
  { slug: "oakland-ca", name: "Oakland", state: "CA" },
  { slug: "minneapolis-mn", name: "Minneapolis", state: "MN" },
  { slug: "tulsa-ok", name: "Tulsa", state: "OK" },
  { slug: "tampa-fl", name: "Tampa", state: "FL" },
  { slug: "new-orleans-la", name: "New Orleans", state: "LA" },
  { slug: "wichita-ks", name: "Wichita", state: "KS" },
  { slug: "cleveland-oh", name: "Cleveland", state: "OH" },
  { slug: "honolulu-hi", name: "Honolulu", state: "HI" },
  { slug: "pittsburgh-pa", name: "Pittsburgh", state: "PA" },
  { slug: "cincinnati-oh", name: "Cincinnati", state: "OH" },
  { slug: "st-louis-mo", name: "St. Louis", state: "MO" },
  { slug: "orlando-fl", name: "Orlando", state: "FL" },
  { slug: "salt-lake-city-ut", name: "Salt Lake City", state: "UT" },
  { slug: "richmond-va", name: "Richmond", state: "VA" },
  { slug: "boise-id", name: "Boise", state: "ID" },
  { slug: "birmingham-al", name: "Birmingham", state: "AL" },
  { slug: "buffalo-ny", name: "Buffalo", state: "NY" },
  { slug: "rochester-ny", name: "Rochester", state: "NY" },
  { slug: "hartford-ct", name: "Hartford", state: "CT" },
  { slug: "providence-ri", name: "Providence", state: "RI" },
  { slug: "charleston-sc", name: "Charleston", state: "SC" },
  { slug: "savannah-ga", name: "Savannah", state: "GA" },
  { slug: "des-moines-ia", name: "Des Moines", state: "IA" },
  { slug: "madison-wi", name: "Madison", state: "WI" },
  { slug: "spokane-wa", name: "Spokane", state: "WA" },
  { slug: "knoxville-tn", name: "Knoxville", state: "TN" },
  { slug: "greenville-sc", name: "Greenville", state: "SC" },
  { slug: "little-rock-ar", name: "Little Rock", state: "AR" },
  { slug: "anchorage-ak", name: "Anchorage", state: "AK" },
  { slug: "el-paso-tx", name: "El Paso", state: "TX" },
  { slug: "baton-rouge-la", name: "Baton Rouge", state: "LA" },
  { slug: "grand-rapids-mi", name: "Grand Rapids", state: "MI" },
];

export const CITIES: City[] = MAIN_US_CITIES.map((c) => ({ ...c, ...NO_DATA }));

export function getCity(slug: string): City | undefined {
  return CITIES.find((c) => c.slug === slug);
}

export function eligibilityOf(city: City): CityEligibility {
  return cityEligibility(city);
}

/** Cities whose page renders (indexable or noindex). */
export function renderedCities(): City[] {
  return CITIES.filter((c) => eligibilityOf(c).rendered);
}

/** Cities that are indexable. Used for the sitemap and for internal links to city pages. */
export function indexableCities(): City[] {
  return CITIES.filter((c) => eligibilityOf(c).indexable);
}

export function cityPath(city: { slug: string }): string {
  return `/contractors/${city.slug}`;
}
