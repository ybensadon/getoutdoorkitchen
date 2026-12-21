// Production server: `next start` with public caching for public pages (see src/lib/page-cache.mjs).
// Same options as the previous start command: next start -H 0.0.0.0 -p ${PORT:-3000}.
import { createServer } from "node:http";
import next from "next";
import { publicPageCacheControl } from "../src/lib/page-cache.mjs";

const port = Number(process.env.PORT) || 3000;
const hostname = process.env.HOSTNAME_BIND || "0.0.0.0";

const app = next({ dev: false, dir: process.cwd(), hostname, port });
const handle = app.getRequestHandler();
await app.prepare();

function applyCachePolicy(req, res) {
  if (res.__gokCachePolicyApplied) return;
  res.__gokCachePolicyApplied = true;
  try {
    const value = publicPageCacheControl({
      method: req.method,
      url: req.url,
      statusCode: res.statusCode,
      contentType: res.getHeader("Content-Type"),
      current: res.getHeader("Cache-Control"),
    });
    if (value) res.setHeader("Cache-Control", value);
  } catch (err) {
    console.error("[page-cache] failed to apply cache policy", err);
  }
}

const server = createServer((req, res) => {
  const writeHead = res.writeHead;
  res.writeHead = function (statusCode, ...rest) {
    if (typeof statusCode === "number") res.statusCode = statusCode;
    // writeHead(status, headers) may carry Cache-Control; apply it first so the policy sees the final value.
    for (const h of rest) {
      if (h && typeof h === "object" && !Array.isArray(h)) {
        for (const [k, v] of Object.entries(h)) res.setHeader(k, v);
      } else if (Array.isArray(h)) {
        if (typeof h[0] === "string") {
          for (let i = 0; i < h.length; i += 2) res.setHeader(h[i], h[i + 1]);
        } else {
          for (const [k, v] of h) res.setHeader(k, v);
        }
      }
    }
    applyCachePolicy(req, res);
    return writeHead.call(this, res.statusCode);
  };
  handle(req, res).catch((err) => {
    console.error("[server] request failed", err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader("Cache-Control", "private, no-store");
    }
    res.end();
  });
});

server.listen(port, hostname, () => {
  console.log(`▲ GetOutdoorKitchen ready on http://${hostname}:${port}`);
});

for (const signal of ["SIGTERM", "SIGINT"]) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 10_000).unref();
  });
}
