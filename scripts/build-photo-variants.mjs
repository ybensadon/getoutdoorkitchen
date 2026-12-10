// Builds the sized copies of the self-hosted photos in public/photos, the share (og:image) crops and the
// manifest that the next/image loader reads (src/lib/photo-variants.json).
//
//   node scripts/build-photo-variants.mjs
//
// Needs `sharp` (installed with Next.js). Run it after adding or replacing a photo, then commit the output.
// Rules it applies:
//   - an original over 200 KB is re-encoded (same dimensions, lower quality) until it is under the cap;
//   - for every original wider than 560 px it writes -480, -800 and -1200 variants that are narrower than it;
//   - it writes 1200x630 JPEG crops for og:image (public/photos/og-*.jpg), made from photos that are
//     already shown with a credit on the page they represent.
// public/photos is served with "Cache-Control: public, max-age=31536000, immutable" (next.config.ts), so a
// changed picture must get a new file name; never overwrite a published file with different content.
import { readdir, readFile, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = path.join(root, "public", "photos");
const CAP = 200 * 1024;
const WIDTHS = [480, 800, 1200];
const VARIANT = /-\d+\.(avif|jpg)$/;
const OG = [
  { out: "og-home.jpg", from: "hero-ok-pool.avif", position: "62% 55%" },
  { out: "og-guides.jpg", from: "ok-covered.avif", position: "72% 55%" },
  { out: "og-guide-layout.jpg", from: "ok-island.avif", position: "60% 48%" },
  { out: "og-about.jpg", from: "hero-ok-steel.avif", position: "62% 50%" },
];

async function encode(img, ext, q) {
  return ext === "avif" ? img.clone().avif({ quality: q, effort: 4 }).toBuffer() : img.clone().jpeg({ quality: q, mozjpeg: true }).toBuffer();
}

const files = (await readdir(dir)).filter((f) => /\.(avif|jpg)$/.test(f) && !VARIANT.test(f) && !f.startsWith("og-"));
const manifest = {};
const report = [];

for (const f of files) {
  const ext = f.endsWith(".avif") ? "avif" : "jpg";
  const file = path.join(dir, f);
  let buf = await readFile(file);
  if (buf.length > CAP) {
    const before = buf.length;
    const meta = await sharp(buf).metadata();
    let q = ext === "avif" ? 50 : 72;
    let img = sharp(buf);
    let out = await encode(img, ext, q);
    while (out.length > CAP && q > 38) { q -= 4; out = await encode(img, ext, q); }
    // Last resort: shrink the pixels (keeps the aspect ratio) and say so, so the width/height in src/lib/photos.ts can be updated.
    let w = meta.width;
    while (out.length > CAP && w > 800) {
      w = Math.round(w * 0.9);
      img = sharp(buf).resize({ width: w });
      out = await encode(img, ext, 46);
      report.push(f + ": resized to width " + w + " (update width/height in src/lib/photos.ts)");
    }
    if (out.length > CAP) throw new Error(f + " is still over 200 KB at width " + w);
    await writeFile(file, out);
    buf = out;
    report.push(f + ": " + Math.round(before / 1024) + " KB -> " + Math.round(out.length / 1024) + " KB (quality " + q + ")");
  }
  const meta = await sharp(buf).metadata();
  const w = meta.width;
  const widths = [];
  for (const vw of WIDTHS) {
    if (vw >= w - 40) continue; // not meaningfully smaller than the original
    const out = await encode(sharp(buf).resize({ width: vw }), ext, ext === "avif" ? 52 : 74);
    await writeFile(path.join(dir, f.replace(/\.(avif|jpg)$/, "-" + vw + ".$1")), out);
    widths.push(vw);
  }
  manifest["/photos/" + f] = { width: w, variants: widths };
}

for (const o of OG) {
  const out = await sharp(path.join(dir, o.from)).resize(1200, 630, { fit: "cover", position: o.position.includes("%") ? "centre" : o.position }).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  await writeFile(path.join(dir, o.out), out);
  report.push(o.out + ": " + Math.round(out.length / 1024) + " KB");
}

await writeFile(path.join(root, "src", "lib", "photo-variants.json"), JSON.stringify(manifest, null, 2) + "\n");
for (const l of report) console.log(l);
let big = 0;
for (const f of await readdir(dir)) { const s = await stat(path.join(dir, f)); if (s.size > CAP) { big++; console.log("OVER 200 KB:", f, s.size); } }
console.log(files.length + " photos, " + big + " over the cap");
