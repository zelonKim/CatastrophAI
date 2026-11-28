"use client";

import { useState } from "react";
import { useCreateChatRoomMutation } from "@/hooks/chats/useCreateChatRoomMutation";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { CreateChatRoomDto } from "@/types/chats/CreateChatRoomDto";
import { useRouter } from "next/navigation";

export default function CreateChatRoomPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: createChatRoomMutate, isPending } =
    useCreateChatRoomMutation();

  const handleSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    setErrorMessage("");

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();

    if (!trimmedTitle) {
      setErrorMessage("Please enter the chat room title.");
      return;
    }
    if (!trimmedDescription) {
      setErrorMessage("Please enter the chat room description.");
      return;
    }

    if (trimmedTitle.length > 50) {
      setErrorMessage("Chat room name must be at most 50 characters.");
      return;
    }

    if (trimmedDescription.length > 255) {
      setErrorMessage("Description must be at most 255 characters.");
      return;
    }

    const createChatRoomPayload: CreateChatRoomDto = {
      title: trimmedTitle,
      description: trimmedDescription,
    };

    createChatRoomMutate(createChatRoomPayload);
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="flex min-h-screen flex-col bg-[#111111] text-zinc-100">
      <HeaderNavbar />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-2xl">
          {/* 상단 타이틀 및 안내 문구 (이미지 디자인 반영) */}
          <div className="mb-8">
            <span className="text-xs font-bold uppercase tracking-wider text-yellow-400">
              Real-Time Live Chat
            </span>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-zinc-100">
              Create a New Chat Room
            </h1>
            <p className="mt-1.5 text-sm text-zinc-400">
              Connect and converse with the global community in real-time.
            </p>
          </div>

          {/* 에러 메시지 */}
          {errorMessage && (
            <div className="mb-6 rounded-xl bg-red-500/10 p-4 text-xs font-medium text-red-400 border border-red-500/20">
              {errorMessage}
            </div>
          )}

          {/* 메인 카드 박스 (이미지의 노란색 포인트 보더/다크 카드 스타일 적용) */}
          <div className="rounded-2xl border border-yellow-500/30 bg-zinc-900 p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-yellow-400">
                  Title *
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  maxLength={50}
                  placeholder="e.g., Global AI Safety & Ethics Discussion"
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-yellow-400">
                  Description *
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  maxLength={255}
                  rows={6}
                  placeholder="Detail what this chat room is about..."
                  className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-500 focus:border-yellow-300 focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-4 border-t border-zinc-800 pt-6">
                <button
                  type="button"
                  onClick={() => router.back()}
                  className="rounded-xl border border-zinc-700 bg-zinc-800 px-6 py-3 text-xs font-bold text-zinc-300 transition hover:text-red-400 hover:border-red-500 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="rounded-xl bg-yellow-300 px-8 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
                >
                  {isPending ? "Publishing..." : "Publish"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
      <FooterNavbar />
    </div>
  );
}
