import Link from "next/link";
import { LogoMark, Wordmark } from "./Logo";
import { unsplashUrl } from "@/lib/photos";
import { cityPath } from "@/lib/cities";
import { indexableCityStatuses } from "@/lib/contractors";

type Col = { title: string; links: [string, string][] };

const COLS: Col[] = [
  { title: "Cost", links: [["Cost calculator", "/cost-calculator"], ["Appliances & extras", "/cost-calculator#appliances"], ["Utilities & permits", "/guides#utilities"]] },
  { title: "Ideas", links: [["Modern", "/ideas?style=modern"], ["Rustic", "/ideas?style=rustic"], ["Mediterranean", "/ideas?style=mediterranean"], ["Small spaces", "/ideas?size=small"]] },
  { title: "Recipes", links: [["Wood-fire oven", "/recipes/method/wood-fire-oven"], ["Smoker", "/recipes/method/smoker"], ["Asado", "/recipes/method/asado-parrilla"], ["Shawarma", "/recipes/method/shawarma-spit"], ["All methods", "/recipes"]] },
  { title: "Guides", links: [["Layout planning", "/guides/planning-your-outdoor-kitchen-layout"], ["Choosing a builder", "/contractors/how-we-choose"], ["All guides", "/guides"], ["About us", "/about"], ["Privacy", "/privacy"]] },
];

export async function Footer() {
  // Top live cities come from the shared eligibility gate (cached; none at build time).
  const live = (await indexableCityStatuses()).slice(0, 4);
  const cols: Col[] = [
    {
      title: "Contractors",
      links: [...live.map((c): [string, string] => [`Outdoor kitchen builders in ${c.name}, ${c.state}`, cityPath(c)]), ["All cities", "/contractors"]],
    },
    ...COLS,
  ];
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
            We never sell or pass on your contact details. You contact builders directly. Cost ranges appear only once they have dated, cited sources.
          </div>
          <div className="r">
            Photos by the photographers credited on each image, via <a href={unsplashUrl} rel="noopener">Unsplash</a>. <Link href="/photo-credits">All photo credits</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
