// app/chats/page.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { useRouter } from "next/navigation";

interface ChatRoom {
  id: string;
  title: string;
  description: string;
  activeUsersCount: number;
  lastMessage: {
    sender: string;
    text: string;
    time: string;
  };
  isJoined?: boolean;
}

const MOCK_CHAT_ROOMS: ChatRoom[] = [
  {
    id: "room-001",
    title: "Global Emergency Response & Verification",
    description:
      "Rapid-response channel for verifying breaking AI safety violations, deepfake scams, and critical infrastructure interference.",
    activeUsersCount: 342,
    lastMessage: {
      sender: "AeroSafetyBerlin",
      text: "Has anyone confirmed the source of the navigation override logs in Frankfurt?",
      time: "2m ago",
    },
    isJoined: true,
  },
  {
    id: "room-002",
    title: "AI Moratorium Legislative Strategy",
    description:
      "Coordinating global lobbying efforts, town hall scheduling, and legal petitions for the upcoming mandatory safety audit acts.",
    activeUsersCount: 189,
    lastMessage: {
      sender: "LexHumanis",
      text: "Drafting the final clause on executive criminal liability now.",
      time: "14m ago",
    },
    isJoined: false,
  },
  {
    id: "room-003",
    title: "Open-Source Local Defense Tactics",
    description:
      "Discussing local weight sandboxing, pipeline firewalls, and cryptographic provenance verification tools for indie devs.",
    activeUsersCount: 256,
    lastMessage: {
      sender: "CodeGuardian",
      text: "We pushed a new middleware patch to GitHub for testing.",
      time: "45m ago",
    },
    isJoined: false,
  },
  {
    id: "room-004",
    title: "APAC Regional Action Network",
    description:
      "Regional communication channel for advocates and citizens across East Asia and Oceania.",
    activeUsersCount: 98,
    lastMessage: {
      sender: "SeoulCitizen",
      text: "주말 오프라인 모임 장소 공지 확인 부탁드립니다!",
      time: "3h ago",
    },
    isJoined: true,
  },
];

export default function ChatsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<ChatRoom[]>(MOCK_CHAT_ROOMS);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredRooms = useMemo(() => {
    return rooms.filter(
      (room) =>
        room.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        room.description.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [rooms, searchQuery]);

  const toggleJoinRoom = (roomId: string) => {
    setRooms((prev) =>
      prev.map((room) =>
        room.id === roomId
          ? {
              ...room,
              isJoined: !room.isJoined,
              activeUsersCount: room.isJoined
                ? room.activeUsersCount - 1
                : room.activeUsersCount + 1,
            }
          : room,
      ),
    );
  };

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
              + Create Room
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
        {filteredRooms.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-12 text-center">
            <p className="text-base font-bold text-white">No rooms found.</p>
            <p className="mt-1 text-sm text-zinc-500">
              Try a different keyword or create a new room.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredRooms.map((room) => (
              <div
                key={room.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-7 transition hover:border-yellow-300/60"
              >
                <div>
                  {/* Active Users Badge */}
                  <div className="flex items-center justify-between">
                    <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-black px-3 py-1 text-xs font-semibold text-zinc-300">
                      <span className="h-2 w-2 rounded-full bg-yellow-300" />
                      <span>{room.activeUsersCount} online</span>
                    </div>
                    {room.isJoined && (
                      <span className="text-[11px] font-bold uppercase tracking-wider text-yellow-300">
                        Joined
                      </span>
                    )}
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

                  {/* Last Message Preview Box */}
                  <div className="mt-5 rounded-xl border border-zinc-900 bg-black p-3.5 text-xs">
                    <div className="mb-1 flex items-center justify-between text-zinc-500">
                      <span className="font-bold text-zinc-300">
                        {room.lastMessage.sender}
                      </span>
                      <span>{room.lastMessage.time}</span>
                    </div>
                    <p className="truncate text-zinc-400">
                      {room.lastMessage.text}
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 flex items-center justify-between border-t border-zinc-900 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      if (room.isJoined) {
                        toggleJoinRoom(room.id);
                      } else {
                        toggleJoinRoom(room.id);
                        router.push(`/chats/${room.id}`);
                      }
                    }}
                    className={`rounded-lg px-4 py-2 text-xs font-bold transition ${
                      room.isJoined
                        ? "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-red-500 hover:text-red-400"
                        : "border border-zinc-800 bg-black text-white hover:border-yellow-300 hover:text-yellow-300"
                    }`}
                  >
                    {room.isJoined ? "Leave Room" : "Join Room"}
                  </button>

                  <Link
                    href={`/chats/${room.id}`}
                    className={`rounded-lg px-5 py-2.5 text-xs font-extrabold transition ${
                      room.isJoined
                        ? "bg-yellow-300 text-black hover:bg-yellow-400"
                        : "pointer-events-none bg-zinc-900 text-zinc-600 opacity-50"
                    }`}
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
