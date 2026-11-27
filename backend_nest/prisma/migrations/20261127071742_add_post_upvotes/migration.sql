-- CreateTable
CREATE TABLE "public"."PostUpvote" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PostUpvote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PostUpvote_postId_idx" ON "public"."PostUpvote"("postId");

-- CreateIndex
CREATE INDEX "PostUpvote_userId_idx" ON "public"."PostUpvote"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PostUpvote_postId_userId_key" ON "public"."PostUpvote"("postId", "userId");

-- CreateIndex
CREATE INDEX "PostComment_postId_idx" ON "public"."PostComment"("postId");

-- AddForeignKey
ALTER TABLE "public"."PostUpvote" ADD CONSTRAINT "PostUpvote_postId_fkey" FOREIGN KEY ("postId") REFERENCES "public"."Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."PostUpvote" ADD CONSTRAINT "PostUpvote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "public"."User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
