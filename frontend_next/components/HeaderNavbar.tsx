"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getAccessToken, removeAccessToken } from "@/api/token";
import { UserProfile } from "@/types/user/UserProfile";
import { getMyProfile } from "@/api/user/getMyProfile";

export default function HeaderNavbar() {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [hasToken, setHasToken] = useState<boolean | null>(null);
  const pathname = usePathname();

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: myProfile,
    isLoading,
    isError,
  } = useQuery<UserProfile>({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    enabled: hasToken === true,
    retry: false,
  });

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (!myProfile) return;

    const allowedPaths = ["/agreement", "/terms", "/privacy"];
    if (allowedPaths.includes(pathname)) return;

    if (!myProfile.termsAgreedAt || !myProfile.privacyAgreedAt) {
      router.replace("/agreement");
    }
  }, [myProfile, pathname, router]);

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    getAccessToken().then((token) => {
      setHasToken(!!token);
    });
  }, []);

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (hasToken === true && !isLoading && (isError || !myProfile)) {
      removeAccessToken().then(() => {
        setHasToken(false);
        router.replace("/login");
      });
    }
  }, [hasToken, isLoading, isError, myProfile, router]);

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const handleLogout = async () => {
    if (typeof window !== "undefined") {
      await removeAccessToken();
      window.location.href = "/login";
    }
    await removeAccessToken();
  };

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <header className="sticky top-0 z-50 border-b border-zinc-800 bg-black/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="inline-block h-3.5 w-3.5 bg-yellow-300" />
          <span className="text-xl font-extrabold tracking-tight text-white">
            Catastroph<span className="text-yellow-300">AI</span>
          </span>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden items-center gap-8 text-sm font-semibold text-zinc-400 sm:flex">
          <Link href="/pacts" className="transition hover:text-yellow-300">
            Pacts
          </Link>
          <Link href="/incidents" className="transition hover:text-yellow-300">
            Incidents
          </Link>
          <Link href="/forum" className="transition hover:text-yellow-300">
            Forum
          </Link>
          <Link href="/chats" className="transition hover:text-yellow-300">
            Live Chat
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {hasToken === null || (hasToken && isLoading) ? (
            <div className="h-8 w-20 animate-pulse rounded-full bg-zinc-800" />
          ) : myProfile ? (
            <div className="relative">
              <button
                onClick={() => setIsDropdownOpen((prev) => !prev)}
                className="cursor-pointer flex items-center gap-2.5 rounded-full border-2 border-zinc-900 bg-zinc-900 px-2 py-1.5 transition hover:border-yellow-500 "
              >
                {myProfile?.avatarUrl ? (
                  <img
                    src={myProfile.avatarUrl}
                    alt={myProfile.nickname}
                    className="h-10 w-10 rounded-full object-cover border border-zinc-800"
                  />
                ) : (
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-yellow-300 text-md font-semibold text-black shadow-inner">
                    {myProfile.nickname.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="text-[13px] font-bold text-zinc-200">
                  {myProfile.nickname}
                </span>
              </button>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-30 rounded-xl border border-zinc-800 bg-zinc-950 p-1.5 shadow-2xl">
                  <button
                    onClick={handleLogout}
                    className="cursor-pointer  w-full rounded-lg px-3 py-2 text-center text-sm font-bold text-red-400 transition hover:bg-zinc-900"
                  >
                    Log out
                  </button>
                  <div className="h-0.5 bg-zinc-900 mx-2 my-1"></div>
                  <button
                    onClick={() => router.push("/myprofile")}
                    className="cursor-pointer  w-full rounded-lg px-3 py-2 text-center text-sm font-bold text-white transition hover:bg-zinc-900"
                  >
                    My profile
                  </button>

                  {myProfile.role === "ADMIN" && (
                    <>
                      <div className="h-0.5 bg-zinc-900 mx-2 my-1"></div>
                      <button
                        onClick={() => router.push("/dashboard")}
                        className="cursor-pointer  w-full rounded-lg px-3 py-2 text-center text-sm font-bold text-white transition hover:bg-zinc-900"
                      >
                        Dashboard
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-md px-3.5 py-2 text-sm font-semibold text-zinc-300 transition hover:text-white"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="rounded-md bg-yellow-300 px-4 py-2 text-sm font-bold text-black transition hover:bg-yellow-400"
              >
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
