-- Phase 2 (PR B): photo slots, review fields, self-hosted assets for Pixabay, search log.
-- AlterTable
ALTER TABLE "Photo" ADD COLUMN     "downloadLocation" TEXT,
ADD COLUMN     "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "licenseUrl" TEXT,
ADD COLUMN     "previewUrl" TEXT,
ADD COLUMN     "query" TEXT,
ADD COLUMN     "rejectedAt" TIMESTAMP(3),
ADD COLUMN     "reviewNote" TEXT,
ADD COLUMN     "slot" TEXT;

-- CreateTable
CREATE TABLE "PhotoAsset" (
    "photoId" TEXT NOT NULL,
    "mime" TEXT NOT NULL,
    "bytes" BYTEA NOT NULL,
    "width" INTEGER,
    "height" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PhotoAsset_pkey" PRIMARY KEY ("photoId")
);

-- CreateTable
CREATE TABLE "PhotoSearch" (
    "id" TEXT NOT NULL,
    "source" "PhotoSource" NOT NULL,
    "query" TEXT NOT NULL,
    "searchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resultCount" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "PhotoSearch_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PhotoSearch_source_query_key" ON "PhotoSearch"("source", "query");

-- CreateIndex
CREATE INDEX "Photo_slot_approvedAt_idx" ON "Photo"("slot", "approvedAt");

-- AddForeignKey
ALTER TABLE "PhotoAsset" ADD CONSTRAINT "PhotoAsset_photoId_fkey" FOREIGN KEY ("photoId") REFERENCES "Photo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
