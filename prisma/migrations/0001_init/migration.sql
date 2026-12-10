-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "ContractorStatus" AS ENUM ('candidate', 'verified', 'hidden');

-- CreateEnum
CREATE TYPE "LicenseStatus" AS ENUM ('unknown', 'active', 'inactive', 'not_found', 'not_required');

-- CreateEnum
CREATE TYPE "RecipeOrigin" AS ENUM ('original', 'licensed', 'api');

-- CreateEnum
CREATE TYPE "PhotoSource" AS ENUM ('unsplash', 'pexels', 'pixabay', 'own');

-- CreateTable
CREATE TABLE "City" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "country" TEXT NOT NULL DEFAULT 'US',
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "population" INTEGER,
    "launchWave" INTEGER,
    "regionMultiplier" DOUBLE PRECISION,
    "regionSource" TEXT,
    "liveAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "City_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Contractor" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "categories" TEXT[],
    "address" TEXT,
    "lat" DOUBLE PRECISION,
    "lng" DOUBLE PRECISION,
    "phone" TEXT,
    "website" TEXT,
    "domain" TEXT,
    "rating" DOUBLE PRECISION,
    "reviewCount" INTEGER,
    "ratingSource" TEXT,
    "licenseStatus" "LicenseStatus" NOT NULL DEFAULT 'unknown',
    "licenseSource" TEXT,
    "licenseCheckedAt" TIMESTAMP(3),
    "insuredFlag" BOOLEAN,
    "evidenceJson" JSONB,
    "fetchedAt" TIMESTAMP(3) NOT NULL,
    "status" "ContractorStatus" NOT NULL DEFAULT 'candidate',
    "editorNote" TEXT,
    "reviewedBy" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Contractor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContractorCity" (
    "contractorId" TEXT NOT NULL,
    "cityId" TEXT NOT NULL,
    "rank" INTEGER,
    "score" DOUBLE PRECISION,
    "scoreInputs" JSONB,
    "distanceKm" DOUBLE PRECISION,

    CONSTRAINT "ContractorCity_pkey" PRIMARY KEY ("contractorId","cityId")
);

-- CreateTable
CREATE TABLE "Photo" (
    "id" TEXT NOT NULL,
    "source" "PhotoSource" NOT NULL,
    "sourceId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "localPath" TEXT,
    "photographer" TEXT NOT NULL,
    "photographerUrl" TEXT NOT NULL,
    "sourceUrl" TEXT NOT NULL,
    "licenseText" TEXT NOT NULL,
    "downloadTrackedAt" TIMESTAMP(3),
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "alt" TEXT,
    "tags" TEXT[],
    "approvedAt" TIMESTAMP(3),
    "approvedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Photo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Recipe" (
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "method" TEXT NOT NULL,
    "prepMinutes" INTEGER,
    "cookMinutes" INTEGER,
    "totalMinutes" INTEGER,
    "servings" INTEGER,
    "tempsJson" JSONB,
    "timelineJson" JSONB,
    "ingredientsJson" JSONB NOT NULL,
    "stepsJson" JSONB NOT NULL,
    "equipmentJson" JSONB,
    "photoId" TEXT,
    "origin" "RecipeOrigin" NOT NULL DEFAULT 'original',
    "sourceUrl" TEXT,
    "license" TEXT,
    "reviewedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Recipe_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "Idea" (
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "style" TEXT NOT NULL,
    "budgetBand" TEXT NOT NULL,
    "size" TEXT NOT NULL,
    "climate" TEXT NOT NULL,
    "layout" TEXT,
    "photoIds" TEXT[],
    "appliancePresetJson" JSONB,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Idea_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "Appliance" (
    "id" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "name" TEXT NOT NULL,
    "subtitle" TEXT,
    "icon" TEXT,
    "lowCost" INTEGER,
    "likelyCost" INTEGER,
    "highCost" INTEGER,
    "unit" TEXT,
    "costSource" TEXT,
    "costSourceUrl" TEXT,
    "costUpdatedAt" TIMESTAMP(3),
    "notes" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Appliance_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CostRule" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "multiplier" DOUBLE PRECISION,
    "lowCost" INTEGER,
    "likelyCost" INTEGER,
    "highCost" INTEGER,
    "unit" TEXT,
    "source" TEXT,
    "sourceUrl" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CostRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IngestRun" (
    "id" TEXT NOT NULL,
    "job" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "counts" JSONB,
    "errors" JSONB,

    CONSTRAINT "IngestRun_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "City_slug_key" ON "City"("slug");

-- CreateIndex
CREATE INDEX "City_state_idx" ON "City"("state");

-- CreateIndex
CREATE INDEX "Contractor_status_idx" ON "Contractor"("status");

-- CreateIndex
CREATE INDEX "Contractor_domain_idx" ON "Contractor"("domain");

-- CreateIndex
CREATE UNIQUE INDEX "Contractor_source_sourceId_key" ON "Contractor"("source", "sourceId");

-- CreateIndex
CREATE INDEX "ContractorCity_cityId_rank_idx" ON "ContractorCity"("cityId", "rank");

-- CreateIndex
CREATE INDEX "Photo_approvedAt_idx" ON "Photo"("approvedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Photo_source_sourceId_key" ON "Photo"("source", "sourceId");

-- CreateIndex
CREATE INDEX "Recipe_method_publishedAt_idx" ON "Recipe"("method", "publishedAt");

-- CreateIndex
CREATE INDEX "Idea_style_idx" ON "Idea"("style");

-- CreateIndex
CREATE INDEX "Appliance_category_sortOrder_idx" ON "Appliance"("category", "sortOrder");

-- CreateIndex
CREATE UNIQUE INDEX "CostRule_kind_key_key" ON "CostRule"("kind", "key");

-- CreateIndex
CREATE INDEX "IngestRun_job_startedAt_idx" ON "IngestRun"("job", "startedAt");

-- AddForeignKey
ALTER TABLE "ContractorCity" ADD CONSTRAINT "ContractorCity_contractorId_fkey" FOREIGN KEY ("contractorId") REFERENCES "Contractor"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContractorCity" ADD CONSTRAINT "ContractorCity_cityId_fkey" FOREIGN KEY ("cityId") REFERENCES "City"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Recipe" ADD CONSTRAINT "Recipe_photoId_fkey" FOREIGN KEY ("photoId") REFERENCES "Photo"("id") ON DELETE SET NULL ON UPDATE CASCADE;

