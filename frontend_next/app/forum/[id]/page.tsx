// app/forum/[id]/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { client } from "@/api/client";

interface CommentItem {
  id: string;
  content: string;
  authorId: string;
  author: {
    id: string;
    nickname: string;
    avatarUrl: string | null;
  } | null;
  createdAt: string;
}

interface PostDetail {
  id: string;
  title: string;
  content: string;
  thumbnail: string | null;
  externalUrl: string | null;
  authorId: string;
  author: {
    id: string;
    nickname: string;
    avatarUrl: string | null;
    country: string;
  } | null;
  comments: CommentItem[];
  createdAt: string;
}

export default function ForumDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [commentInput, setCommentInput] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");
  const [editExternalUrl, setEditExternalUrl] = useState("");

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: post,
    isPending,
    isError,
  } = useQuery<PostDetail>({
    queryKey: ["post", id],
    queryFn: async () => {
      const res = await client.get(`/posts/${id}`);
      return res.data;
    },
    enabled: !!id,
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const updateMutation = useMutation({
    mutationFn: async (payload: {
      title: string;
      content: string;
      externalUrl?: string;
    }) => {
      const res = await client.patch(`/posts/${id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", id] });
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      setIsEditing(false);
      alert("Post updated successfully.");
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || "Failed to update post.");
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const deleteMutation = useMutation({
    mutationFn: async () => {
      await client.delete(`/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["posts"] });
      alert("Post deleted successfully.");
      router.push("/forum");
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || "Failed to delete post.");
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const createCommentMutation = useMutation({
    mutationFn: async (content: string) => {
      const res = await client.post(`/posts/${id}/comment`, { content });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", id] });
      setCommentInput("");
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || "Failed to add comment.");
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const deleteCommentMutation = useMutation({
    mutationFn: async (commentId: string) => {
      await client.delete(`/posts/comment/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["post", id] });
    },
    onError: (err: any) => {
      alert(err.response?.data?.message || "Failed to delete comment.");
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle.trim() || !editContent.trim()) return;
    updateMutation.mutate({
      title: editTitle.trim(),
      content: editContent.trim(),
      externalUrl: editExternalUrl.trim() || undefined,
    });
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    createCommentMutation.mutate(commentInput.trim());
  };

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
        {/* Back Link & Management Actions */}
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
                className="rounded-xl border border-blue-900/60 bg-blue-950/30 px-3 py-1 text-xs font-bold text-blue-400 transition hover:bg-blue-900/40 hover:text-blue-300 cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => {
                  if (confirm("Are you sure you want to delete this post?")) {
                    deleteMutation.mutate();
                  }
                }}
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
        </article>
        <div className="flex flex-row justify-end m-3">
          <button
            type="button"
            // onClick={() => handleCommentUpvote(cmt.id)}

            className={`cursor-pointer inline-flex items-center gap-1.5 rounded-lg border px-4 py-2 text-[11px] font-bold transition ${
              !post
                ? "border-yellow-300 bg-yellow-300/15 text-yellow-300 hover:border-yellow-400 hover:bg-yellow-300/10 hover:text-yellow-400"
                : " border-zinc-800 bg-black text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900 hover:text-zinc-200"
            }`}
          >
            <span>upvote</span>
            <span>▲</span>

            <span>0</span>
          </button>
        </div>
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
              {post.comments.map((comment) => (
                <div
                  key={comment.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 p-5"
                >
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold text-white">
                      {comment.author?.nickname || "Anonymous"}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-zinc-600">
                        {new Date(comment.createdAt).toLocaleDateString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (confirm("Delete this comment?")) {
                            deleteCommentMutation.mutate(comment.id);
                          }
                        }}
                        className="text-red-400 hover:text-red-300 font-bold cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                    {comment.content}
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
                disabled={
                  createCommentMutation.isPending || !commentInput.trim()
                }
                className="rounded-lg bg-yellow-300 px-6 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40 cursor-pointer"
              >
                {createCommentMutation.isPending ? "Commenting..." : "Comment"}
              </button>
            </div>
          </form>
        </section>
      </main>

      <FooterNavbar />
    </div>
  );
}
