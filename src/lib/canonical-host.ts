/**
 * Canonical host and protocol rule. Pure, so it can be tested without a server.
 *
 * Every request to the site's own hosts (the www host and its bare domain) must end up on https://www... in ONE
 * 301 with the same path and query: http on either host, and https on the bare host. Requests to the Render
 * hostname (getoutdoorkitchen.onrender.com) also 301 to https://www... with the same path and query, so visitors
 * and bots cannot skip Cloudflare by using the origin address.
 *
 * The health check path, localhost, 127.0.0.1 and preview URLs are left alone so Render deploys and local
 * dev keep working. src/proxy.ts also excludes /api/health from its matcher, so Render's HTTP probes never
 * enter this rule.
 *
 * Render terminates TLS in front of the app and sends x-forwarded-proto. Render's own edge also redirects
 * http to https (and the bare domain to www), so in production this is the safety net for a request that reaches the app
 * on the wrong host or protocol; see src/proxy.ts.
 */

/** Render's public hostname for this service. Matched case-insensitively after the same host normalisation as the site hosts. */
const RENDER_HOST = "getoutdoorkitchen.onrender.com";

/** First host in a comma-separated x-forwarded-host / Host value, lowercased, without a trailing dot or port. */
export function requestHost(host: string | null): string {
  return (host ?? "").split(",")[0].trim().toLowerCase().replace(/\.$/, "").replace(/:\d+$/, "");
}

/** Render's healthCheckPath (render.yaml) and any nested path under it. */
export function isHealthCheckPath(pathname: string): boolean {
  return pathname === "/api/health" || pathname.startsWith("/api/health/");
}

export function canonicalRedirect(
  req: { host: string | null; proto: string | null; pathname: string; search: string },
  siteUrl: string,
): string | null {
  let site: URL;
  try {
    site = new URL(siteUrl);
  } catch {
    return null;
  }
  if (site.protocol !== "https:") return null;
  const canonical = site.host.toLowerCase();
  const bare = canonical.replace(/^www\./, "");
  const host = requestHost(req.host);
  // Health checks must keep returning 200 on every host, including the onrender.com address.
  if (isHealthCheckPath(req.pathname)) return null;
  const target = "https://" + canonical + req.pathname + req.search;
  // Origin hostname: always send visitors and bots to the Cloudflare-fronted canonical host.
  if (host === RENDER_HOST) return target;
  if (host !== canonical && host !== bare) return null;
  const proto = (req.proto ?? "").split(",")[0].trim().toLowerCase();
  if (host === canonical && proto !== "http") return null;
  return target;
}
