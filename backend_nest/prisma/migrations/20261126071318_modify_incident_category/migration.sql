/*
  Warnings:

  - Changed the type of `category` on the `Incident` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "public"."IncidentCategory" AS ENUM ('MISINFORMATION', 'LABOR_AND_ECONOMY', 'PRIVACY_BREACH', 'AUTONOMOUS_RISK', 'ALGORITHM_BIAS', 'SECURITY_VULNERABILITY', 'COPYRIGHT_AND_IP', 'HEALTH_AND_SAFETY', 'INTELLIGENCE_EXPLOSION', 'OTHER');

-- AlterTable
ALTER TABLE "public"."Incident" DROP COLUMN "category",
ADD COLUMN     "category" "public"."IncidentCategory" NOT NULL;
