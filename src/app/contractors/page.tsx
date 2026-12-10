import Link from "next/link";
import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { Arrow } from "@/components/Icon";
import { cityPath } from "@/lib/cities";
import { cityStatuses } from "@/lib/contractors";
import { pageMetadata } from "@/lib/seo";

// The hub is indexable only once it links at least one indexable city (Growth review, section 4).
export async function generateMetadata(): Promise<Metadata> {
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

export default async function ContractorsPage() {
  const statuses = await cityStatuses();
  // Only indexable cities are linked. Cities with 3-4 checked builders render as noindex pages
  // and are not linked from hubs until they pass the full gate.
  const live = statuses.filter((c) => c.disposition === "index");
  const inReview = statuses.filter((c) => c.disposition === "noindex").length;
  return (
    <ComingSoon
      crumbs={[{ href: "/", label: "Home" }, { label: "Contractors" }]}
      eyebrow="Local builders"
      title={<>Find people who build these, <i>near you.</i></>}
      lede="A short, explained list of outdoor kitchen builders for each city. No lead forms: you call or visit a builder directly, and we never pass on your details."
      status={
        live.length
          ? `${live.length} city lists are live.${inReview ? ` ${inReview} more are being reviewed by a person.` : ""} Each list is built from open business data, checked against the builders' own sites and state license boards where they exist.`
          : `City pages for main US cities open once each list is built from open business data, checked against the builders' own sites and state license boards, and reviewed by a person.${inReview ? ` ${inReview} city lists are in review now.` : " Nothing here is a listing yet."}`
      }
      cta={{ href: "/contractors/how-we-choose", label: "How we'll choose builders" }}
      planned={[
        { icon: "pin", title: "A page per city", body: "Builders who design and build outdoor kitchens in your area, with address, phone and website." },
        { icon: "shield", title: "License checks", body: "Where a state publishes contractor licenses, we show the status and the date we checked it." },
        { icon: "phone", title: "Direct contact only", body: "Call and website buttons. No forms that hand your details to anyone." },
      ]}
    >
      {live.length > 0 && (
        <div className="soon-sub">
          <p className="eyebrow">Cities</p>
          <div className="soon-list">
            {live.map((c) => (
              <Link key={c.slug} href={cityPath(c)}>
                Outdoor kitchen builders in {c.name}, {c.state} <Arrow />
              </Link>
            ))}
          </div>
        </div>
      )}
    </ComingSoon>
  );
}
