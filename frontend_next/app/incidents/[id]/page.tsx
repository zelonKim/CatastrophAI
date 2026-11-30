"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { client } from "@/api/client";
import { formatDateTime } from "@/utils/formatDateTime";
import { useParams, useRouter } from "next/navigation";
import { IncidentDetailResponse } from "@/types/incident/IncidentDetailResponse";
import { useCreateCommentMutation } from "@/hooks/incident/useCreateCommentMutation";
import { IncidentCommentDto } from "@/types/incident/IncidentCommentDto";
import { useDeleteCommentMutation } from "@/hooks/incident/useDeleteCommentMutation";
import { Trash2 } from "lucide-react";
import { useDeleteIncidentMutation } from "@/hooks/incident/useDeleteIncidentMutation";
import EditIncidentModal from "@/components/EditIncidentModal";
import { UserProfile } from "@/types/user/UserProfile";
import { getMyProfile } from "@/api/user/getMyProfile";

export default function IncidentDetailPage() {
  const router = useRouter();

  const { id: incidentId } = useParams<{ id: string }>();

  const [commentInput, setCommentInput] = useState<string>("");
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

  const handleEditIncident = () => {
    setIsEditModalOpen(true);
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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

  const { mutate: deleteIncidentMutate, isPending: deleteIncidentPending } =
    useDeleteIncidentMutation();

  const handleDeleteIncident = () => {
    if (
      window.confirm("Are you sure you want to delete this incident report?")
    ) {
      deleteIncidentMutate(incidentId);
    }
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: createCommentMutate, isPending: createCommentPending } =
    useCreateCommentMutation(incidentId);

  const handleCommentSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();

    const trimmedCommentInput = commentInput.trim();

    if (!trimmedCommentInput) {
      alert("Please enter the comment");
      return;
    }

    const createCommentPaylod: IncidentCommentDto = {
      incidentId,
      content: trimmedCommentInput,
    };

    createCommentMutate(createCommentPaylod, {
      onSuccess: () => {
        setCommentInput("");
      },
    });
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deleteCommentMutate } = useDeleteCommentMutation(incidentId);

  const handleDeleteComment = (commentId: string) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      deleteCommentMutate(commentId);
    }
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
            className="flex flex-row gap-2 text-[13px] font-bold text-yellow-300 mt-2 hover:underline"
          >
            ← Back to Incidents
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
        <div className="flex justify-between mb-8">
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
            <span className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-bold uppercase tracking-wider text-yellow-400">
              {incident.category}
            </span>
            <span className="rounded bg-zinc-900 px-2.5 py-1 text-xs font-bold text-zinc-400">
              {incident.country}
            </span>
          </div>

          <span
            className={`rounded px-3 py-1 text-xs font-black tracking-wider ${
              incident.status === "VERIFIED"
                ? "bg-yellow-400 text-black"
                : incident.status === "REJECTED"
                  ? " text-black  bg-red-500"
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
          <div className="flex items-center  gap-3">
            <span>
              Reported by{" "}
              <strong className="text-white">
                {incident.author?.nickname || "Anonymous"}
              </strong>
            </span>
            <span>•</span>
            <span>{formatDateTime(incident.createdAt)}</span>
          </div>

          {(myProfile?.role === "ADMIN" ||
            myProfile?.id === incident.authorId) && (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={handleEditIncident}
                className="rounded-xl border border-blue-900/60 bg-blue-950/30 px-3 py-1 text-xs font-bold text-blue-400 transition hover:bg-blue-900/40 hover:text-blue-300 cursor-pointer"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={handleDeleteIncident}
                disabled={deleteIncidentPending}
                className=" rounded-xl border border-red-900/60 bg-red-950/30 px-3 py-1 text-xs font-bold text-red-400 transition hover:bg-red-900/40 hover:text-red-500 disabled:opacity-50 cursor-pointer"
              >
                {deleteIncidentPending ? "Deleting..." : "Delete "}
              </button>
            </div>
          )}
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
            Incident Details
          </h2>
          <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
            {incident.detail}
          </div>
        </section>

        {/* Source URL Archive (존재하는 경우만 표시) */}
        {incident.sourceUrl && (
          <section className="mb-14">
            <h2 className="mb-4 text-lg font-extrabold text-white">Link URL</h2>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5 flex items-center justify-between">
              <span className="text-sm font-bold text-zinc-300 truncate max-w-2xl">
                {incident.sourceUrl}
              </span>
              <a
                href={incident.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-black px-3.5 py-2 text-xs font-bold text-zinc-300 transition hover:border-yellow-300 hover:text-yellow-300"
              >
                open link ↗
              </a>
            </div>
          </section>
        )}

        {/* Citizen Verification & Notes (Comments) */}
        <section>
          <h2 className="mb-6 text-lg font-extrabold text-white">
            Comment ({incident.comments.length})
          </h2>

          <div className="space-y-3">
            {incident.comments?.map((cmt) => (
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
                disabled={createCommentPending || !commentInput.trim()}
                className="rounded-lg bg-yellow-300 px-5 py-2.5 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40 cursor-pointer"
              >
                {createCommentPending ? "Commenting..." : "Comment"}
              </button>
            </div>
          </form>
        </section>
      </main>

      <FooterNavbar />

      {incident && (
        <EditIncidentModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          incident={incident}
          isAdmin={myProfile?.role === "ADMIN"}
        />
      )}
    </div>
  );
}
