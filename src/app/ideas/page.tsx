import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { pageMetadata } from "@/lib/seo";
import { IDEAS_INDEXABLE } from "@/lib/link-gate";

export const metadata: Metadata = pageMetadata({
  path: "/ideas",
  title: "Outdoor kitchen design ideas",
  description: "A gallery of outdoor kitchens by style, budget, size and climate. Coming soon.",
  index: IDEAS_INDEXABLE,
});

export default function IdeasPage() {
  return (
    <ComingSoon
      crumbs={[{ href: "/", label: "Home" }, { label: "Design ideas" }]}
      eyebrow="Design ideas"
      title={<>Kitchens worth <i>stealing from.</i></>}
      lede="Real outdoor kitchens you can filter by style, budget, size and climate, each with the appliances it uses so you can price a version of it."
      status="The gallery opens once its photos are in. Every photo will be licensed and carry its photographer's credit."
      planned={[
        { icon: "filter", title: "Filters that matter", body: "Style, budget, size and climate, kept in the URL so you can share a view." },
        { icon: "idea", title: "An idea page per kitchen", body: "What's in it, why it works, and the layout it uses." },
        { icon: "calc", title: "Price this look", body: "Send an idea's appliance set straight into the calculator." },
      ]}
    />
  );
}
