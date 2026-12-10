import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { CITIES, cityPath, eligibilityOf, getCity } from "@/lib/cities";
import { SITE_URL } from "@/lib/site";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  // Cache Components requires at least one param. Every main US city is listed; cities whose
  // eligibility is "not_rendered" call notFound() below (and src/proxy.ts rewrites them to the 404).
  return CITIES.map((c) => ({ slug: c.slug }));
}

function cityDescription(name: string, state: string) {
  return `Outdoor kitchen builders in ${name}, ${state}: how we plan to find and check local pros using open business data, state license records and each builder's own website.`;
}

export async function generateMetadata({ params }: PageProps<"/contractors/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const c = getCity(slug);
  if (!c) return { robots: { index: false, follow: false } };
  const e = eligibilityOf(c);
  if (!e.rendered) return { robots: { index: false, follow: false } };
  return pageMetadata({
    path: cityPath(c),
    title: `Outdoor kitchen builders in ${c.name}, ${c.state}`,
    description: cityDescription(c.name, c.state),
    index: e.indexable,
  });
}

export default async function CityPage({ params }: PageProps<"/contractors/[slug]">) {
  const { slug } = await params;
  const c = getCity(slug);
  if (!c || !eligibilityOf(c).rendered) notFound();

  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Contractors", path: "/contractors" },
    { name: `${c.name}, ${c.state}`, path: cityPath(c) },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      <ComingSoon
        crumbs={[{ href: "/", label: "Home" }, { href: "/contractors", label: "Contractors" }, { label: `${c.name}, ${c.state}` }]}
        eyebrow={`Recommended builders · ${c.name}, ${c.state}`}
        title={<>Outdoor kitchen builders in <i>{c.name}.</i></>}
        lede={`A short, explained list of pros who design and build outdoor kitchens around ${c.name}. Every pick will show why it's here.`}
        status={`The ${c.name} list isn't published yet. We don't show example or placeholder businesses, so this page stays empty until the real list has been checked.`}
        cta={{ href: "/contractors/how-we-choose", label: "How we'll choose builders" }}
        planned={[
          { icon: "check", title: "Why each pick is here", body: "Outdoor kitchen work shown on their own website, and license status checked against the state license board where one exists, with the date of the check." },
          { icon: "map", title: "A real map", body: "Pins that match the listings, so you can see who works near you." },
          { icon: "phone", title: "No lead forms", body: "You call or visit a builder directly. We never collect, sell or pass on your contact details." },
        ]}
      />
    </>
  );
}
