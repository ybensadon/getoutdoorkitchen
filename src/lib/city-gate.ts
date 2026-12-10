import { db } from "./db";
import { cityEligibility } from "./indexing";
import { getMainCity } from "./cities";

// Proxy check: does this city render (>= 3 qualifying builders and not hidden by an admin)? Memoized per server instance for
// five minutes so the proxy stays fast. Unknown city or database error -> not rendered (404).
const renderMemo = new Map<string, { at: number; rendered: boolean }>();
export async function isCityRendered(slug: string): Promise<boolean> {
  if (!getMainCity(slug)) return false;
  const hit = renderMemo.get(slug);
  if (hit && Date.now() - hit.at < 300_000) return hit.rendered;
  const prisma = db();
  let rendered = false;
  if (prisma) {
    try {
      const n = await prisma.contractorCity.count({ where: { city: { slug, hiddenAt: null }, contractor: { status: "verified" } } });
      rendered = cityEligibility({ verifiedContractors: n, dataFresh: false, hidden: false }).rendered;
    } catch (e) {
      console.error("[isCityRendered] database error", e);
    }
  }
  renderMemo.set(slug, { at: Date.now(), rendered });
  return rendered;
}
