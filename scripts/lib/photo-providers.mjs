// Photo providers for the photos job. Each adapter follows the provider's API terms:
// - Unsplash (https://unsplash.com/documentation, API guidelines): hotlink the returned image URLs,
//   fire links.download_location when a photo is used, credit the photographer and Unsplash with
//   utm_source/utm_medium links. Key goes in the Authorization header.
// - Pixabay (https://pixabay.com/api/docs/): cache requests for 24 hours, no permanent hotlinking
//   (download approved images to our server), show where images are from. Content License.
// - Pexels (https://www.pexels.com/api/documentation/): optional, used only if PEXELS_API_KEY is set
//   (new keys were paused when this was written). Credit the photographer and Pexels.
// Keys are never logged; error messages are scrubbed of query strings.

export const UTM = "utm_source=getoutdoorkitchen&utm_medium=referral";

export function scrub(msg) {
  return String(msg || "").replace(/([?&](key|client_id|access_key)=)[^&\s]+/gi, "$1***");
}

export function enabledProviders(env) {
  const out = [];
  if (env.UNSPLASH_ACCESS_KEY) out.push("unsplash");
  if (env.PIXABAY_API_KEY) out.push("pixabay");
  if (env.PEXELS_API_KEY) out.push("pexels");
  return out;
}

const withUtm = (u) => (u ? u + (u.includes("?") ? "&" : "?") + UTM : u);

/** Unsplash search JSON -> Photo rows (without slot/query). Skips Unsplash+ (premium) photos. */
export function parseUnsplash(json) {
  return (json?.results || [])
    .filter((p) => p && p.id && p.urls?.raw && !p.premium && !p.plus)
    .map((p) => ({
      source: "unsplash",
      sourceId: String(p.id),
      url: p.urls.raw,
      previewUrl: p.urls.small || p.urls.thumb || null,
      downloadLocation: p.links?.download_location || null,
      photographer: p.user?.name || p.user?.username || "Unknown",
      photographerUrl: withUtm(p.user?.links?.html || (p.user?.username ? "https://unsplash.com/@" + p.user.username : "https://unsplash.com")),
      sourceUrl: withUtm(p.links?.html || "https://unsplash.com/photos/" + p.id),
      licenseText: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      width: Number(p.width) || 0,
      height: Number(p.height) || 0,
      alt: p.alt_description || p.description || null,
      tags: (p.tags || []).map((t) => t.title).filter(Boolean).slice(0, 12),
    }));
}

/** Pixabay search JSON -> Photo rows. url is the temporary large URL; it is never rendered. */
export function parsePixabay(json) {
  return (json?.hits || [])
    .filter((h) => h && h.id && (h.largeImageURL || h.webformatURL))
    .map((h) => ({
      source: "pixabay",
      sourceId: String(h.id),
      url: h.largeImageURL || h.webformatURL,
      previewUrl: h.previewURL || h.webformatURL || null,
      downloadLocation: null,
      photographer: h.user || "Pixabay contributor",
      photographerUrl: h.user && h.user_id ? "https://pixabay.com/users/" + encodeURIComponent(h.user) + "-" + h.user_id + "/" : "https://pixabay.com/",
      sourceUrl: h.pageURL || "https://pixabay.com/",
      licenseText: "Pixabay Content License",
      licenseUrl: "https://pixabay.com/service/license-summary/",
      width: Number(h.imageWidth) || Number(h.webformatWidth) || 0,
      height: Number(h.imageHeight) || Number(h.webformatHeight) || 0,
      alt: null,
      tags: String(h.tags || "").split(",").map((t) => t.trim()).filter(Boolean).slice(0, 12),
    }));
}

/** Pexels search JSON -> Photo rows. */
export function parsePexels(json) {
  return (json?.photos || [])
    .filter((p) => p && p.id && p.src?.original)
    .map((p) => ({
      source: "pexels",
      sourceId: String(p.id),
      url: p.src.original,
      previewUrl: p.src.medium || p.src.small || null,
      downloadLocation: null,
      photographer: p.photographer || "Pexels photographer",
      photographerUrl: p.photographer_url || "https://www.pexels.com/",
      sourceUrl: p.url || "https://www.pexels.com/",
      licenseText: "Pexels License",
      licenseUrl: "https://www.pexels.com/license/",
      width: Number(p.width) || 0,
      height: Number(p.height) || 0,
      alt: p.alt || null,
      tags: [],
    }));
}

async function getJson(fetchImpl, url, headers) {
  const res = await fetchImpl(url, { headers: { Accept: "application/json", "Accept-Version": "v1", ...headers }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error("HTTP " + res.status + " from " + new URL(url).host);
  return res.json();
}

/** Search one provider. Returns Photo rows. */
export async function searchProvider(source, query, { env, fetchImpl = fetch, perPage = 6 }) {
  const q = encodeURIComponent(query);
  if (source === "unsplash") {
    const json = await getJson(fetchImpl, "https://api.unsplash.com/search/photos?query=" + q + "&per_page=" + perPage + "&orientation=landscape&content_filter=high", { Authorization: "Client-ID " + env.UNSPLASH_ACCESS_KEY });
    return parseUnsplash(json);
  }
  if (source === "pixabay") {
    const json = await getJson(fetchImpl, "https://pixabay.com/api/?key=" + encodeURIComponent(env.PIXABAY_API_KEY) + "&q=" + q + "&image_type=photo&orientation=horizontal&safesearch=true&per_page=" + Math.max(3, perPage), {});
    return parsePixabay(json);
  }
  if (source === "pexels") {
    const json = await getJson(fetchImpl, "https://api.pexels.com/v1/search?query=" + q + "&per_page=" + perPage + "&orientation=landscape", { Authorization: env.PEXELS_API_KEY });
    return parsePexels(json);
  }
  throw new Error("unknown provider " + source);
}

/** Unsplash: register a use of the photo (required by the API guidelines when a photo is used). */
export async function trackUnsplashDownload(downloadLocation, { env, fetchImpl = fetch }) {
  const res = await fetchImpl(downloadLocation, { headers: { Authorization: "Client-ID " + env.UNSPLASH_ACCESS_KEY, "Accept-Version": "v1" }, signal: AbortSignal.timeout(20_000) });
  if (!res.ok) throw new Error("HTTP " + res.status + " from api.unsplash.com (download tracking)");
}

/** Pixabay: fetch a fresh image URL by id and download the bytes for self-hosting. */
export async function downloadPixabay(sourceId, { env, fetchImpl = fetch, maxBytes = 6_000_000 }) {
  const json = await getJson(fetchImpl, "https://pixabay.com/api/?key=" + encodeURIComponent(env.PIXABAY_API_KEY) + "&id=" + encodeURIComponent(sourceId), {});
  const hit = (json?.hits || [])[0];
  const url = hit?.largeImageURL || hit?.webformatURL;
  if (!url) throw new Error("Pixabay image " + sourceId + " not found");
  const res = await fetchImpl(url, { signal: AbortSignal.timeout(30_000) });
  if (!res.ok) throw new Error("HTTP " + res.status + " downloading Pixabay image " + sourceId);
  const mime = (res.headers.get("content-type") || "image/jpeg").split(";")[0];
  if (!mime.startsWith("image/")) throw new Error("Pixabay image " + sourceId + " is not an image (" + mime + ")");
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length > maxBytes) throw new Error("Pixabay image " + sourceId + " is too large");
  const large = /_1280\./.test(url);
  const scale = large && hit.imageWidth ? 1280 / Math.max(hit.imageWidth, hit.imageHeight) : 1;
  return { mime, bytes, width: hit.imageWidth ? Math.round(hit.imageWidth * scale) : null, height: hit.imageHeight ? Math.round(hit.imageHeight * scale) : null };
}
