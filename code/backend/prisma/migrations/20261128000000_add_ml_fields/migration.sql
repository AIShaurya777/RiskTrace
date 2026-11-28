-- AlterTable: Add ML fields to Dependency
ALTER TABLE "Dependency" ADD COLUMN IF NOT EXISTS "priorityTier" TEXT;

-- AlterTable: Add ML fields to Vulnerability
ALTER TABLE "Vulnerability" ADD COLUMN IF NOT EXISTS "kevScore" DOUBLE PRECISION;
ALTER TABLE "Vulnerability" ADD COLUMN IF NOT EXISTS "isKev" BOOLEAN;
ALTER TABLE "Vulnerability" ADD COLUMN IF NOT EXISTS "modelPrediction" TEXT;
