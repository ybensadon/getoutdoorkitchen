import { NextResponse, type NextRequest } from "next/server";
import { renderableGuides } from "@/content/guides";
import { RECIPE_METHODS } from "@/lib/site";
import recipes from "@/content/recipes.json";
import { isCityRendered } from "@/lib/city-gate";

/**
 * Unknown slugs under the dynamic routes get a real 404 with the branded not-found page,
 * instead of a 200 Partial Prerender shell that streams the not-found UI (a soft 404).
 * We rewrite to a path no route matches, so Next renders app/not-found.tsx with status 404.
 *
 * City pages: all main US cities are known (owner decision: launch all main cities at once),
 * but a city whose eligibility is "not_rendered" (fewer than 3 verified contractors in the
 * database) is a 404. The check runs here, before streaming starts, because with Cache Components
 * a notFound() inside the page would arrive after a 200 status. The same `cityEligibility`
 * decides robots, sitemap and internal links.
 */
async function isKnown(prefix: string, slug: string): Promise<boolean> {
  if (prefix === "/guides/") return renderableGuides().some((g) => g.slug === slug);
  if (prefix === "/recipes/method/") return RECIPE_METHODS.some((m) => m.slug === slug);
  if (prefix === "/recipes/") return recipes.recipes.some((r) => r.slug === slug);
  if (prefix === "/contractors/") {
    if (slug === "how-we-choose") return true;
    return isCityRendered(slug);
  }
  return true;
}

// Longest first: "/recipes/method/x" must not be read as recipe "method".
const PREFIXES = ["/guides/", "/contractors/", "/recipes/method/", "/recipes/"];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  for (const prefix of PREFIXES) {
    if (!pathname.startsWith(prefix)) continue;
    const slug = pathname.slice(prefix.length).split("/")[0];
    if (slug && !(await isKnown(prefix, slug))) {
      return NextResponse.rewrite(new URL("/_not-found-page", request.url));
    }
    break;
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/guides/:slug", "/contractors/:slug", "/recipes/method/:method", "/recipes/:slug"],
};
