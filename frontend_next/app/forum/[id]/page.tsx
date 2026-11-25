// app/forum/[id]/page.tsx
"use client";

import { useState, use } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

interface ForumComment {
  id: string;
  author: {
    nickname: string;
    country: string;
  };
  content: string;
  createdAt: string;
  upvotesCount: number;
  isUpvotedByMe?: boolean;
}

interface ForumPostDetail {
  id: string;
  title: string;
  content: string;
  author: {
    nickname: string;
    country: string;
  };
  createdAt: string;
  upvotesCount: number;
  isUpvotedByMe: boolean;
  comments: ForumComment[];
}

const MOCK_POST_DETAIL: ForumPostDetail = {
  id: "post-001",
  title:
    "How should we legally enforce mandatory third-party AI safety audits?",
  content: `Voluntary safety pledges by frontier AI labs have repeatedly failed to prevent premature model releases and unverified capability scaling. Without statutory enforcement, internal safety teams remain structurally subordinated to commercial release timelines.

To establish an enforceable global baseline, I propose three core legislative mechanisms we should advocate for in upcoming municipal and national petitions:

1. Compute-Threshold Licensing: Any training run exceeding 10^26 FLOPs must register with an independent international auditing body prior to cluster initialization, accompanied by full model weight escrow.
2. Strict Piercing of the Corporate Veil: Executive officers and board directors must face personal civil and criminal liability when an uncertified model causes demonstrable harm to critical infrastructure, elections, or public safety.
3. Whistleblower Safe-Harbor Provisions: Statutory immunity overriding corporate NDAs whenever an engineer or researcher discloses suppressed safety evaluation failures to public oversight authorities.

What legal precedents from aviation, nuclear energy, or pharmaceutical regulation could we adapt most rapidly to frontier AI governance?`,
  author: {
    nickname: "LexHumanis",
    country: "US",
  },
  createdAt: "3 hours ago",
  upvotesCount: 89,
  isUpvotedByMe: false,
  comments: [
    {
      id: "fcmt-1",
      author: {
        nickname: "CodeGuardian",
        country: "DE",
      },
      content:
        "Aviation safety (specifically ICAO and black-box mandatory incident reporting) is the closest operational model. Every near-miss in commercial aviation must be logged without blame so systemic flaws are fixed before a crash occurs.",
      createdAt: "2 hours ago",
      upvotesCount: 34,
      isUpvotedByMe: true,
    },
    {
      id: "fcmt-2",
      author: {
        nickname: "SeoulCitizen",
        country: "KR",
      },
      content:
        "Point #3 (Whistleblower Safe-Harbor) is critical. Right now, researchers at major labs are bound by aggressive non-disparagement agreements that silence warnings until after deployment.",
      createdAt: "54 minutes ago",
      upvotesCount: 21,
      isUpvotedByMe: false,
    },
  ],
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ForumDetailPage({ params }: PageProps) {
  const { id } = use(params);

  const [post, setPost] = useState<ForumPostDetail>(MOCK_POST_DETAIL);
  const [commentInput, setCommentInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handlePostUpvote = async () => {
    // 낙관적 업데이트
    setPost((prev) => ({
      ...prev,
      isUpvotedByMe: !prev.isUpvotedByMe,
      upvotesCount: prev.isUpvotedByMe
        ? prev.upvotesCount - 1
        : prev.upvotesCount + 1,
    }));

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
      const token = localStorage.getItem("accessToken");

      await fetch(`${apiUrl}/posts/${id}/upvote`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
    } catch {
      // 백엔드 미연결 시 조용히 무시
    }
  };

  const handleCommentUpvote = (commentId: string) => {
    setPost((prev) => ({
      ...prev,
      comments: prev.comments.map((cmt) =>
        cmt.id === commentId
          ? {
              ...cmt,
              isUpvotedByMe: !cmt.isUpvotedByMe,
              upvotesCount: cmt.isUpvotedByMe
                ? cmt.upvotesCount - 1
                : cmt.upvotesCount + 1,
            }
          : cmt,
      ),
    }));
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
      const token = localStorage.getItem("accessToken");

      await fetch(`${apiUrl}/posts/${id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ content: commentInput }),
      }).catch(() => null);

      const newComment: ForumComment = {
        id: `fcmt-${Date.now()}`,
        author: {
          nickname: "You",
          country: "KR",
        },
        content: commentInput.trim(),
        createdAt: "Just now",
        upvotesCount: 1,
        isUpvotedByMe: true,
      };

      setPost((prev) => ({
        ...prev,
        comments: [newComment, ...prev.comments],
      }));
      setCommentInput("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/forum"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
          >
            ← Back to Forum
          </Link>
        </div>

        {/* Post Article Container */}
        <article className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8 sm:p-10">
          {/* Author & Metadata */}
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="rounded border border-zinc-800 bg-black px-2.5 py-0.5 font-bold text-zinc-300">
              {post.author.country}
            </span>
            <span className="font-bold text-white">{post.author.nickname}</span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-500">{post.createdAt}</span>
          </div>

          {/* Post Title */}
          <h1 className="mt-4 text-2xl font-black leading-snug tracking-tight text-white sm:text-4xl">
            {post.title}
          </h1>

          {/* Post Body */}
          <div className="mt-6 whitespace-pre-line border-t border-zinc-900 pt-6 text-sm leading-relaxed text-zinc-300 sm:text-base">
            {post.content}
          </div>

          {/* Bottom Engagement Bar */}
          <div className="mt-8 flex items-center justify-between border-t border-zinc-900 pt-6">
            <button
              type="button"
              onClick={handlePostUpvote}
              className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-xs font-extrabold transition ${
                post.isUpvotedByMe
                  ? "border-yellow-300 bg-yellow-300 text-black hover:bg-yellow-400"
                  : "border-zinc-800 bg-black text-zinc-300 hover:border-yellow-300/60 hover:text-yellow-300"
              }`}
            >
              <span>▲</span>
              <span>Upvote ({post.upvotesCount})</span>
            </button>

            <span className="text-xs font-semibold text-zinc-500">
              {post.comments.length} Replies
            </span>
          </div>
        </article>

        {/*  Replies Section */}
        <section className="mt-12">
          <h2 className="mb-6 text-lg font-extrabold text-white">
            Comments ({post.comments.length})
          </h2>

          {/* Reply Form */}
          <form onSubmit={handleCommentSubmit} className="mb-8">
            <textarea
              rows={4}
              placeholder="Contribute your perspective, legal insight, or technical feedback..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !commentInput.trim()}
                className="rounded-lg bg-yellow-300 px-6 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40"
              >
                {isSubmitting ? "Posting..." : "Post Reply"}
              </button>
            </div>
          </form>

          {/* Comments Feed */}
          {post.comments.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-10 text-center text-sm text-zinc-500">
              No replies yet. Be the first to join this discussion.
            </div>
          ) : (
            <div className="space-y-4">
              {post.comments.map((cmt) => (
                <div
                  key={cmt.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-950 p-6"
                >
                  <div className="mb-3 flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-zinc-800 bg-black px-2 py-0.5 font-bold text-zinc-300">
                        {cmt.author.country}
                      </span>
                      <span className="font-bold text-white">
                        {cmt.author.nickname}
                      </span>
                      <span className="text-zinc-600">•</span>
                      <span className="text-zinc-500">{cmt.createdAt}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleCommentUpvote(cmt.id)}
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[11px] font-bold transition ${
                        cmt.isUpvotedByMe
                          ? "border-yellow-300 bg-yellow-300/15 text-yellow-300"
                          : "border-zinc-800 bg-black text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                      }`}
                    >
                      <span>▲</span>
                      <span>{cmt.upvotesCount}</span>
                    </button>
                  </div>

                  <p className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                    {cmt.content}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <FooterNavbar />
    </div>
  );
}
