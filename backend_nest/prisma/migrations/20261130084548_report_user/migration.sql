/*
  Warnings:

  - Made the column `detail` on table `Report` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterEnum
ALTER TYPE "public"."ReportStatus" ADD VALUE 'REJECTED';

-- AlterTable
ALTER TABLE "public"."Report" ADD COLUMN     "imageUrl" TEXT,
ALTER COLUMN "detail" SET NOT NULL;
