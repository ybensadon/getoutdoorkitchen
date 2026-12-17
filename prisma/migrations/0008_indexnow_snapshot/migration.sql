-- Stores the last sitemap URL set and lastmod values used for IndexNow, so a restart, a second instance or a
-- cron job does not submit the same URLs again. A missing row is treated as a first run and only the seed list
-- is pinged. Applied by the web service's preDeployCommand (prisma migrate deploy).
CREATE TABLE IF NOT EXISTS "IndexNowSnapshot" (
    "id" TEXT NOT NULL,
    "urlsJson" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IndexNowSnapshot_pkey" PRIMARY KEY ("id")
);
