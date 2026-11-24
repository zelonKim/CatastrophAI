/*
  Warnings:

  - You are about to drop the column `userId` on the `Pact` table. All the data in the column will be lost.
  - Added the required column `title` to the `Pact` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."Pact" DROP CONSTRAINT "Pact_userId_fkey";

-- DropIndex
DROP INDEX "public"."Pact_userId_key";

-- AlterTable
ALTER TABLE "public"."Pact" DROP COLUMN "userId",
ADD COLUMN     "title" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "public"."Sign" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "pactId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sign_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Sign_userId_pactId_key" ON "public"."Sign"("userId", "pactId");

-- AddForeignKey
ALTER TABLE "public"."Sign" ADD CONSTRAINT "Sign_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."Sign" ADD CONSTRAINT "Sign_pactId_fkey" FOREIGN KEY ("pactId") REFERENCES "public"."Pact"("id") ON DELETE CASCADE ON UPDATE CASCADE;
