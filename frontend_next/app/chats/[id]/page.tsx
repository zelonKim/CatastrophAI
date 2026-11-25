// app/chats/[id]/page.tsx
"use client";

import { useState, use, useRef, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

interface ChatMessage {
  id: string;
  sender: {
    nickname: string;
    country: string;
  };
  content: string;
  timestamp: string;
  isMyMessage?: boolean;
}

interface ChatRoomDetail {
  id: string;
  title: string;
  description: string;
  activeUsersCount: number;
  messages: ChatMessage[];
}

const MOCK_CHAT_DETAIL: ChatRoomDetail = {
  id: "room-001",
  title: "Global Emergency Response & Verification",
  description:
    "Rapid-response channel for verifying breaking AI safety violations, deepfake scams, and critical infrastructure interference.",
  activeUsersCount: 342,
  messages: [
    {
      id: "msg-1",
      sender: { nickname: "AeroSafetyBerlin", country: "DE" },
      content:
        "Has anyone confirmed the source of the navigation override logs in Frankfurt?",
      timestamp: "14:20",
      isMyMessage: false,
    },
    {
      id: "msg-2",
      sender: { nickname: "LexHumanis", country: "US" },
      content:
        "Checking the cryptographic hash dump right now. It looks like an unwatermarked 70B model output.",
      timestamp: "14:22",
      isMyMessage: false,
    },
    {
      id: "msg-3",
      sender: { nickname: "You", country: "KR" },
      content: "공조 시스템 로그 백업 완료했습니다. 필요하신 분 말씀해 주세요.",
      timestamp: "14:25",
      isMyMessage: true,
    },
  ],
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ChatRoomDetailPage({ params }: PageProps) {
  const { id } = use(params);

  const [room, setRoom] = useState<ChatRoomDetail>(MOCK_CHAT_DETAIL);
  const [inputMessage, setInputMessage] = useState<string>("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 메시지 추가될 때마다 스크롤을 하단으로 이동
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [room.messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const newMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: { nickname: "You", country: "KR" },
      content: inputMessage.trim(),
      timestamp: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      isMyMessage: true,
    };

    setRoom((prev) => ({
      ...prev,
      messages: [...prev.messages, newMsg],
    }));
    setInputMessage("");

    // TODO: Socket.io emit 연동 (예: socket.emit('send_message', { roomId: id, content: ... }))
  };

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 py-10">
        {/* Back Link & Room Header */}
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-zinc-800 pb-6 sm:flex-row sm:items-center">
          <div>
            <Link
              href="/chats"
              className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
            >
              ← Back to Action Rooms
            </Link>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-white sm:text-3xl">
              {room.title}
            </h1>
            <p className="mt-1 text-xs text-zinc-400">{room.description}</p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-950 px-3.5 py-1.5 text-xs font-semibold text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-yellow-300 animate-pulse" />
              <span>{room.activeUsersCount} online</span>
            </div>
          </div>
        </div>

        {/* Chat Feed Container */}
        <div className="flex flex-1 flex-col rounded-2xl border border-zinc-800 bg-zinc-950 p-6">
          {/* Messages Scroll Area */}
          <div className="flex-1 overflow-y-auto space-y-4 pr-2 max-h-[550px] min-h-[400px]">
            {room.messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.isMyMessage ? "items-end" : "items-start"
                }`}
              >
                {!msg.isMyMessage && (
                  <div className="mb-1 flex items-center gap-2 text-xs text-zinc-400">
                    <span className="rounded border border-zinc-800 bg-black px-1.5 py-0.5 font-bold text-zinc-300">
                      {msg.sender.country}
                    </span>
                    <span className="font-bold text-white">
                      {msg.sender.nickname}
                    </span>
                  </div>
                )}

                <div
                  className={`max-w-lg rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.isMyMessage
                      ? "bg-yellow-300 text-black font-medium rounded-br-none"
                      : "border border-zinc-800 bg-black text-zinc-200 rounded-bl-none"
                  }`}
                >
                  <p>{msg.content}</p>
                </div>

                <span className="mt-1 text-[10px] text-zinc-500">
                  {msg.timestamp}
                </span>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          {/* Message Input Form */}
          <form
            onSubmit={handleSendMessage}
            className="mt-6 flex items-center gap-3 border-t border-zinc-900 pt-4"
          >
            <input
              type="text"
              placeholder="Type your message to the room..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              className="flex-1 rounded-xl border border-zinc-800 bg-black px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="shrink-0 rounded-xl bg-yellow-300 px-6 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40"
            >
              Send
            </button>
          </form>
        </div>
      </main>

      <FooterNavbar />
    </div>
  );
}
