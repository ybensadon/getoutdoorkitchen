import type { Metadata } from "next";
import { ComingSoon } from "@/components/ComingSoon";
import { APPLIANCE_ROWS } from "@/lib/site";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  path: "/cost-calculator",
  title: "Outdoor kitchen cost calculator",
  description: "Price an outdoor kitchen by layout, size, countertop, appliances and utilities. Coming soon, with a cited source for every line.",
  index: false,
});

export default function CalculatorPage() {
  return (
    <ComingSoon
      crumbs={[{ href: "/", label: "Home" }, { label: "Cost calculator" }]}
      eyebrow="Cost calculator"
      title={<>What would <i>yours</i> cost?</>}
      lede="Pick a layout, size, countertop and the appliances you dream about, from pizza ovens to tandoors. You'll get a low, likely and high range, split into structure, counters, appliances, utilities, labor and permits."
      status="We're collecting dated, cited prices for every line first. Dollar ranges appear only once those sources are in place, and each range will show where its numbers come from."
      planned={[
        { icon: "layers", title: "Layout, size and cover", body: "Straight, L, U, island or galley; length in feet; open, pergola or roof." },
        { icon: "grill", title: "79 appliances and extras", body: "Nine scrolling rows, from wood ovens and tandoors to kegerators and misting systems." },
        { icon: "bolt", title: "Utilities priced separately", body: "Gas, electric and plumbing runs, measured from the house." },
      ]}
    >
      <div className="soon-sub" id="appliances">
        <p className="eyebrow">The nine appliance rows</p>
        <div className="soon-list">
          {APPLIANCE_ROWS.map((r) => (
            <span key={r} className="it-row">{r}</span>
          ))}
        </div>
      </div>
    </ComingSoon>
  );
}
