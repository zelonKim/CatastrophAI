"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { getMyProfileDetail } from "@/api/user/getMyProfileDetail";
import { UserProfileDetail } from "@/types/user/UserProfileDetail";
import {
  Megaphone,
  MessageCircleMore,
  TriangleExclamationPoint,
  UserX,
} from "lucide-react";
import EditProfileModal from "@/components/EditProfileModal";
import { useDeleteMyAccountMutation } from "@/hooks/user/useDeleteMyAccountMutation";
import ReportUserModal from "@/components/ReportUserModal";

export default function MyProfilePage() {
  const [isEditing, setIsEditing] = useState(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"posts" | "incidents" | "chats">(
    "posts",
  );
  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: myProfile,
    isPending,
    isError,
  } = useQuery<UserProfileDetail>({
    queryKey: ["myProfileDetail"],
    queryFn: getMyProfileDetail,
  });

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deleteMyAccountMutate, isPending: deleteMyAccountPending } =
    useDeleteMyAccountMutation();

  const handleDeleteMyAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? \n ⚠️This cannot be undone and your data cannot be recovered.",
    );
    if (!confirmed) return;

    deleteMyAccountMutate();
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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
          <h1 className="text-base  text-zinc-500">Fail to load My Page</h1>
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
  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col justify-between selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-4xl px-6 pt-10 flex-grow">
        {/* Header Title */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">
              My Profile
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Manage your CatastrophAI account and activity overview
            </p>
          </div>
        </div>

        {/* Profile Card */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl mb-10 space-y-6">
          {/* Top: Avatar, Name, Bio & Edit Button */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-zinc-900">
            <div className="flex items-start gap-4">
              {myProfile?.avatarUrl ? (
                <img
                  src={myProfile.avatarUrl}
                  alt={myProfile.nickname}
                  className="h-16 w-16 rounded-full object-cover border border-zinc-800"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-2xl font-black text-black shadow-inner">
                  {myProfile.nickname.charAt(0).toUpperCase()}
                </div>
              )}

              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-white">
                    {myProfile?.nickname}
                  </h2>
                  {myProfile?.country && (
                    <span className="rounded bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                      🌍 {myProfile.country}
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-400">{myProfile?.email}</p>

                <div className="flex items-center gap-2 pt-2">
                  <p className="text-sm text-zinc-300 pt-1 italic">
                    {myProfile?.bio || "No bio written yet."}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="cursor-pointer shrink-0 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              Edit Profile
            </button>
          </div>

          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-4 text-center">
              <span className="block text-2xl font-black text-yellow-300">
                {myProfile?.posts?.length || 0}
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Posts
              </span>
            </div>
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-4 text-center">
              <span className="block text-2xl font-black text-yellow-300">
                {myProfile?.incidents?.length || 0}
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Incidents
              </span>
            </div>
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-4 text-center">
              <span className="block text-2xl font-black text-yellow-300">
                {myProfile?.chatRoomHost?.length || 0}
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Chats
              </span>
            </div>
          </div>
        </div>

        {/* Activity Summary Section (Posts, Incidents, ChatRooms) */}
        <div className="space-y-5 mb-12">
          <div className="flex items-center gap-2 border-b border-zinc-800">
            <button
              onClick={() => setActiveTab("incidents")}
              className={`pb-3 px-4 text-sm font-bold transition border-b-2 ${
                activeTab === "incidents"
                  ? "border-yellow-300 text-yellow-300"
                  : "cursor-pointer  border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              My Incidents
            </button>
            <button
              onClick={() => setActiveTab("posts")}
              className={`pb-3 px-4 text-sm font-bold transition border-b-2 ${
                activeTab === "posts"
                  ? "border-yellow-300 text-yellow-300"
                  : "cursor-pointer border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              My Forums
            </button>
            <button
              onClick={() => setActiveTab("chats")}
              className={`pb-3 px-4 text-sm font-bold transition border-b-2 ${
                activeTab === "chats"
                  ? "border-yellow-300 text-yellow-300"
                  : "cursor-pointer border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              My Chats
            </button>
          </div>

          {/* Tab Contents */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 min-h-[200px]">
            {activeTab === "posts" && (
              <div>
                {myProfile?.posts && myProfile.posts.length > 0 ? (
                  <div className="space-y-3">
                    {myProfile.posts.map((post) => (
                      <div
                        key={post.id}
                        className="flex gap-3 items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                      >
                        <div className="flex gap-3 items-center justify-start">
                          <span className="flex gap-1 font-semibold text-xs text-zinc-300 border-yellow-300/40 border rounded-lg px-2 py-1.5 bg-zinc-900">
                            <span>▲</span>
                            {post._count?.upvotes}
                          </span>

                          <span className="text-sm font-semibold text-zinc-200 line-clamp-2 md:line-clamp-1">
                            {post.title}
                          </span>
                        </div>
                        <div className="flex justify-end w-28">
                          <Link
                            href={`/forum/${post.id}`}
                            className=" text-xs font-bold text-yellow-300 hover:underline"
                          >
                            Enter &rarr;
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-[13px] text-zinc-500 text-center pt-15">
                    <div>No posts written yet.</div>
                  </div>
                )}
              </div>
            )}

            {activeTab === "incidents" && (
              <div>
                {myProfile?.incidents && myProfile.incidents.length > 0 ? (
                  <div className="space-y-3">
                    {myProfile.incidents.map((incident) => (
                      <div
                        key={incident.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                      >
                        <div className="flex items-center justify-start gap-3 max-w-2xl ">
                          <span
                            className={`text-xs rounded-md px-2 py-1 font-bold ${
                              incident.status === "PENDING"
                                ? "bg-zinc-500/10 text-zinc-400 border border-zinc-800"
                                : incident.status === "VERIFIED"
                                  ? "bg-yellow-300/10 text-yellow-300"
                                  : incident.status === "REJECTED"
                                    ? "bg-red-500/10 text-red-400"
                                    : "bg-zinc-800 text-zinc-300"
                            }`}
                          >
                            {incident.status}
                          </span>
                          <span className="text-sm font-semibold text-zinc-200 line-clamp-2 md:line-clamp-1">
                            {incident.title}
                          </span>
                        </div>
                        <div className="flex justify-end w-28">
                          <Link
                            href={`/incidents/${incident.id}`}
                            className=" text-xs font-bold text-yellow-300 hover:underline"
                          >
                            Enter &rarr;
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-zinc-500 text-center  pt-15">
                    No incidents reported yet.
                  </p>
                )}
              </div>
            )}

            {activeTab === "chats" && (
              <div>
                {myProfile?.chatRoomHost &&
                myProfile.chatRoomHost.length > 0 ? (
                  <div className="space-y-3">
                    {myProfile.chatRoomHost.map((chat) => (
                      <div
                        key={chat.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800  "
                      >
                        <div className="max-w-2xl">
                          <div className="flex gap-2 items-center text-sm font-semibold text-zinc-200 line-clamp-1 max-w-2xl">
                            <MessageCircleMore
                              size={15}
                              className="text-yellow-300"
                            />{" "}
                            <span>{chat.title}</span>
                          </div>
                        </div>
                        <Link
                          href={`/chats/${chat.id}`}
                          className="text-xs font-bold text-yellow-300 hover:underline flex justify-end w-26"
                        >
                          Enter &rarr;
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[13px] text-zinc-500 text-center  pt-15">
                    No chat rooms joined yet.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mb-6 flex flex-row justify-between items-center rounded-2xl border border-red-500/30 bg-zinc-950 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-red-400 flex flex-row gap-2 items-center">
              {" "}
              <TriangleExclamationPoint size={20} />
              Report User
            </h2>
            <p className="text-sm text-zinc-400 mt-1">
              Report a user for violating our guidelines or inappropriate
              behavior.
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={() => setIsReportModalOpen(true)}
              className="cursor-pointer flex items-center justify-center rounded-lg bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              Report User
            </button>
          </div>
        </div>

        <ReportUserModal
          isOpen={isReportModalOpen}
          onClose={() => setIsReportModalOpen(false)}
        />

        <div className="mb-12 flex flex-row justify-between items-center rounded-2xl border border-red-500/30 bg-zinc-950 p-6 space-y-4">
          <div>
            <h2 className="text-lg font-semibold text-red-500 flex flex-row gap-2 items-center">
              {" "}
              <UserX size={20} />
              Delete Account
            </h2>

            <p className="text-sm text-zinc-400 mt-1">
              Once you delete your account, all your data and information will
              be permanently removed.
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={handleDeleteMyAccount}
              disabled={deleteMyAccountPending}
              className="cursor-pointer flex items-center justify-center rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:opacity-50"
            >
              {deleteMyAccountPending ? "Deleting..." : "Delete Account"}
            </button>
          </div>
        </div>

        {myProfile && (
          <EditProfileModal
            isOpen={isEditing}
            onClose={() => setIsEditing(false)}
            initialData={{
              nickname: myProfile.nickname,
              avatarUrl: myProfile.avatarUrl,
              bio: myProfile.bio,
              country: myProfile.country,
            }}
          />
        )}
      </main>

      <FooterNavbar />
    </div>
  );
}
