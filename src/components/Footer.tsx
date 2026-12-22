import Link from "next/link";
import { LogoMark, Wordmark } from "./Logo";
import { unsplashUrl } from "@/lib/photos";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";
import { isRecipesHubIndexable, methodPath } from "@/lib/recipes";
import { AI_NOTE_SHORT, RECIPE_METHODS } from "@/lib/site";
import { computeLinkGate } from "@/lib/link-gate";

type Col = { title: string; links: [string, string][] };

/** Spans within the footer's remaining 8 columns. Three columns (Contractors, Guides, About) are 3 + 3 + 2. */
function columnSpans(count: number): number[] {
  if (count <= 1) return [8];
  if (count === 2) return [4, 4];
  if (count === 3) return [3, 3, 2];
  if (count === 4) return [2, 2, 2, 2];
  const base = Math.floor(8 / count);
  let extra = 8 - base * count;
  return Array.from({ length: count }, () => {
    const span = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra -= 1;
    return span;
  });
}

/**
 * Footer links only to indexable pages (src/lib/link-gate.ts), except the Recipes column, which links to
 * the live method pages and /recipes even while those pages are noindex. No placeholder anchors and no
 * filtered /ideas URLs. A column with no live link is left out.
 */
export async function Footer() {
  // Top live cities come from the shared eligibility gate (cached; none at build time).
  const cities = await indexableCityStatuses();
  const live = cities.slice(0, 4);
  const gate = computeLinkGate({ indexableCities: cities.length, recipesHubIndexable: isRecipesHubIndexable() });

  const cost: [string, string][] = [["Browse kitchens", "/designs"]];
  if (gate.calculator) cost.push(["Cost calculator", "/cost-calculator"], ["Appliances & extras", "/cost-calculator#appliances"]);


  const recipes: [string, string][] = RECIPE_METHODS.slice(0, 4).map((m): [string, string] => [m.short, methodPath(m)]);
  recipes.push(["All methods", "/recipes"]);

  const guides: [string, string][] = [["Layout planning", "/guides/planning-your-outdoor-kitchen-layout"], ["Choosing a builder", "/contractors/how-we-choose"], ["All guides", "/guides"]];
  const about: [string, string][] = [["About us", "/about"], ["Privacy", "/privacy"]];

  const contractors: [string, string][] = live.map((c): [string, string] => [c.name + ", " + c.state, cityPath(c)]);
  if (gate.contractors) contractors.push(["All cities", "/contractors"]);

  // Contractors column last (redesign, Dec 19, 2026).
  const cols: Col[] = [
    { title: "Design & cost", links: cost },
    { title: "Recipes", links: recipes },
    { title: "Guides", links: guides },
    { title: "About", links: about },
    { title: "Contractors", links: contractors },
  ].filter((c) => c.links.length > 0);
  // Brand is span 4 of the 12-column footer. The link columns share the other 8, each span 2–4, so the row fills the width.
  const spans = columnSpans(cols.length);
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
              Design it, price it, then cook in it. A free outdoor kitchen designer, cost ranges, fire-cooking recipes and how-to guides for kitchens under the open sky.
            </p>
          </div>
          <div className="cols">
            {cols.map((c, i) => (
              <div key={c.title} className={"span-" + spans[i]}>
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
              We never sell or pass on your contact details. You contact builders directly. Cost ranges are planning ranges, not quotes, built from dated, cited prices.
            </p>
          </div>
          <div className="r">
            Photos by the photographers credited on each image, via <a href={unsplashUrl} rel="noopener">Unsplash</a>. <Link href="/photo-credits">All photo credits</Link>
            <br />
            Location data by <a href="https://db-ip.com" rel="noopener">DB-IP</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
