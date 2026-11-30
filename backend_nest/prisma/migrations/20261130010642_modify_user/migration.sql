-- AlterTable
ALTER TABLE "public"."User" ALTER COLUMN "privacyAgreedAt" DROP NOT NULL,
ALTER COLUMN "termsAgreedAt" DROP NOT NULL;
