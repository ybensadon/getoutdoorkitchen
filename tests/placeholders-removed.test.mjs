// No "coming soon" placeholders anywhere on the site, /ideas redirects permanently to /guides, and the
// contractors hub and home page open at the top after in-site navigation.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

const root = new URL("../", import.meta.url).pathname;
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (/\.(tsx?|mjs|css)$/.test(e.name)) out.push(p);
  }
  return out;
}

test("no coming soon placeholder text or ComingSoon scaffold in the app source", () => {
  const files = walk(path.join(root, "src"));
  for (const f of files) {
    const src = fs.readFileSync(f, "utf8");
    const rel = path.relative(root, f);
    assert.doesNotMatch(src, /coming soon|being built now|what this section will have/i, rel);
    assert.doesNotMatch(src, /components\/ComingSoon|<ComingSoon/, rel);
  }
  assert.equal(fs.existsSync(path.join(root, "src/components/ComingSoon.tsx")), false);
});

test("/ideas permanently redirects (308) to /guides and is not linked anywhere", () => {
  const src = read("src/app/ideas/page.tsx");
  assert.match(src, /permanentRedirect\("\/guides"\)/);
  for (const f of walk(path.join(root, "src"))) {
    if (f.endsWith("src/app/ideas/page.tsx")) continue;
    assert.doesNotMatch(fs.readFileSync(f, "utf8"), /href[=:]\s*["'{]+\/ideas|href: "\/ideas"/, path.relative(root, f));
  }
});

test("contractors hub and home correct the scroll position after in-site navigation, unless there is a #hash", () => {
  for (const p of ["src/app/contractors/page.tsx", "src/app/page.tsx"]) assert.match(read(p), /<ScrollTopOnNavigate \/>/, p);
  const s = read("src/components/ScrollTopOnNavigate.tsx");
  assert.match(s, /window\.location\.hash\) return;/);
  assert.match(read("src/components/CityDirectory.tsx"), /type="search"/);
  assert.doesNotMatch(read("src/components/CityDirectory.tsx"), /autoFocus/);
});
