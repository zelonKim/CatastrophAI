/*
  Warnings:

  - You are about to drop the column `name` on the `ChatRoom` table. All the data in the column will be lost.
  - Added the required column `title` to the `ChatRoom` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."ChatRoom" DROP COLUMN "name",
ADD COLUMN     "title" TEXT NOT NULL;
