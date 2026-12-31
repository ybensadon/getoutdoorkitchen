import Link from "next/link";
import type { PriceTable } from "@/lib/estimate";
import type { CuratedDesign } from "@/content/designs";
import { budgetTier, designView, rangeText, specLine } from "@/lib/designs";

/** Hub / related-design card: the designer's own 2.5D preview of this exact config, server-rendered. */
export function DesignCard({ d, prices, heading = "h2" }: { d: CuratedDesign; prices: PriceTable; heading?: "h2" | "h3" }) {
  const v = designView(prices, d);
  const H = heading;
  const unpriced = v.lines.some((l) => !l.range || l.quote.length > 0) || d.quoteOnly.length > 0;
  const href = `/designs/${d.slug}`;
  return (
    <article
      className="dz-card"
      data-design-card=""
      data-layout={d.config.layout}
      data-budget={budgetTier(v.total?.low).id}
      data-shelter={d.config.cover === "open" ? "open" : d.config.cover === "pergola" ? "pergola" : "covered"}
      data-feature={d.signatureFeatures.join(" ")}
    >
      <Link className="dz-card-main" href={href}>
        <div className="dz-thumb" aria-hidden="true" dangerouslySetInnerHTML={{ __html: v.stage }} />
        <div className="dz-body">
          <H className="dz-title">{d.title}</H>
          <p className="dz-sub">{d.subtitle}</p>
          <p className="dz-spec">{specLine(d)}</p>
          <ul className="dz-tags" aria-label="Signature features">
            {d.featureTags.slice(0, 3).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="dz-price">
            {rangeText(v.total)}
            <small>Priced parts only{unpriced ? " · Get a quote for finishes" : ""}</small>
          </p>
        </div>
      </Link>
      <div className="dz-acts">
        <a className="btn btn-ghost btn-sm" href={v.designerHref} aria-label={"Start from this layout: " + d.title}>
          Use layout
        </a>
      </div>
    </article>
  );
}
