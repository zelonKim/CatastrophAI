// app/myprofile/page.tsx
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/api/client";
import { getAccessToken, removeAccessToken } from "@/api/token";
import HeaderNavbar from "@/components/HeaderNavbar"; // 기존 네비게이션바 임포트
import FooterNavbar from "@/components/FooterNavbar";

interface UserProfileDetail {
  id: string;
  email: string;
  nickname: string;
  bio?: string;
  createdAt?: string;
  avatarUrl?: string;
  country: string;
  posts?: { id: string; title: string; createdAt: string }[];
  incidents?: {
    id: string;
    title: string;
    status: string;
    createdAt: string;
  }[];
  chatRoomParticipants?: { id: string; title: string; createdAt: string }[];
}

export default function MyProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [nickname, setNickname] = useState("");
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"posts" | "incidents" | "chats">(
    "posts",
  );

  // 1. 토큰 존재 여부 확인
  useEffect(() => {
    getAccessToken().then((token) => {
      if (!token) {
        router.replace("/login");
      } else {
        setHasToken(true);
      }
    });
  }, [router]);

  // 2. 유저 정보 및 관계 데이터 조회 (Prisma relation 포함)
  const {
    data: profile,
    isLoading,
    isError,
  } = useQuery<UserProfileDetail>({
    queryKey: ["myProfile"],
    queryFn: async () => {
      const response = await client.get("/users/me");
      return response.data;
    },
    enabled: hasToken === true,
    retry: false,
  });

  useEffect(() => {
    if (profile?.nickname) {
      setNickname(profile.nickname);
    }
  }, [profile]);

  useEffect(() => {
    if (hasToken === true && !isLoading && (isError || !profile)) {
      removeAccessToken().then(() => {
        router.replace("/login");
      });
    }
  }, [hasToken, isLoading, isError, profile, router]);

  // 3. 프로필 수정 뮤테이션
  const updateProfileMutation = useMutation({
    mutationFn: async (newNickname: string) => {
      const response = await client.patch("/users/me", {
        nickname: newNickname,
      });
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["myProfile"] });
      setSuccessMessage("Profile updated successfully.");
      setIsEditing(false);
      setErrorMessage(null);
    },
    onError: (err: any) => {
      setErrorMessage(
        err.response?.data?.message || "Failed to update profile.",
      );
      setSuccessMessage(null);
    },
  });

  const handleUpdateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      setErrorMessage("Nickname cannot be empty.");
      return;
    }
    updateProfileMutation.mutate(nickname.trim());
  };

  if (hasToken === null || isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-black text-white">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-yellow-300 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white flex flex-col justify-between selection:bg-yellow-300 selection:text-black">
      {/* 상단 헤더 컴포넌트 장착 */}
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-4xl px-6 py-12 flex-grow">
        {/* Header Title */}
        <div className="mb-8 flex items-center justify-between border-b border-zinc-900 pb-6">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white">
              My Profile
            </h1>
            <p className="text-sm text-zinc-400 mt-1">
              Manage your CatastrophAI account and activity overview
            </p>
          </div>
        </div>

        {/* Feedback Messages */}
        {successMessage && (
          <div className="mb-6 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-xs font-semibold text-emerald-400">
            {successMessage}
          </div>
        )}
        {errorMessage && (
          <div className="mb-6 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-xs font-semibold text-red-400">
            {errorMessage}
          </div>
        )}

        {/* Profile Card */}
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl mb-10 space-y-6">
          {/* Top: Avatar, Name, Bio & Edit Button */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6 pb-6 border-b border-zinc-900">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-xl font-black text-black shadow-inner">
                {profile?.nickname
                  ? profile.nickname.charAt(0).toUpperCase()
                  : "U"}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-white">
                    {profile?.nickname}
                  </h2>
                  {profile?.country && (
                    <span className="rounded bg-zinc-900 border border-zinc-800 px-2 py-0.5 text-[10px] font-bold text-zinc-300">
                      🌍 {profile.country}
                    </span>
                  )}
                </div>
                <p className="text-sm text-zinc-400">{profile?.email}</p>

                <div className="flex items-center gap-2 pt-2">
                  {/* Bio (자기소개) */}
                  <p className="text-sm text-zinc-300 pt-1 italic">
                    {profile?.bio ||
                      "No bio provided yet. Add a short introduction about yourself!"}
                  </p>
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsEditing(!isEditing)}
              className="cursor-pointer shrink-0 rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300 transition hover:border-zinc-700 hover:text-white"
            >
              {isEditing ? "Cancel Edit" : "Edit Profile"}
            </button>
          </div>

          {/* Activity Stats Grid (활동 요약 통계 카드) */}
          <div className="grid grid-cols-3 gap-4 pt-2">
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-4 text-center">
              <span className="block text-2xl font-black text-yellow-300">
                {profile?.posts?.length || 0}
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Posts
              </span>
            </div>
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-4 text-center">
              <span className="block text-2xl font-black text-yellow-300">
                {profile?.incidents?.length || 0}
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Incidents
              </span>
            </div>
            <div className="rounded-xl border border-zinc-900 bg-zinc-900/50 p-4 text-center">
              <span className="block text-2xl font-black text-yellow-300">
                {profile?.chatRoomParticipants?.length || 0}
              </span>
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                Chats
              </span>
            </div>
          </div>

          {/* Edit Form (수정 모드 활성화 시) */}
          {isEditing && (
            <form
              onSubmit={handleUpdateSubmit}
              className="space-y-4 pt-4 border-t border-zinc-900"
            >
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase tracking-wider">
                  Nickname
                </label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  maxLength={20}
                  className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-2.5 text-sm text-white focus:border-yellow-300 focus:outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={updateProfileMutation.isPending}
                className="rounded-lg bg-yellow-300 px-4 py-2 text-xs font-bold text-black transition hover:bg-yellow-400 disabled:opacity-50"
              >
                {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
              </button>
            </form>
          )}
        </div>

        {/* Activity Summary Section (Posts, Incidents, ChatRooms) */}
        <div className="space-y-6">
          <div className="flex items-center gap-2 border-b border-zinc-800">
            <button
              onClick={() => setActiveTab("posts")}
              className={`pb-3 px-4 text-sm font-bold transition border-b-2 ${
                activeTab === "posts"
                  ? "border-yellow-300 text-yellow-300"
                  : "cursor-pointer border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              My Posts
            </button>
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
              onClick={() => setActiveTab("chats")}
              className={`pb-3 px-4 text-sm font-bold transition border-b-2 ${
                activeTab === "chats"
                  ? "border-yellow-300 text-yellow-300"
                  : "cursor-pointer border-transparent text-zinc-400 hover:text-white"
              }`}
            >
              Chat Rooms
            </button>
          </div>

          {/* Tab Contents */}
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-6 min-h-[200px]">
            {activeTab === "posts" && (
              <div>
                {profile?.posts && profile.posts.length > 0 ? (
                  <div className="space-y-3">
                    {profile.posts.map((post) => (
                      <div
                        key={post.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                      >
                        <span className="text-sm font-medium text-zinc-200">
                          {post.title}
                        </span>
                        <span className="text-xs text-zinc-500">
                          {new Date(post.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-10">
                    No posts written yet.
                  </p>
                )}
              </div>
            )}

            {activeTab === "incidents" && (
              <div>
                {profile?.incidents && profile.incidents.length > 0 ? (
                  <div className="space-y-3">
                    {profile.incidents.map((incident) => (
                      <div
                        key={incident.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                      >
                        <span className="text-sm font-medium text-zinc-200">
                          {incident.title}
                        </span>
                        <span className="text-xs rounded-md bg-yellow-300/10 px-2 py-1 font-bold text-yellow-300">
                          {incident.status}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-10">
                    No incidents reported yet.
                  </p>
                )}
              </div>
            )}

            {activeTab === "chats" && (
              <div>
                {profile?.chatRoomParticipants &&
                profile.chatRoomParticipants.length > 0 ? (
                  <div className="space-y-3">
                    {profile.chatRoomParticipants.map((chat) => (
                      <div
                        key={chat.id}
                        className="flex items-center justify-between p-3 rounded-xl bg-zinc-900 border border-zinc-800"
                      >
                        <span className="text-sm font-medium text-zinc-200">
                          {chat.title}
                        </span>
                        <Link
                          href={`/chats/${chat.id}`}
                          className="text-xs font-bold text-yellow-300 hover:underline"
                        >
                          Enter Chat &rarr;
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-zinc-500 text-center py-10">
                    No chat rooms joined yet.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <FooterNavbar />
    </div>
  );
}
