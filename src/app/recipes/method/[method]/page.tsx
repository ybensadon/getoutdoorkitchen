import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ComingSoon } from "@/components/ComingSoon";
import { Icon } from "@/components/Icon";
import { RECIPE_METHODS, SITE_URL } from "@/lib/site";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";

export function generateStaticParams() {
  return RECIPE_METHODS.map((m) => ({ method: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recipes/method/[method]">): Promise<Metadata> {
  const { method } = await params;
  const m = RECIPE_METHODS.find((x) => x.slug === method);
  if (!m) return { robots: { index: false, follow: false } };
  return pageMetadata({
    path: `/recipes/method/${m.slug}`,
    title: `${m.name} recipes`,
    description: `${m.name} recipes for cooking outside (${m.note}): how to build and manage the fire, target temperatures and timing. Coming soon.`,
    index: false,
  });
}

export default async function MethodPage({ params }: PageProps<"/recipes/method/[method]">) {
  const { method } = await params;
  const m = RECIPE_METHODS.find((x) => x.slug === method);
  if (!m) notFound();
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Recipes", path: "/recipes" },
    { name: m.name, path: `/recipes/method/${m.slug}` },
  ];
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      <ComingSoon
        crumbs={[{ href: "/", label: "Home" }, { href: "/recipes", label: "Recipes" }, { label: m.name }]}
        eyebrow={`Recipes · ${m.name}`}
        title={<>{m.name} <i>recipes.</i></>}
        lede={`Recipes for the ${m.name.toLowerCase()}, each starting with how to build the fire and the heat to aim for (${m.note}).`}
        status="The first recipes for this method are being written and tested. Each one is cooked and edited by a person before it publishes."
        cta={{ href: "/recipes", label: "All cooking methods" }}
        planned={[
          { icon: m.icon, title: "Fire and heat setup", body: "How to build and manage the fire for this method." },
          { icon: "thermo", title: "Temperatures and timing", body: "Target temperatures and a timeline from lighting to serving." },
          { icon: "check", title: "Tested before publishing", body: "Every recipe is cooked and edited by a person." },
        ]}
      >
        <div className="soon-sub">
          <p className="eyebrow">Other methods</p>
          <div className="methods" style={{ marginTop: 16 }}>
            {RECIPE_METHODS.map((x) => (
              <Link key={x.slug} className={`method${x.slug === m.slug ? " on" : ""}`} href={`/recipes/method/${x.slug}`}>
                <Icon name={x.icon} />
                <b>{x.name}</b>
                <small>{x.note}</small>
              </Link>
            ))}
          </div>
        </div>
      </ComingSoon>
    </>
  );
}
