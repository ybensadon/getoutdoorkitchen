-- Auto-publish: admins can hide a city. Both columns are nullable, so existing rows are unaffected.
ALTER TABLE "City" ADD COLUMN IF NOT EXISTS "hiddenAt" TIMESTAMP(3);
ALTER TABLE "City" ADD COLUMN IF NOT EXISTS "hiddenNote" TEXT;
