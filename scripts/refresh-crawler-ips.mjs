// Refreshes the bundled Googlebot and Bingbot IP ranges used to let genuine search crawlers through the
// CN/IN country block (src/lib/crawler-verify.ts). Build and runtime never fetch these URLs; they read the
// committed JSON under src/data/crawlers/. Run this script when you want to update those files, then commit.
//
// Sources (IPv4 and IPv6 prefixes):
//   https://developers.google.com/static/search/apis/ipranges/googlebot.json
//   https://www.bing.com/toolbox/bingbot.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEST_DIR = path.join(ROOT, "src", "data", "crawlers");

export const CRAWLER_IP_SOURCES = [
  {
    name: "googlebot",
    url: "https://developers.google.com/static/search/apis/ipranges/googlebot.json",
    dest: path.join(DEST_DIR, "googlebot.json"),
  },
  {
    name: "bingbot",
    url: "https://www.bing.com/toolbox/bingbot.json",
    dest: path.join(DEST_DIR, "bingbot.json"),
  },
];

const IPV4_CIDR = /^(\d{1,3}\.){3}\d{1,3}\/\d{1,2}$/;
const IPV6_CIDR = /^[0-9a-fA-F:.]+\/\d{1,3}$/;

/** Official list shape: { creationTime, prefixes: [{ ipv4Prefix } | { ipv6Prefix }] }. */
export function parseCrawlerIpList(raw, label) {
  let data;
  try {
    data = typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch {
    throw new Error(label + " is not JSON");
  }
  if (!data || !Array.isArray(data.prefixes) || data.prefixes.length === 0) {
    throw new Error(label + " has no prefixes");
  }
  let v4 = 0;
  let v6 = 0;
  for (const row of data.prefixes) {
    if (row && typeof row.ipv4Prefix === "string" && IPV4_CIDR.test(row.ipv4Prefix)) v4++;
    else if (row && typeof row.ipv6Prefix === "string" && row.ipv6Prefix.includes(":") && IPV6_CIDR.test(row.ipv6Prefix)) v6++;
    else throw new Error(label + " has an invalid prefix: " + JSON.stringify(row));
  }
  if (v4 + v6 === 0) throw new Error(label + " has no usable prefixes");
  return { creationTime: data.creationTime ?? null, prefixes: data.prefixes, v4, v6 };
}

async function fetchList(source) {
  const res = await fetch(source.url, { signal: AbortSignal.timeout(30_000), redirect: "follow" });
  if (!res.ok) throw new Error("HTTP " + res.status + " for " + source.url);
  const text = await res.text();
  const parsed = parseCrawlerIpList(text, source.name);
  return { parsed, body: JSON.stringify({ creationTime: parsed.creationTime, prefixes: parsed.prefixes }, null, 2) + "\n" };
}

function writeAtomic(dest, body) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const tmp = dest + ".tmp-" + process.pid;
  fs.writeFileSync(tmp, body);
  fs.renameSync(tmp, dest);
}

async function main() {
  fs.mkdirSync(DEST_DIR, { recursive: true });
  for (const source of CRAWLER_IP_SOURCES) {
    const { parsed, body } = await fetchList(source);
    writeAtomic(source.dest, body);
    console.log(
      "[crawler-ips] saved " + path.relative(ROOT, source.dest) +
        " (" + parsed.v4 + " IPv4, " + parsed.v6 + " IPv6, created " + (parsed.creationTime || "unknown") + ")",
    );
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((err) => {
    console.error("[crawler-ips] " + (err?.message || err));
    process.exitCode = 1;
  });
}
