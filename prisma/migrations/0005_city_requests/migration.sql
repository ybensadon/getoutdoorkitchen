-- AlterTable
ALTER TABLE "City" ADD COLUMN     "origin" TEXT NOT NULL DEFAULT 'main';

-- CreateTable
CREATE TABLE "CityRequest" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "lat" DOUBLE PRECISION NOT NULL,
    "lng" DOUBLE PRECISION NOT NULL,
    "requestCount" INTEGER NOT NULL DEFAULT 1,
    "firstRequestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastRequestedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "attempts" INTEGER NOT NULL DEFAULT 0,
    "processedAt" TIMESTAMP(3),
    "cityId" TEXT,
    "note" TEXT,

    CONSTRAINT "CityRequest_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CityRequest_key_key" ON "CityRequest"("key");

-- CreateIndex
CREATE INDEX "CityRequest_status_requestCount_idx" ON "CityRequest"("status", "requestCount");

