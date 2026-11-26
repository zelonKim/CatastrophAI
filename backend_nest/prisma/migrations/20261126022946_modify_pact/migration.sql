/*
  Warnings:

  - You are about to drop the column `serialNumber` on the `Pact` table. All the data in the column will be lost.
  - Added the required column `category` to the `Pact` table without a default value. This is not possible if the table is not empty.
  - Added the required column `goal` to the `Pact` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "public"."Pact_serialNumber_key";

-- AlterTable
ALTER TABLE "public"."Pact" DROP COLUMN "serialNumber",
ADD COLUMN     "category" TEXT NOT NULL,
ADD COLUMN     "goal" INTEGER NOT NULL;
