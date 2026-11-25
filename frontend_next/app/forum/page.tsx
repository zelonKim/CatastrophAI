// app/forum/page.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

interface Post {
  id: string;
  title: string;
  excerpt: string;
  author: {
    nickname: string;
    country: string;
  };
  createdAt: string;
  timestamp: number;
  commentsCount: number;
  upvotesCount: number;
  isUpvotedByMe?: boolean;
}

const MOCK_POSTS: Post[] = [
  {
    id: "post-001",
    title:
      "How should we legally enforce mandatory third-party AI safety audits?",
    excerpt:
      "Discussing international legal frameworks to hold frontier lab executives criminally and civilly liable if unverified models cause critical infrastructure failures.",
    author: {
      nickname: "LexHumanis",
      country: "US",
    },
    createdAt: "3 hours ago",
    timestamp: 4,
    commentsCount: 24,
    upvotesCount: 89,
    isUpvotedByMe: false,
  },
  {
    id: "post-002",
    title: "Open-weight model proliferation vs. defensive containment measures",
    excerpt:
      "As weights for 70B+ models become completely untraceable, what open-source safeguards can indie developers realistically implement in their local pipelines?",
    author: {
      nickname: "CodeGuardian",
      country: "DE",
    },
    createdAt: "6 hours ago",
    timestamp: 3,
    commentsCount: 42,
    upvotesCount: 156,
    isUpvotedByMe: true,
  },
  {
    id: "post-003",
    title: "Erich Fromm and the Illusion of Control over Autonomous Systems",
    excerpt:
      "Reflecting on To Have or to Be regarding how society treats artificial intelligence as a disposable tool rather than an autonomous societal restructuring force.",
    author: {
      nickname: "SeoulCitizen",
      country: "KR",
    },
    createdAt: "1 day ago",
    timestamp: 2,
    commentsCount: 18,
    upvotesCount: 73,
    isUpvotedByMe: false,
  },
  {
    id: "post-004",
    title:
      "Coordinating city-wide town halls for the upcoming AI Moratorium Pact",
    excerpt:
      "Tips and resource templates for distributing flyers and gathering signatures outside tech institutional hubs this weekend.",
    author: {
      nickname: "LondonUnionRep",
      country: "GB",
    },
    createdAt: "2 days ago",
    timestamp: 1,
    commentsCount: 11,
    upvotesCount: 45,
    isUpvotedByMe: false,
  },
];

export default function ForumPage() {
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [sortBy, setSortBy] = useState<"LATEST" | "TOP">("LATEST");
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredAndSortedPosts = useMemo(() => {
    const filtered = posts.filter((post) => {
      return (
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author.nickname.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "TOP") {
        return b.upvotesCount - a.upvotesCount;
      }
      return b.timestamp - a.timestamp;
    });
  }, [posts, sortBy, searchQuery]);

  const handleUpvote = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === postId
          ? {
              ...post,
              upvotesCount: post.isUpvotedByMe
                ? post.upvotesCount - 1
                : post.upvotesCount + 1,
              isUpvotedByMe: !post.isUpvotedByMe,
            }
          : post,
      ),
    );
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto max-w-6xl px-6 py-16">
        {/* Header Section */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-zinc-800 pb-10 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded bg-yellow-300/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-yellow-300">
              <span className="h-2 w-2  bg-yellow-300" />
              Global Posts
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">
              Open Citizen Forum
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Debate governance policies, share strategic insights, and
              collaborate with global advocates on AI risk mitigation.
            </p>
          </div>

          <Link
            href="/forum/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-yellow-300 px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-yellow-400"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Create Topic
          </Link>
        </div>

        {/* Search & Sort Controls */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search discussions by keyword or author..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 pl-10 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
            />
            <svg
              className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
              />
            </svg>
          </div>

          {/* Sort Toggle */}
          <div className="flex items-center gap-2">
            {(["LATEST", "TOP"] as const).map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => setSortBy(option)}
                className={`rounded-lg px-4 py-2 text-xs font-extrabold tracking-wider transition ${
                  sortBy === option
                    ? "bg-yellow-300 text-black"
                    : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Posts List */}
        {filteredAndSortedPosts.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-12 text-center">
            <p className="text-base font-bold text-white">
              No discussions found.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Try adjusting your search keywords or start a new topic.
            </p>
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredAndSortedPosts.map((post) => (
              <article
                key={post.id}
                className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-7 transition hover:border-yellow-300/60 md:flex-row md:items-center"
              >
                <div className="max-w-3xl">
                  {/* Author & Timestamp */}
                  <div className="flex flex-wrap items-center gap-2.5 text-xs">
                    <span className="rounded bg-zinc-900 px-2 py-0.5 font-bold text-zinc-300 border border-zinc-800">
                      {post.author.country}
                    </span>
                    <span className="font-bold text-zinc-200">
                      {post.author.nickname}
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-zinc-500">{post.createdAt}</span>
                  </div>

                  {/* Title & Excerpt */}

                  <h2 className="mt-3 text-xl font-extrabold leading-snug text-white">
                    <Link
                      href={`/forum/${post.id}`}
                      className="transition hover:text-yellow-300"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <div className="flex flex-col items-end ">
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                      {post.excerpt}
                    </p>
                  </div>
                </div>

                {/* Engagement Actions (Upvote & Comments) */}
                <div className="flex shrink-0 items-center gap-3 md:flex-col md:items-end">
                  <button
                    type="button"
                    onClick={() => handleUpvote(post.id)}
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition ${
                      post.isUpvotedByMe
                        ? "border-yellow-300 bg-yellow-300 text-black hover:bg-yellow-400"
                        : "border-zinc-800 bg-black text-zinc-300 hover:border-yellow-300/50 hover:text-yellow-300"
                    }`}
                  >
                    <span>▲</span>
                    <span>{post.upvotesCount} Upvotes</span>
                  </button>

                  <Link
                    href={`/forum/${post.id}`}
                    className="flex items-center gap-1.5 px-2 py-1 text-xs font-semibold text-zinc-400 transition hover:text-yellow-300"
                  >
                    <span>💬</span>
                    <span>{post.commentsCount} Comments</span>
                  </Link>
                  <Link
                    href={`/forum/${post.id}`}
                    className=" font-bold text-xs ml-12 mt-4 text-yellow-300 hover:underline"
                  >
                    View details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <FooterNavbar />
    </div>
  );
}
