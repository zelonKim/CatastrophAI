"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { ChatRoom } from "@/types/chats/ChatRoom";
import { useQuery } from "@tanstack/react-query";
import { client } from "@/api/client";
import { formatTime } from "@/utils/formatTime";
import { Image } from "lucide-react";
import { io } from "socket.io-client";
import { getAllChatRooms } from "@/api/chats/getAllChatRooms";

export default function ChatsPage() {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [roomCounts, setRoomCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const socket = io(process.env.NEXT_PUBLIC_API_URL);

    socket.emit("get_all_counts");
    socket.on("connect", () => {
      socket.emit("get_all_counts");
    });

    socket.on("all_rooms_counts", (counts: Record<string, number>) => {
      setRoomCounts(counts);
    });

    return () => {
      socket.off("connect");
      socket.off("all_rooms_counts");
      socket.disconnect();
    };
  }, []);

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: rooms,
    isPending,
    isError,
  } = useQuery<ChatRoom[]>({
    queryKey: ["chatRooms"],
    queryFn: getAllChatRooms,
  });

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const filteredRooms = useMemo(() => {
    return rooms?.filter(
      (room) =>
        room.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.description.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [rooms, searchQuery]);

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

  if (isError) {
    return (
      <div className="flex min-h-screen flex-col bg-[#111111] text-white">
        <HeaderNavbar />
        <main className="mx-auto flex flex-1 flex-col items-center justify-center px-6 text-center">
          <h1 className="text-base  text-zinc-500">Fail to load Chat Room</h1>
          <Link
            href="/chats"
            className="flex flex-row gap-2 text-[13px] font-bold text-yellow-300 mt-2 hover:underline "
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
    <div className="min-h-screen bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto max-w-6xl px-6 py-16">
        {/* Header Section */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-zinc-800 pb-10 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded bg-yellow-300/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-yellow-300">
              <span className="h-2 w-2  bg-yellow-300" />
              Global Discussion
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">
              Real-Time Live Chat
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Join active chat channels to coordinate rapid responses, verify
              breaking incidents in real time, and connect directly with global
              advocates.
            </p>
          </div>

          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
            <Link
              href="/chats/new"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-yellow-300 px-5 py-3 text-sm font-extrabold text-black transition hover:bg-yellow-400"
            >
              + New Chat Room
            </Link>
          </div>
        </div>

        {/* Search Input */}
        <div className="mb-8 max-w-md">
          <div className="relative">
            <input
              type="text"
              placeholder="Search action rooms..."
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
        </div>

        {/* Chat Rooms Grid */}
        {filteredRooms?.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 p-12 text-center">
            <div className=" mb-2 flex justify-center items-center h-12 w-12 rounded-full bg-zinc-900 border border-zinc-800 text-yellow-300 font-bold text-lg">
              💬
            </div>
            <p className="text-base font-bold text-white">
              No Chat Rooms found
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Try a different keyword or create a new room.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredRooms?.map((room) => (
              <div
                key={room.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-7 transition hover:border-yellow-300/60"
              >
                <div>
                  {/* Active Users Badge */}
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full border border-yellow-300/40 bg-zinc-900 px-2.5 py-1 text-xs font-semibold text-yellow-400">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-300" />
                      <span>{roomCounts[room.id] ?? 0} online</span>
                    </div>
                  </div>

                  {/* Room Title & Description */}
                  <h2 className="mt-4 text-xl font-extrabold leading-snug text-white">
                    <Link
                      href={`/chats/${room.id}`}
                      className="transition hover:text-yellow-300"
                    >
                      {room.title}
                    </Link>
                  </h2>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {room.description}
                  </p>

                  <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-900 p-3.5 text-[13px]">
                    {room.lastMessage ? (
                      <>
                        <div className="mb-1 flex items-center justify-between text-zinc-500">
                          <div className="flex flex-row gap-2 items-center">
                            {room.lastMessage?.avatarUrl ? (
                              <img
                                src={room.lastMessage.avatarUrl}
                                alt={room.lastMessage.sender || "U"}
                                className="h-7 w-7 rounded-full object-cover border border-zinc-800"
                              />
                            ) : (
                              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold text-yellow-400 border border-zinc-700">
                                {room.lastMessage?.sender
                                  ? room.lastMessage?.sender
                                      .charAt(0)
                                      .toUpperCase()
                                  : "U"}
                              </div>
                            )}

                            <span className="font-bold text-zinc-300">
                              {room.lastMessage.sender}
                            </span>
                          </div>

                          <span className="text-[11px]">
                            {room.lastMessage?.time
                              ? formatTime(room.lastMessage.time)
                              : ""}
                          </span>
                        </div>
                        <div className="flex flex-row gap-1 items-center ms-1">
                          {room.lastMessage.image && (
                            <p className="truncate text-zinc-400 ms-1">
                              <Image size={15} />
                            </p>
                          )}
                          <p className="truncate text-zinc-400 ms-1">
                            {room.lastMessage.text}
                          </p>
                        </div>
                      </>
                    ) : (
                      <div className="flex h-[36px] items-center justify-center text-zinc-500 italic">
                        No messages yet
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-end border-t border-zinc-900 pt-3">
                  {/* 우측: 입장 버튼 */}
                  <Link
                    href={`/chats/${room.id}`}
                    className="rounded-lg px-5 py-2.5 text-xs font-extrabold transition bg-yellow-300 text-black hover:bg-yellow-400"
                  >
                    Enter Chat →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
      <FooterNavbar />
    </div>
  );
}
