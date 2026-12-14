import Link from "next/link";
import { BEFORE_YOU_CALL } from "@/content/guide-links";
import { guideCardLayout, renderableGuides } from "@/content/guides";

/**
 * "Before you call" cards. Guide cards follow renderableGuides(). The calculator
 * card renders only when that page is indexable. A city card also needs a wage
 * row, so the line does not mention wages the price file does not have.
 */
export function PlanCards({
  city,
  showCalculator,
  hasWages,
  cardClass,
}: {
  city?: { slug: string; name: string };
  showCalculator: boolean;
  hasWages: boolean;
  cardClass: string;
}) {
  const live = new Set(renderableGuides().map((g) => g.slug));
  const cards: { href: string; title: string; body: string }[] = BEFORE_YOU_CALL.filter((c) => live.has(c.slug)).map((c) => ({
    href: "/guides/" + c.slug,
    title: c.title,
    body: c.body,
  }));
  if (showCalculator && (!city || hasWages)) {
    cards.push(
      city
        ? {
            href: "/cost-calculator?city=" + city.slug,
            title: "See a planning range with " + city.name + " labor wages",
            body: "Prices and wages link to their sources.",
          }
        : {
            href: "/cost-calculator",
            title: "See a planning range",
            body: "Prices and wages link to their sources. A planning range, not a quote.",
          },
    );
  }
  if (!cards.length) return null;
  const layout = guideCardLayout(cards.length);
  return (
    <div className={layout.className}>
      {cards.map((c) => (
        <Link key={c.href} className={cardClass} href={c.href} style={{ textDecoration: "none", color: "inherit" }}>
          <h3>{c.title}</h3>
          <p>{c.body}</p>
        </Link>
      ))}
    </div>
  );
}
