import Link from "next/link";
import type { Metadata } from "next";
import { Embers } from "@/components/Embers";
import { Arrow, Icon } from "@/components/Icon";
import { RecipeCard } from "@/components/RecipeCard";
import { SlotPhoto } from "@/components/SlotPhoto";
import { METHOD_INFO, RECIPES, isRecipesHubIndexable, methodPath, recipesFor } from "@/lib/recipes";
import { RECIPE_METHODS, SITE_URL } from "@/lib/site";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import "./recipes.css";

export const metadata: Metadata = pageMetadata({
  path: "/recipes",
  title: "Fire-cooking recipes by method",
  description: "Recipes for every kind of fire: wood-fire oven, charcoal grill, smoker, asado, shawarma spit, kamado and griddle. Each starts with how to build and read the fire.",
  index: isRecipesHubIndexable(),
});

export default function RecipesPage() {
  return (
    <div className="pg-recipes">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, [{ name: "Home", path: "/" }, { name: "Recipes", path: "/recipes" }]))} />
      <section className="rhero">
        <Embers n={18} />
        <div className="wrap g g12">
          <div className="l">
            <nav className="crumbs" aria-label="Breadcrumb">
              <span className="crumb"><Link href="/">Home</Link></span>
              <span className="crumb"><span aria-hidden="true">/</span><span>Recipes</span></span>
            </nav>
            <p className="eyebrow light" style={{ marginTop: 24 }}>Recipes · {RECIPE_METHODS.length} ways to cook with fire</p>
            <h1 className="display" style={{ marginTop: 16 }}>Recipes for every <i>kind of fire.</i></h1>
            <p className="lede">Wood-fired pizza, slow-smoked brisket, a proper asado, spit-roasted shawarma. Each recipe starts with how to build and read the fire.</p>
          </div>
          <div className="r">
            <SlotPhoto slot="method:charcoal-grill" fallback="grill_garden" alt="Fire burning under a grill grate in a green yard" priority sizes="(max-width: 760px) 100vw, 50vw" />
          </div>
        </div>
      </section>

      <section className="mwrap">
        <div className="wrap">
          <div className="sec-head" style={{ marginBottom: 24 }}>
            <div className="l"><p className="eyebrow">Browse by cooking method</p><h2 className="h2">What are you cooking on?</h2></div>
            <div className="r">{RECIPES.length > 0 && <span className="mcount">{RECIPES.length} recipes</span>}</div>
          </div>
          <div className="methods">
            {RECIPE_METHODS.map((m) => (
              <Link key={m.slug} className="method" href={methodPath(m)}>
                <Icon name={m.icon} />
                <b>{m.name}</b>
                {recipesFor(m.slug).length > 0 && <small>{recipesFor(m.slug).length} recipes</small>}
              </Link>
            ))}
          </div>
          {RECIPE_METHODS.map((m) => {
            const info = METHOD_INFO[m.slug];
            const list = recipesFor(m.slug).slice(0, 3);
            return (
              <div key={m.slug} className="mrow g g4">
                <div className="minfo">
                  <span><Icon name={m.icon} /></span>
                  <h3>{m.name}</h3>
                  <p>{info.blurb}</p>
                  <dl>
                    <div><dt>Heat</dt><dd>{info.heat}</dd></div>
                    <div><dt>Fuel</dt><dd>{info.fuel}</dd></div>
                  </dl>
                  <Link className="link" href={methodPath(m)}>All {m.name.toLowerCase()} recipes <Arrow /></Link>
                </div>
                {list.map((r) => <RecipeCard key={r.slug} r={r} />)}
                {list.length < 3 && <div aria-hidden="true" />}
              </div>
            );
          })}
        </div>
      </section>
      <div style={{ height: 96 }} />
    </div>
  );
}
