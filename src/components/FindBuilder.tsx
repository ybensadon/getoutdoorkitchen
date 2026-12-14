import Link from "next/link";
import type { ReactNode } from "react";
import { getRenderableGuide } from "@/content/guides";
import { GUIDE_BUILDER_BLOCKS, builderCitiesForGuide, type GuideCityRef } from "@/content/guide-links";

/** A guide link only when that guide renders. Otherwise the words stay, with no href. */
export function GuideLink({ slug, children }: { slug: string; children: ReactNode }) {
  if (!getRenderableGuide(slug)) return children;
  return (
    <Link className="link" href={"/guides/" + slug}>
      {children}
    </Link>
  );
}

/** Calculator link only while the calculator is indexable. */
export function MaybeCalc({ show, children }: { show: boolean; children: ReactNode }) {
  if (!show) return children;
  return (
    <Link className="link" href="/cost-calculator">
      {children}
    </Link>
  );
}

/**
 * "Find a builder in your city", after a guide checklist. Cities are the indexable
 * set the page already loaded. An empty set hides the block, including the hub link.
 */
export function FindBuilder({ slug, cities, number }: { slug: string; cities: readonly GuideCityRef[]; number: string }) {
  const spec = GUIDE_BUILDER_BLOCKS[slug];
  if (!spec || cities.length === 0) return null;
  const picked = builderCitiesForGuide(slug, cities);
  return (
    <>
      <h2 id="builders">
        <span className="n">{number}</span>Find a builder in your city
      </h2>
      <p>{spec.intro}</p>
      <p>Each city list shows why a builder is there and when we checked its own website. There are no lead forms: you call or visit a builder directly.</p>
      {picked.length > 0 && (
        <ul className="srcs">
          {picked.map((c) => (
            <li key={c.slug}>
              <Link className="link" href={"/contractors/" + c.slug}>
                Outdoor kitchen builders in {c.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
      <p>
        <Link className="link" href="/contractors">
          Browse outdoor kitchen builders in all {cities.length} cities
        </Link>
      </p>
    </>
  );
}
