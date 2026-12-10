import { NextResponse, type NextRequest } from "next/server";
import { publishedGuides } from "@/content/guides";
import { PILOT_CITIES, RECIPE_METHODS } from "@/lib/site";

/**
 * Unknown slugs under the dynamic routes get a real 404 with the branded not-found page,
 * instead of a 200 Partial Prerender shell that streams the not-found UI (a soft 404).
 * We rewrite to a path no route matches, so Next renders app/not-found.tsx with status 404.
 */
const KNOWN: Record<string, Set<string>> = {
  "/guides/": new Set(publishedGuides().map((g) => g.slug)),
  "/contractors/": new Set<string>([...PILOT_CITIES.map((c) => c.slug), "how-we-choose"]),
  "/recipes/method/": new Set<string>(RECIPE_METHODS.map((m) => m.slug)),
};

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  for (const [prefix, slugs] of Object.entries(KNOWN)) {
    if (!pathname.startsWith(prefix)) continue;
    const slug = pathname.slice(prefix.length).split("/")[0];
    if (slug && !slugs.has(slug)) {
      return NextResponse.rewrite(new URL("/_not-found-page", request.url));
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/guides/:slug", "/contractors/:slug", "/recipes/method/:method"],
};
