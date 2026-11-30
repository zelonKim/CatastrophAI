"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { Trash2 } from "lucide-react";
import { formatDateTime } from "@/utils/formatDateTime";
import { PostDetail } from "@/types/forum/PostDetail";
import { getPostDetail } from "@/api/forum/getPostDetail";
import { useDeletePostMutation } from "@/hooks/forum/useDeletePostMutation";
import { useCreateCommentMutation } from "@/hooks/forum/useCreateCommentMutation";
import { useDeleteCommentMutation } from "@/hooks/forum/useDeleteCommentMutation";
import { useUpvoteMutation } from "@/hooks/forum/useUpvoteMutation";
import EditPostModal from "@/components/EditPostModal";
import { getMyProfile } from "@/api/user/getMyProfile";

export default function ForumDetailPage() {
  const router = useRouter();
  const { id: postId } = useParams<{ id: string }>();

  const [commentInput, setCommentInput] = useState("");
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

  const handleEditPost = () => {
    setIsEditModalOpen(true);
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const hasAlerted = useRef(false);

  const { data: myProfile, isPending: myProfilePending } = useQuery({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    retry: false,
  });

  useEffect(() => {
    if (myProfilePending) return;

    if (!myProfile && !hasAlerted.current) {
      hasAlerted.current = true;
      router.replace("/login");
      alert("Please log in to view details.");
    }
  }, [myProfilePending, myProfile, router]);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: post,
    isPending,
    isError,
  } = useQuery<PostDetail>({
    queryKey: ["post", postId],
    queryFn: () => getPostDetail(postId),
    enabled: !!postId,
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deletePostMutate } = useDeletePostMutation(postId);

  const handleDeletePost = () => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      deletePostMutate();
    }
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: createCommentMutate, isPending: createCommentPending } =
    useCreateCommentMutation(postId, () => setCommentInput(""));

  const handleCommentSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    createCommentMutate(commentInput.trim());
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deleteCommentMutate } = useDeleteCommentMutation(postId);

  const handleDeleteComment = (commentId: string) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      deleteCommentMutate(commentId);
    }
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: upvoteMutate } = useUpvoteMutation(postId);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  if (isPending) {
    return (
      <div className="flex min-h-screen flex-col bg-[#111111] text-white">
        <HeaderNavbar />
        <main className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
        </main>
        <FooterNavbar />
      </div>
    );
  }

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  if (isError || !post) {
    return (
      <div className="flex min-h-screen flex-col bg-black text-white">
        <HeaderNavbar />
        <main className="flex flex-1 flex-col items-center justify-center gap-4">
          <p className="text-zinc-400">Post not found or failed to load.</p>
          <Link
            href="/forum"
            className="text-xs font-bold text-yellow-300 underline"
          >
            Back to Forum
          </Link>
        </main>
        <FooterNavbar />
      </div>
    );
  }

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6">
        <div className="mb-8 flex items-center justify-between">
          <Link
            href="/forum"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
          >
            ← Back to Forum
          </Link>
        </div>

        <article className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 sm:p-10">
          <div className="pb-2 flex flex-row justify-between text-xs text-zinc-500 ">
            <div className=" flex flex-row items-center justify-starts gap-2">
              <span className="rounded bg-zinc-900 px-2 py-0.5 font-bold text-zinc-300 border border-zinc-800">
                {post.author?.country}
              </span>

              <span className="font-bold text-yellow-300">
                {post.author?.nickname || "Anonymous"}
              </span>
              <span>•</span>
              <span className="text-zinc-400">
                {new Date(post.createdAt).toLocaleDateString()}
              </span>
            </div>

            <div className=" flex flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleEditPost}
                className="rounded-xl border border-blue-900/60 bg-blue-950/30 px-3 py-1 text-xs font-bold text-blue-400 transition hover:bg-blue-900/40 hover:text-blue-300 cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => handleDeletePost()}
                className=" rounded-xl border border-red-900/60 bg-red-950/30 px-3 py-1 text-xs font-bold text-red-400 transition hover:bg-red-900/40 hover:text-red-500 disabled:opacity-50 cursor-pointer"
              >
                Delete
              </button>
            </div>
          </div>
          <h1 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
            {post.title}
          </h1>

          {post.thumbnail && (
            <div className="mt-6 overflow-hidden rounded-xl border border-zinc-800">
              <img
                src={post.thumbnail}
                alt={post.title}
                className="max-h-96 w-full object-cover"
              />
            </div>
          )}

          <div className="mt-6 whitespace-pre-line  pt-6 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {post.content}
          </div>

          {post.externalUrl && (
            <div className="ms-1 mt-6 border-t border-zinc-800 pt-4">
              <a
                href={post.externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-bold text-yellow-400 hover:underline"
              >
                {post.externalUrl}
              </a>
            </div>
          )}

          <div className="flex flex-row justify-end mt-6">
            <button
              type="button"
              onClick={() => upvoteMutate()}
              className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-[11px] font-bold transition ${
                post.isUpvoteByMe
                  ? "border-yellow-300 bg-yellow-300/15 text-yellow-300 hover:border-yellow-400 hover:bg-yellow-300/10 hover:text-yellow-400"
                  : " border-zinc-800 bg-black text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200"
              }`}
            >
              <span>upvote</span>
              <span>▲</span>

              <span>{post.upvoteCount}</span>
            </button>
          </div>
        </article>

        {/* Comments Section */}
        <section className="mt-6">
          <h2 className="mb-6 text-lg font-extrabold text-white">
            Comments ({post.comments.length})
          </h2>

          {/* Comment List */}
          {post.comments.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 text-center text-sm text-zinc-500">
              No replies yet. Be the first to join this discussion.
            </div>
          ) : (
            <div className="space-y-4">
              {post.comments.map((cmt) => (
                <div
                  key={cmt.id}
                  className="group relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-950/60 px-6 py-4 backdrop-blur-sm transition-all duration-300 hover:border-yellow-300/40 hover:bg-zinc-950"
                >
                  <button
                    type="button"
                    onClick={() => handleDeleteComment(cmt.id)}
                    className="scale-80 absolute right-2 top-1 rounded-lg p-1.5 text-zinc-500 transition hover:bg-red-950/40 hover:text-red-400 cursor-pointer"
                    title="Delete comment"
                    aria-label="Delete comment"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                  {/* 상단 프로필, 작성일 및 삭제 버튼 영역 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {cmt.author?.avatarUrl ? (
                        <img
                          src={cmt.author.avatarUrl}
                          alt={cmt.author.nickname}
                          className="h-10 w-10 rounded-full object-cover border border-zinc-800"
                        />
                      ) : (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-lg font-semibold text-black shadow-inner">
                          {cmt.author?.nickname?.charAt(0).toUpperCase() || "U"}
                        </div>
                      )}

                      <div className="flex flex-col">
                        <span className="font-bold text-white text-[15px] tracking-tight">
                          {cmt.author?.nickname || "Anonymous"}
                        </span>
                        <span className="text-[12px] font-medium text-zinc-500">
                          {cmt.author?.email}
                        </span>
                      </div>
                    </div>

                    {/* 우측 상단 날짜 및 삭제 버튼 그룹 */}
                    <div className="flex items-center gap-3 mr-5">
                      <span className="text-[12px] text-zinc-500">
                        {formatDateTime(cmt.createdAt)}
                      </span>
                    </div>
                  </div>

                  <div className="my-3 h-[1px] w-full bg-zinc-900/80" />

                  <p className="text-sm leading-relaxed text-zinc-300 pl-1">
                    {cmt.content}
                  </p>
                </div>
              ))}
            </div>
          )}
          {/* Comment Form */}
          <form onSubmit={handleCommentSubmit} className="mt-8">
            <textarea
              rows={3}
              placeholder="Share your perspective or feedback..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={createCommentPending || !commentInput.trim()}
                className="rounded-lg bg-yellow-300 px-6 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40 cursor-pointer"
              >
                {createCommentPending ? "Commenting..." : "Comment"}
              </button>
            </div>
          </form>
        </section>
      </main>

      <FooterNavbar />

      {post && (
        <EditPostModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          post={post}
        />
      )}
    </div>
  );
}
