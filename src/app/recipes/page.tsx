import Link from "next/link";
import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { Icon } from "@/components/Icon";
import { RECIPE_METHODS } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/recipes",
  title: "Fire-cooking recipes by method",
  description: "Recipes for every kind of fire: wood-fire oven, charcoal grill, smoker, asado, shawarma spit, kamado and griddle. Coming soon.",
  index: false,
});

export default function RecipesPage() {
  return (
    <ComingSoon
      crumbs={[{ href: "/", label: "Home" }, { label: "Recipes" }]}
      eyebrow="Cook by fire"
      title={<>Pick your flame. <i>We&apos;ll bring the recipe.</i></>}
      lede="Every recipe opens with the fire: how to build it, the temperatures to aim for and a timeline, before the ingredients and steps."
      status="Recipes are written and tested by a cook before they publish. The first ones are on the way for seven cooking methods."
      planned={[
        { icon: "flame", title: "Fire and heat setup first", body: "Where the coals go, dome and floor temperatures, and when to start." },
        { icon: "clock", title: "A real timeline", body: "From lighting the fire to the first plate, with times you can plan around." },
        { icon: "calc", title: "What you need outside", body: "Each recipe ends with the gear it needs, linked to the calculator." },
      ]}
    >
      <div className="soon-sub">
        <p className="eyebrow">Seven methods</p>
        <div className="methods" style={{ marginTop: 16 }}>
          {RECIPE_METHODS.map((m) => (
            <Link key={m.slug} className="method" href={`/recipes/method/${m.slug}`}>
              <Icon name={m.icon} />
              <b>{m.name}</b>
              <small>{m.note}</small>
            </Link>
          ))}
        </div>
      </div>
    </ComingSoon>
  );
}
