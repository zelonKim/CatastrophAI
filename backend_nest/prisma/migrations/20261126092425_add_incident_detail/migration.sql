/*
  Warnings:

  - Added the required column `detail` to the `Incident` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."Incident" ADD COLUMN     "detail" TEXT NOT NULL;
