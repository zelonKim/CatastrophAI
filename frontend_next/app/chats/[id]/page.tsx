"use client";

import { useState, useRef, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { client } from "@/api/client";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { AxiosError } from "axios";
import { Image, MessageCircleMore, Send, Trash2 } from "lucide-react";
import { ChatRoomDetail } from "@/types/chats/ChatRoomDetail";
import { formatTime } from "@/utils/formatTime";
import { getMyProfile } from "@/api/user/getMyProfile";
import { UserProfile } from "@/types/user/UserProfile";
import EditChatRoomModal from "@/components/EditChatRoomModal";
import { getChatRoomDetail } from "@/api/chats/getChatRoomDetail";
import { useDeleteChatRoomMutation } from "@/hooks/chats/useDeleteChatRoomMutation";
import { uploadImage } from "@/api/common/uploadImage";
import { io } from "socket.io-client";
import { ChatMessage } from "@/types/chats/ChatMessage";
import { useSendMessageMutation } from "@/hooks/chats/useSendMessageMutation";
import { SendMessageDto } from "@/types/chats/SendMessageDto";
import { useDeleteMessageMutation } from "@/hooks/chats/useDeleteMessageMutation";

export default function ChatRoomDetailPage() {
  const router = useRouter();
  const { id: roomId } = useParams<{ id: string }>();
  const queryClient = useQueryClient();

  const [inputMessage, setInputMessage] = useState<string>("");
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isUploading, setIsUploading] = useState(false);
  const [showImageInput, setShowImageInput] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [participantsCount, setParticipantsCount] = useState<number>(0);
  const [hasScrolledInitial, setHasScrolledInitial] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hasAlerted = useRef(false);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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
      alert("Please log in to enter chat room.");
    }
  }, [myProfilePending, myProfile, router]);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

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

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_API_URL);

    //  채팅방 입장 시 이벤트 전송
    socket.emit("join_room", { roomId });

    socket.on("room_users_count", ({ count }: { count: number }) => {
      setParticipantsCount(count);
    });

    socket.on("new_message", (newMessage: ChatMessage) => {
      queryClient.setQueryData<ChatRoomDetail>(
        ["chatRoom", roomId],
        (oldData) => {
          if (!oldData) return oldData;

          if (oldData.messages.some((m) => m.id === newMessage.id)) {
            return oldData;
          }

          if (newMessage.senderId === myProfile?.id) {
            const tempIndex = oldData.messages.findIndex((m) =>
              m.id.startsWith("temp-"),
            );

            if (tempIndex !== -1) {
              const updatedMessages = [...oldData.messages];
              updatedMessages[tempIndex] = newMessage;
              return {
                ...oldData,
                messages: updatedMessages,
              };
            }
          }

          return {
            ...oldData,
            messages: [...oldData.messages, newMessage],
          };
        },
      );
    });

    socket.on("delete_message", ({ messageId }: { messageId: string }) => {
      queryClient.setQueryData(
        ["chatRoom", roomId],
        (oldData: ChatRoomDetail | undefined) => {
          if (!oldData) return oldData;
          return {
            ...oldData,
            messages: oldData.messages.filter(
              (msg: ChatMessage) => msg.id !== messageId,
            ),
          };
        },
      );
    });

    // 채팅방 퇴장시 이벤트 전송
    return () => {
      socket.emit("leave_room", { roomId });
      socket.disconnect();
    };
  }, [roomId, queryClient, myProfile?.id]);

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

  const messageCount = room?.messages?.length ?? 0;

  const scrollToBottom = (behavior: ScrollBehavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  useEffect(() => {
    if (messageCount > 0 && !hasScrolledInitial) {
      scrollToBottom("auto");
      setHasScrolledInitial(true);
    }
  }, [messageCount, hasScrolledInitial]);

  useEffect(() => {
    if (hasScrolledInitial && messageCount > 0) {
      scrollToBottom("smooth");
    }
  }, [messageCount, hasScrolledInitial]);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deleteRoomMutate } = useDeleteChatRoomMutation(roomId);

  const handleDeleteRoom = () => {
    if (window.confirm("Are you sure you want to delete this chat room?")) {
      deleteRoomMutate();
    }
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: sendMessageMutate, isPending: sendMessagePending } =
    useSendMessageMutation({
      roomId,
      myProfile,
    });

  const handleSendMessage = (e: React.SubmitEvent) => {
    e.preventDefault();

    if (!inputMessage.trim() && !imageUrl.trim()) return;

    const sendMessagePayload: SendMessageDto = {
      content: inputMessage.trim() || undefined,
      imageUrl: imageUrl.trim() || undefined,
    };

    sendMessageMutate(sendMessagePayload);

    setInputMessage("");
    setImageUrl("");
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deleteMessageMutate } = useDeleteMessageMutation({
    roomId,
  });

  const handleDeleteMessage = (messageId: string) => {
    if (window.confirm("Are you sure you want to delete this message?")) {
      deleteMessageMutate(messageId);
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
              <MessageCircleMore className="text-yellow-300" /> {room.title}
            </h1>
            <p className="mt-1 text-base text-zinc-400">{room.description}</p>
          </div>

          <div className="flex shrink-0 items-center gap-3 justify-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/40 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-yellow-400">
              <span className="h-2 w-2 rounded-full bg-yellow-300  animate-pulse" />
              <span>{participantsCount || 0} online</span>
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
        <div className="flex flex-1 flex-col rounded-2xl border border-yellow-300/40 bg-zinc-900 p-6">
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-[550px] min-h-[500px] scrollbar-none">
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
                    className={`flex flex-col group  ${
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

                      {msg.content && (
                        <div
                          className={`flex items-end gap-1.5 ${
                            isMyMsg ? "flex-row-reverse" : "flex-row"
                          }`}
                        >
                          <div
                            className={`max-w-lg rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                              isMyMsg
                                ? "bg-yellow-300 text-black font-medium rounded-br-none max-w-sm"
                                : "border border-zinc-700 bg-zinc-800 text-zinc-200 rounded-bl-none  max-w-sm"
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
                    <div className="flex items-end text-[10px] text-zinc-500 mt-1">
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
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer hover:border-yellow-300 hover:bg-yellow-300/10 hover:text-yellow-300 border-zinc-700 bg-black text-zinc-400  hover:text-white"
                title="Upload Image"
              >
                <Image size={18} />
              </button>
              {isUploading && (
                <div className="ms-3 flex flex-col gap-2 ">
                  <p className="mt-3 text-xs text-yellow-400">
                    Uploading image...
                  </p>
                  <div className="ms-8 h-8 w-8 animate-spin rounded-full border-4 border-zinc-700 border-t-yellow-300" />
                </div>
              )}
              {imageUrl && !isUploading && (
                <div className="ms-2  flex items-center gap-3">
                  <img
                    src={imageUrl}
                    alt="Thumbnail preview"
                    className="h-24 w-24 rounded-lg border border-zinc-700 object-contain"
                  />
                </div>
              )}

              <input
                type="text"
                placeholder="Type your message to the room..."
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                className="flex-1 rounded-xl border border-zinc-700 bg-zinc-950 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-yellow-300  hover:border-yellow-300 hover:bg-zinc-800 focus:outline-none"
              />
              <button
                type="submit"
                disabled={
                  sendMessagePending ||
                  (!inputMessage.trim() && !imageUrl.trim())
                }
                className="shrink-0 rounded-xl bg-yellow-300 px-6 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40 cursor-pointer"
              >
                <Send size={18} className="text-zinc-600" />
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
