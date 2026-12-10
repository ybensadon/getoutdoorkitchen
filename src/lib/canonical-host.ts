/**
 * Canonical host and protocol rule. Pure, so it can be tested without a server.
 *
 * Every request to the site's own hosts (the www host and its bare domain) must end up on https://www... in ONE
 * 301 with the same path and query: http on either host, and https on the bare host. Other hosts (the
 * *.onrender.com address, localhost, preview URLs) are left alone so health checks and local dev keep working.
 *
 * Render terminates TLS in front of the app and sends x-forwarded-proto. Render's own edge also redirects
 * http to https (and the bare domain to www), so in production this is the safety net for a request that reaches the app
 * on the wrong host or protocol; see src/proxy.ts.
 */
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
  const host = (req.host ?? "").split(",")[0].trim().toLowerCase().replace(/\.$/, "").replace(/:\d+$/, "");
  if (host !== canonical && host !== bare) return null;
  const proto = (req.proto ?? "").split(",")[0].trim().toLowerCase();
  if (host === canonical && proto !== "http") return null;
  return "https://" + canonical + req.pathname + req.search;
}
