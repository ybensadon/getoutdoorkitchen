import { db } from "./db";
import { cityEligibility } from "./indexing";
import { getMainCity } from "./cities";

// Proxy check: does this city render (>= 3 qualifying builders and not hidden by an admin)? Memoized per server instance for
// five minutes so the proxy stays fast. Unknown city or database error -> not rendered (404). Cities added from the
// visitor city queue exist only in the database, so any well-formed slug is checked there (an unknown one counts 0).
const renderMemo = new Map<string, { at: number; rendered: boolean }>();
export async function isCityRendered(slug: string): Promise<boolean> {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*-[a-z]{2}$/.test(slug) || slug.length > 80) return false;
  const hit = renderMemo.get(slug);
  if (hit && Date.now() - hit.at < 300_000) return hit.rendered;
  const prisma = db();
  let rendered = false;
  if (prisma) {
    try {
      const n = await prisma.contractorCity.count({ where: { excludedReason: null, city: { slug, hiddenAt: null }, contractor: { status: "verified" } } });
      rendered = cityEligibility({ verifiedContractors: n, dataFresh: false, hidden: false }).rendered;
    } catch (e) {
      console.error("[isCityRendered] database error", e);
    }
  }
  // Bounded: unknown slugs (typos, scanners) must not grow the memo without limit.
  if (renderMemo.size >= 2000 && !getMainCity(slug)) renderMemo.delete(renderMemo.keys().next().value as string);
  renderMemo.set(slug, { at: Date.now(), rendered });
  return rendered;
}
