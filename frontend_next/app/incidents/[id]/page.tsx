"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { client } from "@/api/client";
import { formatDateTime } from "@/utils/formatDateTime";
import { useParams } from "next/navigation";
import { IncidentDetailResponse } from "@/types/incident/IncidentDetailResponse";

export default function IncidentDetailPage() {
  const { id: incidentId } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [commentInput, setCommentInput] = useState<string>("");

  const {
    data: incident,
    isPending,
    isError,
  } = useQuery<IncidentDetailResponse>({
    queryKey: ["incident", incidentId],
    queryFn: async () => {
      const response = await client.get(`/incidents/${incidentId}`);
      return response.data;
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: createComment, isPending: isSubmitting } = useMutation({
    mutationFn: async (content: string) => {
      const response = await client.post(`/incidents/${incidentId}/comment`, {
        content,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["incident", incidentId] });
      setCommentInput("");
    },
    onError: (error: any) => {
      alert(error?.response?.data?.message || "Failed to post comment.");
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleCommentSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) {
      alert("Please enter the comment");
      return;
    }
    createComment(commentInput.trim());
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  if (isError || !incident) {
    return (
      <div className="flex min-h-screen flex-col bg-[#111111] text-white">
        <HeaderNavbar />
        <main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="text-xl font-bold text-zinc-300">
            Incident not found.
          </h1>
          <Link
            href="/incidents"
            className="mt-4 rounded-xl bg-yellow-300 px-5 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400"
          >
            Back to Incident Archive
          </Link>
        </main>
        <FooterNavbar />
      </div>
    );
  }

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-12">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/incidents"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
          >
            ← Back to Incident Archive
          </Link>
        </div>

        {/* Top Badges & Status */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-bold uppercase tracking-wider text-yellow-300">
              {incident.category}
            </span>
            <span className="rounded bg-zinc-900 px-2.5 py-1 text-xs font-bold text-zinc-400">
              {incident.country}
            </span>
          </div>

          <span
            className={`rounded px-3 py-1 text-xs font-black tracking-wider ${
              incident.status === "VERIFIED"
                ? "bg-yellow-300 text-black"
                : incident.status === "REJECTED"
                  ? "bg-red-950 text-red-400 border border-red-900"
                  : "border border-zinc-700 bg-zinc-900 text-zinc-400"
            }`}
          >
            {incident.status}
          </span>
        </div>

        {/* Title & Summary */}
        <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
          {incident.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
          {incident.summary}
        </p>

        {/* Reporter & Date Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-800 py-4 text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <span>
              Reported by{" "}
              <strong className="text-white">
                {incident.author?.nickname || "Anonymous"}
              </strong>
            </span>
            <span>•</span>
            <span>{formatDateTime(incident.createdAt)}</span>
          </div>
        </div>

        {/* Key Incident Metadata Grid */}
        <div className="my-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Date of Occurrence
            </span>
            <p className="mt-1.5 text-sm font-bold text-white">
              {formatDateTime(incident.occurredAt).split(" / ")[0]}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Incident Country
            </span>
            <p className="mt-1.5 text-sm font-bold text-white">
              {incident.country}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Estimated Impact
            </span>
            <p className="mt-1.5 text-sm font-bold text-yellow-300">
              {incident.impactScale || "N/A"}
            </p>
          </div>
        </div>

        {/* Full Incident Report (detail 필드) */}
        <section className="mb-12 rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
          <h2 className="mb-5 text-lg font-extrabold text-white">
            Detailed Incident Analysis
          </h2>
          <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
            {incident.detail}
          </div>
        </section>

        {/* Source URL Archive (존재하는 경우만 표시) */}
        {incident.sourceUrl && (
          <section className="mb-14">
            <h2 className="mb-4 text-lg font-extrabold text-white">
              Verified Source Archive
            </h2>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 flex items-center justify-between">
              <span className="text-sm font-bold text-zinc-300 truncate max-w-lg">
                {incident.sourceUrl}
              </span>
              <a
                href={incident.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-black px-3.5 py-2 text-xs font-bold text-zinc-300 transition hover:border-yellow-300 hover:text-yellow-300"
              >
                Inspect Source ↗
              </a>
            </div>
          </section>
        )}

        {/* Citizen Verification & Notes (Comments) */}
        <section>
          <h2 className="mb-6 text-lg font-extrabold text-white">
            Recent Comment ({incident.comments.length})
          </h2>

          <div className="space-y-3">
            {incident.comments?.map((cmt) => (
              <div
                key={cmt.id}
                className="group relative overflow-hidden rounded-2xl border border-zinc-800/80 bg-zinc-950/60 px-6 py-4 backdrop-blur-sm transition-all duration-300 hover:border-yellow-300/40 hover:bg-zinc-950"
              >
                {/* 상단 프로필 및 작성일 영역 */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {/* 아바타 이미지 또는 이니셜 뱃지 */}
                    {cmt.author?.avatarUrl ? (
                      <img
                        src={cmt.author.avatarUrl}
                        alt={cmt.author.nickname}
                        className="h-8 w-8 rounded-full object-cover border border-zinc-800"
                      />
                    ) : (
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-yellow-300/10 border border-yellow-300/30 text-xs font-black text-yellow-300">
                        {cmt.author?.nickname?.charAt(0).toUpperCase() || "A"}
                      </div>
                    )}

                    <div className="flex flex-col">
                      <span className="font-bold text-white text-[15px] tracking-tight">
                        {cmt.author?.nickname || "Anonymous"}
                      </span>
                      <span className="text-[12px] font-medium text-zinc-500">
                        {cmt.author.email}
                      </span>
                    </div>
                  </div>

                  <span className="text-[12px] text-zinc-500 ">
                    {formatDateTime(cmt.createdAt)}
                  </span>
                </div>

                {/* 구분선 */}
                <div className="my-3 h-[1px] w-full bg-zinc-900/80" />

                {/* 댓글 본문 내용 */}
                <p className="text-sm leading-relaxed text-zinc-300 pl-1">
                  {cmt.content}
                </p>
              </div>
            ))}
          </div>

          {/* Add Note Form */}
          <form onSubmit={handleCommentSubmit} className="mt-8">
            <textarea
              rows={4}
              placeholder="Share additional context, technical verification, or regional impact notes..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !commentInput.trim()}
                className="rounded-lg bg-yellow-300 px-5 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40 cursor-pointer"
              >
                {isSubmitting ? "Posting..." : "Comment"}
              </button>
            </div>
          </form>
        </section>
      </main>

      <FooterNavbar />
    </div>
  );
}
