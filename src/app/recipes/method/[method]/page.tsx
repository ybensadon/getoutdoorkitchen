import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Arrow, Icon } from "@/components/Icon";
import { RecipeCard } from "@/components/RecipeCard";
import { METHOD_INFO, MIN_RECIPES_FOR_METHOD_INDEX, getMethod, isMethodIndexable, methodPath, recipesFor } from "@/lib/recipes";
import { RECIPE_METHODS, SITE_URL } from "@/lib/site";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import "../../recipes.css";

export function generateStaticParams() {
  return RECIPE_METHODS.map((m) => ({ method: m.slug }));
}

export async function generateMetadata({ params }: PageProps<"/recipes/method/[method]">): Promise<Metadata> {
  const { method } = await params;
  const m = getMethod(method);
  if (!m) return { robots: { index: false, follow: false } };
  const n = recipesFor(m.slug).length;
  return pageMetadata({
    path: methodPath(m),
    title: m.name + " recipes",
    description: n + " " + m.name.toLowerCase() + " recipes (" + m.note + "), each starting with how to build and manage the fire, target temperatures and a timeline.",
    // Indexed only with enough reviewed recipes (MIN_RECIPES_FOR_METHOD_INDEX); thin method pages stay noindex.
    index: isMethodIndexable(m.slug),
  });
}

export default async function MethodPage({ params }: PageProps<"/recipes/method/[method]">) {
  const { method } = await params;
  const m = getMethod(method);
  if (!m) notFound();
  const info = METHOD_INFO[m.slug];
  const list = recipesFor(m.slug);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Recipes", path: "/recipes" },
    { name: m.name, path: methodPath(m) },
  ];
  return (
    <div className="pg-recipes">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLdScript({
          "@context": "https://schema.org",
          "@type": "ItemList",
          name: m.name + " recipes",
          itemListElement: list.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: SITE_URL + "/recipes/" + r.slug, name: r.title })),
        })}
      />
      <section className="mwrap">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb"><Link href="/">Home</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><Link href="/recipes">Recipes</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><span>{m.name}</span></span>
          </nav>
          <div className="sec-head" style={{ marginTop: 24, marginBottom: 24 }}>
            <div className="l">
              <p className="eyebrow">Recipes · {m.name}</p>
              <h1 className="h1" style={{ marginTop: 12 }}>{m.name} <i>recipes.</i></h1>
            </div>
            <div className="r">{list.length > 0 && <span className="mcount">{list.length} recipes</span>}</div>
          </div>
          <div className="methods">
            {RECIPE_METHODS.map((x) => (
              <Link key={x.slug} className={"method" + (x.slug === m.slug ? " on" : "")} href={methodPath(x)} aria-current={x.slug === m.slug ? "page" : undefined}>
                <Icon name={x.icon} />
                <b>{x.name}</b>
                {recipesFor(x.slug).length > 0 && <small>{recipesFor(x.slug).length} recipes</small>}
              </Link>
            ))}
          </div>
          <div className="mrow g g4">
            <div className="minfo">
              <span><Icon name={m.icon} /></span>
              <h3>{m.name}</h3>
              <p>{info.blurb}</p>
              <dl>
                <div><dt>Heat</dt><dd>{info.heat}</dd></div>
                <div><dt>Fuel</dt><dd>{info.fuel}</dd></div>
              </dl>
              <Link className="link" href="/recipes">All cooking methods <Arrow /></Link>
            </div>
            {list.slice(0, 3).map((r) => <RecipeCard key={r.slug} r={r} />)}
          </div>
          {list.length > 3 && (
            <div className="mrow g g4">
              {list.slice(3).map((r) => <RecipeCard key={r.slug} r={r} />)}
            </div>
          )}
          {list.length < MIN_RECIPES_FOR_METHOD_INDEX && (
            <p className="small muted" style={{ marginTop: 24 }}>More {m.name.toLowerCase()} recipes are on the way.</p>
          )}
        </div>
      </section>
    </div>
  );
}
