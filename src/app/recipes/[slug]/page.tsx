import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Embers } from "@/components/Embers";
import { Arrow, Icon } from "@/components/Icon";
import { PrintButton } from "@/components/PrintButton";
import { RecipeCard } from "@/components/RecipeCard";
import { SlotPhoto } from "@/components/SlotPhoto";
import { photoForSlot, sizedSrc } from "@/lib/db-photos";
import { PHOTOS } from "@/lib/photos";
import { RECIPES, getMethod, getRecipe, humanMinutes, isRecipeIndexable, isReviewed, methodPath, recipeJsonLd, recipePath, recipesFor, type Recipe } from "@/lib/recipes";
import { AI_NOTE_SHORT, SITE_URL } from "@/lib/site";
import { recipeTitle } from "@/lib/title";
import { getLinkGate } from "@/lib/link-gate.server";
import { breadcrumbJsonLd, jsonLdScript, pageMetadata } from "@/lib/seo";
import "../recipes.css";

export function generateStaticParams() {
  return RECIPES.map((r) => ({ slug: r.slug }));
}

async function imageFor(r: Recipe): Promise<string | null> {
  const p = await photoForSlot("recipe:" + r.slug);
  if (p) return p.source === "pixabay" ? p.src : sizedSrc(p, 1200);
  return r.fallbackPhoto ? PHOTOS[r.fallbackPhoto].src : null;
}

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const r = getRecipe(slug);
  if (!r) return { robots: { index: false, follow: false } };
  const m = getMethod(r.method)!;
  const t = recipeTitle(r.title, m.short);
  return pageMetadata({
    path: recipePath(r),
    title: t.title,
    absoluteTitle: t.absolute,
    description: r.description,
    index: isRecipeIndexable(r),
    image: (await imageFor(r)) ?? undefined,
  });
}

export default async function RecipePage({ params }: PageProps<"/recipes/[slug]">) {
  const { slug } = await params;
  const r = getRecipe(slug);
  if (!r) notFound();
  const m = getMethod(r.method)!;
  const gate = await getLinkGate();
  const more = recipesFor(r.method).filter((x) => x.slug !== r.slug).slice(0, 3);
  const crumbs = [
    { name: "Home", path: "/" },
    { name: "Recipes", path: "/recipes" },
    { name: m.name, path: methodPath(m) },
    { name: r.title, path: recipePath(r) },
  ];
  const essentials = r.needs.filter((n) => n.essential).map((n) => n.appliance);
  const calcHref = "/cost-calculator?items=" + [...new Set(essentials)].join(",");
  return (
    <div className="pg-recipe">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(breadcrumbJsonLd(SITE_URL, crumbs))} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(recipeJsonLd(r, await imageFor(r)))} />
      <section className="rtop">
        <div className="wrap">
          <nav className="crumbs" aria-label="Breadcrumb">
            <span className="crumb"><Link href="/">Home</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><Link href="/recipes">Recipes</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><Link href={methodPath(m)}>{m.name}</Link></span>
            <span className="crumb"><span aria-hidden="true">/</span><span>{r.title}</span></span>
          </nav>
          <div className="rh">
            <div className="pic">
              <SlotPhoto slot={"recipe:" + r.slug} fallback={r.fallbackPhoto} alt={r.title} priority sizes="(max-width: 760px) 100vw, 58vw" placeholderIcon={m.icon} placeholderLabel={r.title} style={{ aspectRatio: "5/4" }}>
                <span className="mtag"><Icon name={m.icon} />{m.name}</span>
              </SlotPhoto>
            </div>
            <div className="info">
              <p className="eyebrow">{m.name} · {r.style}</p>
              <h1 className="h1" style={{ marginTop: 12 }}>{r.titleLead} <i>{r.titleEm}</i></h1>
              <p className="lede" style={{ marginTop: 14 }}>{r.description}</p>
              <div className="stats">
                {r.stats.map(([icon, label, value]) => (
                  <div key={label}><Icon name={icon} /><span><small>{label}</small><b>{value}</b></span></div>
                ))}
              </div>
              <div className="rbtns">
                <a className="btn btn-clay" href="#steps">Jump to recipe</a>
                <PrintButton className="btn btn-ghost" label="Print" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec fire">
        <Embers n={14} />
        <div className="wrap">
          <div className="sec-head">
            <div className="l"><p className="eyebrow light">Fire &amp; heat setup</p><h2 className="h2">{r.fire.lead} <i>{r.fire.em}</i></h2></div>
            <div className="r"><span className="small" style={{ color: "#B9B0A2" }}>{r.fire.start}</span></div>
          </div>
          <div className="g g12">
            <div className="dia">
              <div className="bigico"><Icon name={m.icon} /></div>
              <div className="temps">
                {r.fire.temps.map(([k, v]) => <div key={k}><small>{k}</small><b>{v}</b></div>)}
              </div>
            </div>
            <div className="fs">
              {r.fire.steps.map(([h, p], i) => (
                <div key={h} className="fstep"><span className="n">{i + 1}</span><div><h3>{h}</h3><p>{p}</p></div></div>
              ))}
            </div>
          </div>
          <div className="timeline">
            {r.timeline.map(([when, what, note]) => <div key={when + what}><small>{when}</small><b>{what}</b><span>{note}</span></div>)}
          </div>
        </div>
      </section>

      <section className="body" id="steps">
        <div className="wrap g g12">
          <aside className="ing">
            <h2>Ingredients</h2>
            <div className="yield"><span>Makes</span><b className="mono">{r.yield}</b></div>
            {r.ingredients.map((g) => (
              <div key={g.group}>
                <h4>{g.group}</h4>
                <ul>{g.items.map(([q, item]) => <li key={item}><span className="q">{q}</span><span>{item}</span></li>)}</ul>
              </div>
            ))}
          </aside>
          <div className="steps">
            <h2>Method</h2>
            <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
              {r.steps.map(([h, t, p], i) => (
                <li key={h} className="st" id={"step-" + (i + 1)}>
                  <span className="sn">{String(i + 1).padStart(2, "0")}</span>
                  <div>
                    <div className="sth"><h3>{h}</h3><span className="tchip"><Icon name="clock" />{t}</span></div>
                    <p>{p}</p>
                  </div>
                </li>
              ))}
            </ol>
            {r.tip ? <div className="tipbox"><Icon name="leaf" /><span><b>{r.tip[0]}.</b> {r.tip[1]}</span></div> : null}
            <p className="rnote">
              Prep {humanMinutes(r.prepMinutes)} · cook {humanMinutes(r.cookMinutes)}.{" "}
              {isReviewed(r) ? <>Cooked and edited by {r.reviewedBy}.</> : null} {AI_NOTE_SHORT} Safe minimum temperatures follow the{" "}
              <a href="https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart" rel="noopener">USDA chart</a>.
            </p>
          </div>
        </div>
      </section>

      <section className="sec need">
        <div className="wrap">
          <div className="sec-head">
            <div className="l"><p className="eyebrow">What you need in your outdoor kitchen</p><h2 className="h2">{r.needsTitle[0]} <i>{r.needsTitle[1]}</i></h2></div>
            <div className="r">{gate.ideas && <Link className="link" href="/ideas">See outdoor kitchen ideas <Arrow /></Link>}</div>
          </div>
          <div className="g g4 needg">
            {r.needs.map((n) => (
              <div key={n.title} className="nitem">
                <span><Icon name={n.icon} /></span>
                <span className={"tag " + (n.essential ? "clay" : "herb")}>{n.essential ? "Essential" : "Nice to have"}</span>
                <h3>{n.title}</h3>
                <p>{n.body}</p>
              </div>
            ))}
          </div>
          {gate.calculator && (
            <div className="needcta">
              <div className="t"><h3>Add these <i>to your plan.</i></h3><p>Open the calculator with the essentials for this recipe already selected.</p></div>
              <div className="a"><Link className="btn btn-clay" href={calcHref}>Open calculator <Arrow /></Link></div>
            </div>
          )}
        </div>
      </section>

      {more.length > 0 && (
        <section className="sec more-sec">
          <div className="wrap">
            <div className="sec-head">
              <div className="l"><p className="eyebrow">Keep the fire going</p><h2 className="h2">More for the {m.name.toLowerCase()}.</h2></div>
              <div className="r"><Link className="link" href={methodPath(m)}>All {m.name.toLowerCase()} recipes <Arrow /></Link></div>
            </div>
            <div className="g g3 more3">
              {more.map((x) => <RecipeCard key={x.slug} r={x} />)}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
