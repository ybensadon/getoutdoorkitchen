// Child process that does the DuckDB work for the contractors job, so the native DuckDB heap (footers,
// httpfs buffers, allocator fragmentation) is returned to the OS after every city and never stacks up
// next to the website crawl and Prisma in the parent. Protocol: one JSON request on argv[2], one JSON
// reply on stdout (progress and warnings go to stderr).
//   { op: "extents", release }                      -> { extents: [...] }
//   { op: "places", release, city, files }          -> { places: [...] }
import { openDuck, placesNear, fileExtents } from "./overture.mjs";

const req = JSON.parse(process.argv[2] || "{}");
try {
  let reply;
  if (req.op === "extents") {
    reply = { extents: await fileExtents(req.release) };
  } else if (req.op === "places") {
    const duck = await openDuck();
    try {
      reply = { places: await placesNear(duck, req.release, req.city, req.files) };
    } finally {
      duck.close();
    }
  } else {
    throw new Error("unknown op " + req.op);
  }
  process.stdout.write(JSON.stringify(reply));
} catch (e) {
  console.error(String(e?.message || e));
  process.exitCode = 1;
}
