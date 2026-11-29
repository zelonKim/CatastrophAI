/*
  Warnings:

  - You are about to drop the `_ChatRoomParticipants` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."_ChatRoomParticipants" DROP CONSTRAINT "_ChatRoomParticipants_A_fkey";

-- DropForeignKey
ALTER TABLE "public"."_ChatRoomParticipants" DROP CONSTRAINT "_ChatRoomParticipants_B_fkey";

-- DropTable
DROP TABLE "public"."_ChatRoomParticipants";
