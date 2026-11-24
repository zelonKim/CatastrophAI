/*
  Warnings:

  - You are about to drop the column `reporterId` on the `Incident` table. All the data in the column will be lost.
  - Added the required column `authorId` to the `Incident` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Incident" DROP CONSTRAINT "Incident_reporterId_fkey";

-- AlterTable
ALTER TABLE "public"."Incident" DROP COLUMN "reporterId",
ADD COLUMN     "authorId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "public"."Incident" ADD CONSTRAINT "Incident_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "public"."User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
