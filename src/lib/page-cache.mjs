/**
 * Cache-Control for public page responses.
 *
 * Why this exists: every public page on this site has a dynamic part rendered per request (the header, footer,
 * home, hub, guide, city and sitemap read the city list from the database after `await connection()`, because the
 * build has no database). Next.js marks such responses as dynamic and sends
 * `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`, so browsers and CDNs re-download the
 * full HTML on every visit. Neither `headers()` in next.config.ts nor headers set by src/proxy.ts can change it:
 * Next.js writes its own Cache-Control after both have run.
 *
 * The HTML itself is the same for every visitor (the per-visitor "builders near you" block is filled client-side
 * by /api/nearby, and no page sets cookies), so public pages can be cached briefly:
 *   - max-age=60: a browser may reuse the page for 60 s (repeat views, back/forward) without asking again;
 *   - s-maxage=300: a shared cache (CDN) may keep it for 5 minutes;
 *   - stale-while-revalidate=86400: a shared cache may serve the stored copy while it refreshes in the background.
 * The short browser lifetime keeps a deploy's new HTML (which points at new hashed JS/CSS) reaching visitors
 * within a minute.
 *
 * scripts/start.mjs applies this when the production server sends the response headers.
 */

export const PUBLIC_PAGE_CACHE_CONTROL = "public, max-age=60, s-maxage=300, stale-while-revalidate=86400";

// Paths that must never be cached by this policy, even though they are not pages.
const NEVER_CACHE = [/^\/api(\/|$)/, /^\/admin(\/|$)/, /^\/_next(\/|$)/, /^\/photo-assets(\/|$)/];

/**
 * Returns the Cache-Control value to send instead of `current`, or null to leave the response unchanged.
 * Only successful (200) GET/HEAD HTML page responses and the sitemap/robots files that Next.js marked
 * uncacheable are changed. Errors, redirects, API routes, static assets and anything with its own caching
 * policy keep the header Next.js chose.
 */
export function publicPageCacheControl({ method, url, statusCode, contentType, current }) {
  if (method !== "GET" && method !== "HEAD") return null;
  if (statusCode !== 200) return null;
  let pathname;
  try {
    pathname = new URL(url ?? "/", "http://localhost").pathname;
  } catch {
    return null;
  }
  if (NEVER_CACHE.some((re) => re.test(pathname))) return null;
  const type = String(contentType ?? "").toLowerCase();
  const isPage = type.startsWith("text/html") || type.startsWith("text/x-component");
  const isSitemapOrRobots = pathname === "/sitemap.xml" || pathname === "/robots.txt";
  if (!isPage && !isSitemapOrRobots) return null;
  const cc = String(current ?? "").toLowerCase();
  // Page responses Next.js marked dynamic, and the sitemap/robots default (public, max-age=0, must-revalidate).
  if (cc.includes("no-store")) return PUBLIC_PAGE_CACHE_CONTROL;
  if (isSitemapOrRobots && /^public,\s*max-age=0,\s*must-revalidate$/.test(cc.trim())) return PUBLIC_PAGE_CACHE_CONTROL;
  return null;
}
