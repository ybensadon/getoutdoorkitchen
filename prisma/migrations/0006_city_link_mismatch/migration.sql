-- Per-city mismatch flag. A city link whose builder's stored address/coordinates (and license state) do not
-- belong to that city is kept but excluded from the city page and its counts. NULL = shown.
-- Set and cleared by scripts/lib/status.mjs (refreshStatusesAndGates) and scripts/admin/fix-city-mismatches.mjs.
ALTER TABLE "ContractorCity" ADD COLUMN "excludedReason" TEXT;
