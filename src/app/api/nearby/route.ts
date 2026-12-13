import { NextResponse, type NextRequest } from "next/server";
import { cityStatuses } from "@/lib/contractors";
import { inUsBounds, isCovered, nearbyPayload } from "@/lib/geo";
import { queueCityIfUncovered, visitorLocation } from "@/lib/geo.server";

/**
 * GET /api/nearby: fills the "Outdoor kitchen builders near you" block on /contractors and the home page, so those
 * pages stay the same HTML for everyone (crawlers included) and the per-visitor part is this small JSON call.
 *
 * - No parameters: the visitor's approximate city from the request address (DB-IP City Lite on this server). If no
 *   city of ours is within about 25 miles, the city is added to the city queue (city, state and the city's own
 *   center only; src/lib/geo.ts recordCityRequest).
 * - ?lat=..&lon=.. ("Use my location", sent only after a tap, rounded to about 1 km): nearest cities to that point.
 *   Coordinates are never queued or stored.
 *
 * Nothing about the visitor is logged or stored, and the response is never cached (Cache-Control: private, no-store).
 */
export async function GET(request: NextRequest) {
  const headers = { "Cache-Control": "private, no-store" };
  const q = request.nextUrl.searchParams;
  const statuses = await cityStatuses();
  if (q.has("lat") || q.has("lon")) {
    const lat = Number(q.get("lat"));
    const lon = Number(q.get("lon"));
    if (!Number.isFinite(lat) || !Number.isFinite(lon)) return NextResponse.json(nearbyPayload(null, statuses), { headers, status: 400 });
    if (!inUsBounds(lat, lon)) return NextResponse.json(nearbyPayload(null, statuses, { status: "non_us" }), { headers });
    return NextResponse.json(nearbyPayload({ lat, lng: lon }, statuses), { headers });
  }
  const loc = visitorLocation(request.headers);
  if (loc === "non_us") return NextResponse.json(nearbyPayload(null, statuses, { status: "non_us" }), { headers });
  if (!loc) return NextResponse.json(nearbyPayload(null, statuses), { headers });
  const { place } = loc;
  let onList = false;
  if (statuses.length && !isCovered(place, statuses)) {
    const r = await queueCityIfUncovered(place, statuses);
    // "rate_limited" means this process already counted the city in the last few hours, so it is in the queue.
    onList = r === "queued" || r === "counted" || r === "rate_limited";
  }
  return NextResponse.json(nearbyPayload(place, statuses, { place: { city: place.city, state: place.state }, onList }), { headers });
}
