"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { getPosts } from "@/api/forum/getPosts";
import { useQuery } from "@tanstack/react-query";
import { PostItem } from "@/types/forum/PostItem";
import { formatDateTime } from "@/utils/formatDateTime";

export default function ForumPage() {
  const [sortBy, setSortBy] = useState<"LATEST" | "TOP">("LATEST");
  const [searchQuery, setSearchQuery] = useState<string>("");

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: posts = [],
    isPending,
    isError,
  } = useQuery<PostItem[]>({
    queryKey: ["posts"],
    queryFn: getPosts,
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const filteredAndSortedPosts = useMemo(() => {
    const filtered = posts.filter((post) => {
      return (
        post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        post.author?.nickname.toLowerCase().includes(searchQuery.toLowerCase())
      );
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "TOP") {
        return b.upvoteCount - a.upvoteCount;
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });
  }, [posts, sortBy, searchQuery]);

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

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col bg-[#111111] text-white">
        <HeaderNavbar />
        <main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="text-xl font-bold text-zinc-300">
            Fail to load Forum
          </h1>
          <Link
            href="/"
            className="flex flex-row gap-2 text-[13px] font-bold text-yellow-300 mt-2 hover:underline "
          >
            ← Back to Home
          </Link>
        </main>
        <FooterNavbar />
      </div>
    );
  }
  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto max-w-6xl px-6 py-16">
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
            + New Post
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
                    : "cursor-pointer border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white"
                }`}
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Posts List */}
        {filteredAndSortedPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 p-12 text-center">
            <div className="text-xl mb-2 flex justify-center items-center h-12 w-12 rounded-full bg-zinc-900 border border-zinc-800 text-yellow-300 font-bold ">
              💡
            </div>
            <p className="text-base font-bold text-white">No Forums found</p>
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
                      {post.author?.country}
                    </span>
                    <span className="font-bold text-yellow-300">
                      {post.author?.nickname}
                    </span>
                    <span className="text-zinc-600">•</span>
                    <span className="text-zinc-400">
                      {formatDateTime(post.createdAt)}
                    </span>
                  </div>

                  {/* Title & Excerpt */}

                  <h2 className="mt-3 text-xl font-extrabold leading-snug text-white">
                    <Link
                      href={`/forum/${post.id}`}
                      className="transition hover:text-yellow-300 line-clamp-2"
                    >
                      {post.title}
                    </Link>
                  </h2>
                  <div className="flex flex-col items-end ">
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400 line-clamp-3">
                      {post.content}
                    </p>
                  </div>
                </div>

                {/* Engagement Actions (Upvote & Comments) */}
                <div className="flex shrink-0 items-center justify-between gap-3 flex-row  md:flex-col md:items-end">
                  <div
                    className={`flex items-start flex-col gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition border-zinc-600 bg-black text-zinc-300 hover:border-yellow-300/50 hover:text-yellow-300`}
                  >
                    <div className="flex gap-1">
                      <span>{post.upvoteCount} Upvotes</span>
                      <span>▲</span>
                    </div>
                  </div>

                  <Link
                    href={`/forum/${post.id}`}
                    className="font-bold text-xs ml-12 mt-4 text-yellow-300 hover:underline"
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
