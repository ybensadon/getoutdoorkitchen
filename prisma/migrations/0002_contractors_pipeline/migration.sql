-- Phase 2: contractors pipeline (open data + license boards + contractor websites).
-- Drops the never-populated third-party rating columns (no ratings are stored or shown).
-- This migration adds more than one value to an enum.
-- With PostgreSQL versions 11 and earlier, this is not possible
-- in a single migration. This can be worked around by creating
-- multiple migrations, each migration adding only one value to
-- the enum.


ALTER TYPE "LicenseStatus" ADD VALUE 'name_mismatch';
ALTER TYPE "LicenseStatus" ADD VALUE 'no_adapter';

-- AlterTable
ALTER TABLE "City" ADD COLUMN     "approvedBy" TEXT,
ADD COLUMN     "censusGeoid" TEXT,
ADD COLUMN     "cityText" TEXT,
ADD COLUMN     "gateCheckedAt" TIMESTAMP(3),
ADD COLUMN     "gateReasons" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "localFactsJson" JSONB,
ADD COLUMN     "maxOverlap" DOUBLE PRECISION,
ADD COLUMN     "radiusKm" DOUBLE PRECISION NOT NULL DEFAULT 40;

-- AlterTable
ALTER TABLE "Contractor" DROP COLUMN "rating",
DROP COLUMN "ratingSource",
DROP COLUMN "reviewCount",
ADD COLUMN     "evidenceCheckedAt" TIMESTAMP(3),
ADD COLUMN     "licenseClass" TEXT,
ADD COLUMN     "licenseExpiresAt" TIMESTAMP(3),
ADD COLUMN     "licenseIssuedAt" TIMESTAMP(3),
ADD COLUMN     "licenseName" TEXT,
ADD COLUMN     "licenseNote" TEXT,
ADD COLUMN     "licenseNumber" TEXT,
ADD COLUMN     "licenseState" TEXT,
ADD COLUMN     "licenseUrl" TEXT,
ADD COLUMN     "locality" TEXT,
ADD COLUMN     "operatingStatus" TEXT,
ADD COLUMN     "postcode" TEXT,
ADD COLUMN     "region" TEXT,
ADD COLUMN     "siteLicenseNumbers" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "sourceIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "sourceLicense" TEXT,
ADD COLUMN     "sourceRelease" TEXT,
ADD COLUMN     "websiteStatus" TEXT;

-- AlterTable
ALTER TABLE "IngestRun" ADD COLUMN     "status" TEXT NOT NULL DEFAULT 'running';

-- CreateIndex
CREATE INDEX "Contractor_phone_idx" ON "Contractor"("phone");
