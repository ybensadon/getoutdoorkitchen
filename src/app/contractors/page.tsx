import Link from "next/link";
import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { Arrow } from "@/components/Icon";
import { cityPath, renderedCities } from "@/lib/cities";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/contractors",
  title: "Outdoor kitchen builders by city",
  description: "City-by-city lists of outdoor kitchen builders, with the reasons each one is listed. Coming soon.",
  index: false,
});

export default function ContractorsPage() {
  return (
    <ComingSoon
      crumbs={[{ href: "/", label: "Home" }, { label: "Contractors" }]}
      eyebrow="Local builders"
      title={<>Find people who build these, <i>near you.</i></>}
      lede="A short, explained list of outdoor kitchen builders for each city. No lead forms: you call or visit a builder directly, and we never pass on your details."
      status="City pages for main US cities open once each list is built from open business data, checked against state license boards and the builders' own sites, and reviewed by a person. Nothing here is a listing yet."
      cta={{ href: "/contractors/how-we-choose", label: "How we'll choose builders" }}
      planned={[
        { icon: "pin", title: "A page per city", body: "Builders who design and build outdoor kitchens in your area, with address, phone and website." },
        { icon: "shield", title: "License checks", body: "Where a state publishes contractor licenses, we show the status and the date we checked it." },
        { icon: "phone", title: "Direct contact only", body: "Call and website buttons. No forms that hand your details to anyone." },
      ]}
    >
      {renderedCities().length > 0 && (
        <div className="soon-sub">
          <p className="eyebrow">Cities</p>
          <div className="soon-list">
            {renderedCities().map((c) => (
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
