import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SlotPhoto } from "@/components/SlotPhoto";
import { getMethod, recipePath, type Recipe } from "@/lib/recipes";

/** Recipe card (.rcard) from the recipes mocks. */
export async function RecipeCard({ r }: { r: Recipe }) {
  const m = getMethod(r.method)!;
  return (
    <Link className="rcard zoom" href={recipePath(r)}>
      <SlotPhoto slot={"recipe:" + r.slug} fallback={r.fallbackPhoto} alt={r.title} placeholderIcon={m.icon} placeholderLabel={r.title} style={{ aspectRatio: "4/5" }}>
        <span className="mtag"><Icon name={m.icon} />{m.name}</span>
      </SlotPhoto>
      <h3>{r.title}</h3>
      <div className="meta"><span><Icon name="thermo" />{r.card[0]}</span><span><Icon name="clock" />{r.card[1]}</span></div>
    </Link>
  );
}
