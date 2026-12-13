import { Suspense } from "react";
import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { cityPath } from "@/lib/cities";
import { cityStatuses } from "@/lib/contractors";
import { pageMetadata } from "@/lib/seo";
import { connection } from "next/server";
import { NearYou } from "@/components/NearYou";
import { CityDirectory, type CityGroup } from "@/components/CityDirectory";
import { STATE_NAMES } from "@/lib/cities";

// The hub is indexable only once it links at least one indexable city (Growth review, section 4).
export async function generateMetadata(): Promise<Metadata> {
  await connection();
  const live = (await cityStatuses()).filter((c) => c.disposition === "index");
  return pageMetadata({
    path: "/contractors",
    title: "Outdoor kitchen builders by city",
    description: live.length
      ? `Outdoor kitchen builders in ${live.length} US cities, each checked against their own website and state license records where they exist. No lead forms.`
      : "City-by-city lists of outdoor kitchen builders, with the reasons each one is listed. Coming soon.",
    index: live.length > 0,
  });
}

async function ContractorsBody() {
  await connection();
  const statuses = await cityStatuses();
  // Only indexable cities are linked. Cities with 3-4 qualifying builders render as noindex pages
  // and are not linked from hubs until they reach 5.
  const live = statuses.filter((c) => c.disposition === "index");
  const shortLists = statuses.filter((c) => c.disposition === "noindex").length;
  // Live cities by state, alphabetically (state names, then city names). Noindex cities stay out of this crawlable
  // list; the near-you block may still offer them.
  const byState = new Map<string, CityGroup>();
  for (const c of live) {
    const g = byState.get(c.state) ?? { state: c.state, stateName: STATE_NAMES[c.state] ?? c.state, cities: [] };
    g.cities.push({ name: c.name, path: cityPath(c) });
    byState.set(c.state, g);
  }
  const groups = [...byState.values()].sort((x, y) => x.stateName.localeCompare(y.stateName));
  for (const g of groups) g.cities.sort((x, y) => x.name.localeCompare(y.name));
  return (
    <ComingSoon
      crumbs={[{ href: "/", label: "Home" }, { label: "Contractors" }]}
      eyebrow="Local builders"
      title={<>Find people who build these, <i>near you.</i></>}
      lede="A short, explained list of outdoor kitchen builders for each city. No lead forms: you call or visit a builder directly, and we never pass on your details."
      status={
        live.length
          ? `${live.length} city lists are live.${shortLists ? ` ${shortLists} more have a short list so far and are added here once they reach five builders.` : ""} Each list is built automatically from open business data and the builders' own sites, with state license records shown where we can match them.`
          : `City pages for main US cities open automatically once a list is built from open business data and the builders' own sites, with state license records shown where we can match them.${shortLists ? ` ${shortLists} cities have a short list so far.` : " Nothing here is a listing yet."}`
      }
      cta={{ href: "/contractors/how-we-choose", label: "How we'll choose builders" }}
      lead={
        live.length > 0 ? (
          <>
            {/* Same HTML for every visitor: the near-you block fills in from GET /api/nearby in the browser. */}
            <NearYou />
            <CityDirectory groups={groups} count={live.length} />
          </>
        ) : undefined
      }
      planned={[
        { icon: "pin", title: "A page per city", body: "Builders who design and build outdoor kitchens in your area, with address, phone and website." },
        { icon: "shield", title: "License records", body: "Where a state publishes contractor licenses, we show an active license and the date we checked it, as an extra." },
        { icon: "phone", title: "Direct contact only", body: "Call and website buttons. No forms that hand your details to anyone." },
      ]}
    />
  );
}

export default function ContractorsPage() {
  return (
    <Suspense fallback={null}>
      <ContractorsBody />
    </Suspense>
  );
}
