import { connection } from "next/server";
import { db } from "@/lib/db";

/**
 * Self-hosted copies of approved photos whose license forbids hotlinking (Pixabay).
 * Only approved, not-rejected photos are served.
 */
export async function GET(_req: Request, ctx: RouteContext<"/photo-assets/[id]">) {
  await connection();
  const { id } = await ctx.params;
  const prisma = db();
  if (!prisma || !/^[a-z0-9]{10,40}$/i.test(id)) return new Response("Not found", { status: 404 });
  const asset = await prisma.photoAsset.findUnique({ where: { photoId: id }, include: { photo: { select: { approvedAt: true, rejectedAt: true } } } });
  if (!asset || !asset.photo.approvedAt || asset.photo.rejectedAt) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(asset.bytes), {
    headers: {
      "Content-Type": asset.mime,
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
