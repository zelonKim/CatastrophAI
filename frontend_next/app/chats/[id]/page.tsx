"use client";

import { useState, useRef, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/api/client";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { AxiosError } from "axios";
import { Image, MessageCircle, MessageCircleMore, Trash2 } from "lucide-react";
import { ChatRoomDetail } from "@/types/chats/ChatRoomDetail";
import { formatTime } from "@/utils/formatTime";
import { getMyProfile } from "@/api/user/getMyProfile";
import { UserProfile } from "@/types/user/UserProfile";
import EditChatRoomModal from "@/components/EditChatRoomModal";
import { getChatRoomDetail } from "@/api/chats/getChatRoomDetail";
import { useDeleteChatRoomMutation } from "@/hooks/chats/useDeleteChatRoomMutation";
import { uploadImage } from "@/api/common/uploadImage";

export default function ChatRoomDetailPage() {
  const { id: roomId } = useParams<{ id: string }>();

  const queryClient = useQueryClient();

  const [inputMessage, setInputMessage] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [showImageInput, setShowImageInput] = useState<boolean>(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { data: myProfile } = useQuery<UserProfile>({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    retry: false,
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: room,
    isPending,
    isError,
  } = useQuery<ChatRoomDetail>({
    queryKey: ["chatRoom", roomId],
    queryFn: () => getChatRoomDetail(roomId),
    refetchInterval: 3000,
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [room?.messages]);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deleteRoomMutate } = useDeleteChatRoomMutation(roomId);

  const handleDeleteRoom = () => {
    if (window.confirm("Are you sure you want to delete this chat room?")) {
      deleteRoomMutate();
    }
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //  채팅 메시지 생성 뮤테이션
  const { mutate: sendMessageMutate, isPending: isSending } = useMutation({
    mutationFn: async (data: { content?: string; imageUrl?: string }) => {
      const res = await client.post(`/chats/${roomId}/message`, data);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatRoom", roomId] });
      queryClient.invalidateQueries({ queryKey: ["chatRooms"] });

      setInputMessage("");
      setImageUrl("");
      setShowImageInput(false);
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to send message.");
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleSendMessage = (e: React.SubmitEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() && !imageUrl.trim()) return;

    sendMessageMutate({
      content: inputMessage.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
    });
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  //  채팅 메시지 삭제 뮤테이션
  const { mutate: deleteMessageMutate } = useMutation({
    mutationFn: async (messageId: string) => {
      await client.delete(`/chats/message/${messageId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["chatRoom", roomId] });
      queryClient.invalidateQueries({ queryKey: ["chatRooms"] });
    },
    onError: (err: AxiosError<{ message?: string }>) => {
      alert(err.response?.data?.message || "Failed to delete message.");
    },
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleDeleteMessage = (messageId: string) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      deleteMessageMutate(messageId);
    }
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const uploadedUrl = await uploadImage(file);
      setImageUrl(uploadedUrl);
    } catch (error) {
      console.error("Failed to upload image:", error);
      alert("Failed to upload image. Please try again.");
    } finally {
      setIsUploading(false);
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

  if (isError || !room) {
    return (
      <div className="flex min-h-screen flex-col bg-[#111111] text-white">
        <HeaderNavbar />
        <main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 text-center">
          <p className="text-zinc-400 ">Failed to load chat room details.</p>
          <Link
            href="/chats"
            className="flex flex-row gap-2 text-[13px] font-bold text-yellow-300 mt-2 hover:underline"
          >
            ← Back to Chats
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

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-10 ">
        {/* Back Link & Room Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/chats"
              className="mb-5 inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
            >
              ← Back to Chat Rooms
            </Link>
            <h1 className="flex flex-row  gap-2 items-center mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
              <MessageCircleMore /> {room.title}
            </h1>
            <p className="mt-1 text-base text-zinc-400">{room.description}</p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-yellow-300 animate-pulse" />
              <span>{room.participants?.length || 0} online</span>
            </div>
          </div>
        </div>

        {(myProfile?.id === room.hostId || myProfile?.role === "ADMIN") && (
          <div className="-mt-3 flex justify-end items-center gap-2 mb-3">
            <button
              onClick={() => setIsEditModalOpen(true)}
              className="rounded-xl border border-blue-900/60 bg-blue-950/30 px-3 py-1 text-xs font-bold text-blue-400 transition hover:bg-blue-900/40 hover:text-blue-300 cursor-pointer"
            >
              Edit
            </button>
            <button
              onClick={handleDeleteRoom}
              className=" rounded-xl border border-red-900/60 bg-red-950/30 px-3 py-1 text-xs font-bold text-red-400 transition hover:bg-red-900/40 hover:text-red-500 disabled:opacity-50 cursor-pointer"
            >
              Delete
            </button>
          </div>
        )}

        {/* Chat Feed Container */}
        <div className="flex flex-1 flex-col rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-[550px] min-h-[500px]">
            {room.messages?.length === 0 ? (
              <div className="flex flex-col h-full items-center justify-center text-zinc-600 text-[13px] italic pt-55">
                <span>No messages yet.</span>{" "}
                <span>Be the first to start the conversation!</span>
              </div>
            ) : (
              room.messages.map((msg) => {
                const isMyMsg = msg.senderId === myProfile?.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col group ${
                      isMyMsg ? "items-end" : "items-start"
                    }`}
                  >
                    <div className="flex flex-row items-center gap-2 text-xs text-zinc-400">
                      {msg.sender?.avatarUrl ? (
                        <img
                          src={msg.sender.avatarUrl}
                          alt={msg.sender.nickname || "U"}
                          className="h-7 w-7 rounded-full object-cover border border-zinc-800"
                        />
                      ) : (
                        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-yellow-400 border border-zinc-700">
                          {msg.sender?.nickname
                            ? msg.sender?.nickname.charAt(0).toUpperCase()
                            : "U"}
                        </div>
                      )}

                      <span className="font-bold text-white ">
                        {msg.sender?.nickname || "Unknown"}
                      </span>
                    </div>

                    <div
                      className={`flex flex-col gap-1.5 mt-2 ${
                        isMyMsg ? "items-end" : "items-start"
                      }`}
                    >
                      {/* 1. 이미지 영역 (텍스트가 없을 때만 여기에 삭제 버튼 표시) */}
                      {msg.imageUrl && (
                        <div
                          className={`flex items-end gap-1.5 ${
                            isMyMsg ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <img
                            src={msg.imageUrl}
                            alt="chat attachment"
                            className="max-h-30 rounded-xl object-cover"
                          />
                          {!msg.content &&
                            (isMyMsg || myProfile?.role === "ADMIN") && (
                              <button
                                onClick={() => handleDeleteMessage(msg.id)}
                                className="hidden group-hover:flex items-center justify-center  text-zinc-500 hover:text-red-500 transition cursor-pointer"
                                title="Delete message"
                              >
                                <Trash2 size={12} />
                              </button>
                            )}
                        </div>
                      )}

                      {/* 2. 텍스트 말풍선 영역 (말풍선이 존재하면 항상 말풍선 바로 옆에 삭제 버튼 표시) */}
                      {msg.content && (
                        <div
                          className={`flex items-end gap-1.5 ${
                            isMyMsg ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <div
                            className={`max-w-lg rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                              isMyMsg
                                ? "bg-yellow-300 text-black font-medium rounded-br-none"
                                : "border border-zinc-800 bg-zinc-900 text-zinc-200 rounded-bl-none"
                            }`}
                          >
                            <p>{msg.content}</p>
                          </div>

                          {(isMyMsg || myProfile?.role === "ADMIN") && (
                            <button
                              onClick={() => handleDeleteMessage(msg.id)}
                              className="  hidden group-hover:flex items-center justify-center  text-zinc-500 hover:text-red-500 transition cursor-pointer"
                              title="Delete message"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                    <div className="flex items-end text-[11px] text-zinc-500 mt-1">
                      {formatTime(msg.createdAt)}
                    </div>
                  </div>
                );
              })
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="mt-6 flex flex-col gap-2 border-t border-zinc-900 pt-4"
          >
            {showImageInput && (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="Paste image URL here..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="flex-1 rounded-xl border border-zinc-800 bg-black px-4 py-2 text-xs text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setImageUrl("");
                    setShowImageInput(false);
                  }}
                  className="text-xs text-zinc-500 hover:text-white px-2"
                >
                  ✕
                </button>
              </div>
            )}

            <div className="flex items-center gap-3">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleImageUpload}
                accept="image/*"
                className="hidden"
              />

              <button
                type="button"
                onClick={handleFileButtonClick}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer hover:border-yellow-300 hover:bg-yellow-300/10 hover:text-yellow-300 border-zinc-800 bg-black text-zinc-400  hover:text-white"
                title="Upload Image"
              >
                <Image size={18} />
              </button>
              {isUploading && (
                <div className="ms-3 flex flex-col gap-2 ">
                  <p className="mt-3 text-xs text-yellow-400">
                    Uploading image...
                  </p>
                  <div className="ms-8 h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
                </div>
              )}
              {imageUrl && !isUploading && (
                <div className="ms-2  flex items-center gap-3">
                  <img
                    src={imageUrl}
                    alt="Thumbnail preview"
                    className="h-24 w-24 rounded-lg border border-zinc-800 object-contain"
                  />
                </div>
              )}

              <input
                type="text"
                placeholder="Type your message to the room..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
              />
              <button
                type="submit"
                disabled={
                  isSending || (!inputMessage.trim() && !imageUrl.trim())
                }
                className="shrink-0 rounded-xl bg-yellow-300 px-6 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40 cursor-pointer"
              >
                {isSending ? "Sending..." : "Send"}
              </button>
            </div>
          </form>
        </div>
      </main>

      <EditChatRoomModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        roomId={roomId}
        initialTitle={room.title}
        initialDescription={room.description}
      />

      <FooterNavbar />
    </div>
  );
}
