import Link from "next/link";
import { LogoMark, Wordmark } from "./Logo";
import { unsplashUrl } from "@/lib/photos";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";
import { isMethodIndexable, isRecipesHubIndexable, methodPath } from "@/lib/recipes";
import { AI_NOTE_SHORT, RECIPE_METHODS } from "@/lib/site";
import { computeLinkGate } from "@/lib/link-gate";

type Col = { title: string; links: [string, string][] };

/**
 * Footer links only to pages that are indexable (src/lib/link-gate.ts): no "coming soon" anchors, no noindex
 * pages and no filtered /ideas URLs. A column with no live link is left out.
 */
export async function Footer() {
  // Top live cities come from the shared eligibility gate (cached; none at build time).
  const cities = await indexableCityStatuses();
  const live = cities.slice(0, 4);
  const gate = computeLinkGate({ indexableCities: cities.length, recipesHubIndexable: isRecipesHubIndexable() });

  const cost: [string, string][] = [];
  if (gate.calculator) cost.push(["Cost calculator", "/cost-calculator"], ["Appliances & extras", "/cost-calculator#appliances"]);

  const ideas: [string, string][] = gate.ideas ? [["Design ideas", "/ideas"]] : [];

  const recipes: [string, string][] = RECIPE_METHODS.filter((m) => isMethodIndexable(m.slug)).slice(0, 4).map((m): [string, string] => [m.short, methodPath(m)]);
  if (gate.recipes) recipes.push(["All methods", "/recipes"]);

  const guides: [string, string][] = [["Layout planning", "/guides/planning-your-outdoor-kitchen-layout"], ["Choosing a builder", "/contractors/how-we-choose"], ["All guides", "/guides"], ["About us", "/about"], ["Privacy", "/privacy"]];

  const contractors: [string, string][] = live.map((c): [string, string] => ["Outdoor kitchen builders in " + c.name + ", " + c.state, cityPath(c)]);
  if (gate.contractors) contractors.push(["All cities", "/contractors"]);

  const cols: Col[] = [
    { title: "Contractors", links: contractors },
    { title: "Cost", links: cost },
    { title: "Ideas", links: ideas },
    { title: "Recipes", links: recipes },
    { title: "Guides", links: guides },
  ].filter((c) => c.links.length > 0);
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="top">
          <div className="brandcol">
            <Link className="logo" href="/">
              <LogoMark flame="#E5873A" vein="#A7B89A" line="#F7F1E8" />
              <Wordmark />
            </Link>
            <p style={{ marginTop: 18, maxWidth: 340, color: "#CFC6B8", fontSize: 15.5 }}>
              Build it, price it, find the builder, then cook in it. Ideas, cost ranges, local builders and fire-cooking recipes for kitchens under the open sky.
            </p>
          </div>
          <div className="cols">
            {cols.map((c) => (
              <div key={c.title}>
                <h5>{c.title}</h5>
                <ul>
                  {c.links.map(([label, href]) => (
                    <li key={label}>
                      <Link href={href}>{label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
        <div className="bot">
          <div className="l">
            <p style={{ margin: 0 }}>{AI_NOTE_SHORT}</p>
            <p style={{ margin: "8px 0 0" }}>
              We never sell or pass on your contact details. You contact builders directly. Cost ranges appear only once they have dated, cited sources.
            </p>
          </div>
          <div className="r">
            Photos by the photographers credited on each image, via <a href={unsplashUrl} rel="noopener">Unsplash</a>. <Link href="/photo-credits">All photo credits</Link>
            <br />
            IP geolocation by <a href="https://db-ip.com" rel="noopener">DB-IP</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
