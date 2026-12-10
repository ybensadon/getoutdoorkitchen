import { PrismaClient } from "@prisma/client";

/**
 * Prisma client for server code. Returns null when there is no DATABASE_URL, and during
 * `next build`, so the build never needs (or waits on) the database. Pages that read the
 * database render at request time or revalidate through "use cache".
 */
const globalForPrisma = globalThis as unknown as { __gokPrisma?: PrismaClient };

export function isBuildPhase(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

export function db(): PrismaClient | null {
  if (!process.env.DATABASE_URL || isBuildPhase()) return null;
  if (!globalForPrisma.__gokPrisma) globalForPrisma.__gokPrisma = new PrismaClient();
  return globalForPrisma.__gokPrisma;
}
