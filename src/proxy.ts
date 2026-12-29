import { NextResponse, type NextRequest } from "next/server";
import { publishedDesigns } from "@/content/designs";
import { renderableGuides } from "@/content/guides";
import { RECIPE_METHODS, SITE_URL } from "@/lib/site";
import recipes from "@/content/recipes.json";
import { isCityRendered } from "@/lib/city-gate";
import { canonicalRedirect } from "@/lib/canonical-host";
import { geoBlockResponse } from "@/lib/geo-block.server";

/**
 * Country blocking runs first: CN/IN visitors get 403 before any redirect. Genuine Googlebot and Bingbot are
 * allowed through by IP (bundled official ranges, with reverse DNS as a fallback). /api/health is excluded from the
 * matcher so Render health checks keep getting 200, including on getoutdoorkitchen.onrender.com.
 *
 * Then host and protocol: every request on the site's own hosts, and on the Render hostname, is sent to
 * https://www (one 301).
 *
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
  if (prefix === "/designs/") return publishedDesigns().some((d) => d.slug === slug);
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
const PREFIXES = ["/designs/", "/guides/", "/contractors/", "/recipes/method/", "/recipes/"];

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  // Country block (CN, IN by default) before any redirect. /api/health is also excluded by the matcher.
  const blocked = await geoBlockResponse(request);
  if (blocked) return blocked;
  // One 301 to https://www for http on either host, for the bare domain, and for the Render hostname
  // (src/lib/canonical-host.ts). Host comes from x-forwarded-host when a proxy set it, otherwise Host.
  const canonical = canonicalRedirect(
    { host: request.headers.get("x-forwarded-host") ?? request.headers.get("host"), proto: request.headers.get("x-forwarded-proto"), pathname, search },
    SITE_URL,
  );
  if (canonical) return NextResponse.redirect(canonical, 301);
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

// Runs on every page request (the host and protocol rule applies to all of them), but not on build assets,
// photos, icons or the health check. Render calls /api/health on the instance; that path must stay HTTP 200
// even when the Host header is getoutdoorkitchen.onrender.com.
export const config = {
  matcher: ["/((?!_next/static|_next/image|api/health|photos/|favicon.ico|icon.svg).*)"],
};
