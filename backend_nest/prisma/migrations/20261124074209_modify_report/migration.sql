/*
  Warnings:

  - Added the required column `status` to the `Report` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "public"."ReportStatus" AS ENUM ('PENDING', 'COMPLETED');

-- AlterTable
ALTER TABLE "public"."Report" ADD COLUMN     "status" "public"."ReportStatus" NOT NULL;
