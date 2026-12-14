/** Public GA4 measurement ID for the GetOutdoorKitchen web stream. Not a secret. */
export const DEFAULT_GA_MEASUREMENT_ID = "G-9SCSS88M96";

const MEASUREMENT_ID_RE = /^G-[A-Z0-9]+$/i;

/**
 * GA4 measurement ID to load, or null when the tag should be omitted.
 *
 * A valid `GA_MEASUREMENT_ID` (G-...) is used in any environment. `off`, `false`,
 * or `0` omits the tag. When the variable is unset, or is not a measurement ID,
 * no tag is rendered, including in production. The live site sets the variable
 * in render.yaml (the value above).
 */
export function gaMeasurementId(env: NodeJS.ProcessEnv = process.env): string | null {
  const raw = (env.GA_MEASUREMENT_ID ?? "").trim();
  const lowered = raw.toLowerCase();
  if (lowered === "off" || lowered === "false" || lowered === "0") return null;
  if (!raw || !MEASUREMENT_ID_RE.test(raw)) return null;
  return raw;
}
