import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { PILOT_CITIES } from "@/lib/site";

export function generateStaticParams() {
  return PILOT_CITIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/contractors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = PILOT_CITIES.find((x) => x.slug === slug);
  if (!c) return {};
  return {
    title: `Outdoor kitchen builders in ${c.name}, ${c.state}`,
    alternates: { canonical: `/contractors/${c.slug}` },
    robots: { index: false, follow: true },
  };
}

export default async function CityPage({ params }: PageProps<"/contractors/[slug]">) {
  const { slug } = await params;
  const c = PILOT_CITIES.find((x) => x.slug === slug);
  if (!c) notFound();
  return (
    <ComingSoon
      crumbs={[{ href: "/", label: "Home" }, { href: "/contractors", label: "Contractors" }, { label: `${c.name}, ${c.state}` }]}
      eyebrow={`Recommended builders · ${c.name}, ${c.state}`}
      title={<>Outdoor kitchen builders in <i>{c.name}.</i></>}
      lede={`A short, explained list of pros who design and build outdoor kitchens around ${c.name}. Every pick will show why it's here.`}
      status={`The ${c.name} list isn't published yet. We don't show example or placeholder businesses, so this page stays empty until the real list has been checked.`}
      cta={{ href: "/contractors/how-we-choose", label: "How we'll choose builders" }}
      planned={[
        { icon: "check", title: "Why each pick is here", body: "Outdoor kitchen work on their own site, rating with its source and date, and license status where public." },
        { icon: "map", title: "A real map", body: "Pins that match the listings, so you can see who works near you." },
        { icon: "phone", title: "No lead forms", body: "You call or visit a builder directly. We never collect, sell or pass on your contact details." },
      ]}
    />
  );
}
