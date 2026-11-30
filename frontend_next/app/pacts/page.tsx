"use client";

import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { useRouter } from "next/navigation";
import { UserProfile } from "@/types/user/UserProfile";
import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/api/user/getMyProfile";
import { getPacts } from "@/api/pact/getPacts";
import { PactItem } from "@/types/pact/PactItem";
import { useEffect, useState } from "react";
import { getAccessToken } from "@/api/token";

export default function PactsPage() {
  const router = useRouter();
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  useEffect(() => {
    getAccessToken().then((token) => {
      setHasToken(!!token);
    });
  }, []);

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { data: myProfile } = useQuery<UserProfile>({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    retry: false,
    enabled: hasToken === true,
  });

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { data: pacts, isPending } = useQuery<PactItem[]>({
    queryKey: ["pacts"],
    queryFn: getPacts,
  });

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  if (isPending) {
    return (
      <div className="min-h-screen flex flex-col bg-[#111111] text-white">
        <HeaderNavbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
        </main>
        <FooterNavbar />
      </div>
    );
  }

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      {/* Main Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-6 py-12">
        <div className="mb-12 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded bg-yellow-300/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-yellow-300">
              <span className="h-2 w-2  bg-yellow-300" />
              Global Agreements
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">
              AI Safety Pacts
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Stand united with citizens worldwide. Sign public pacts to demand
              strict accountability and prevent catastrophic AI failures.
            </p>
          </div>

          {myProfile?.role === "ADMIN" && (
            <Link
              href="/pacts/new"
              className="inline-flex items-center justify-center rounded-lg bg-yellow-300 px-6 py-3.5 text-base font-extrabold text-black transition hover:bg-yellow-400"
            >
              + New Pact
            </Link>
          )}
        </div>

        {/* Pacts Grid */}
        <div className="grid gap-6">
          {!pacts || pacts.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950 p-20 my-5 text-center">
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 border border-zinc-800 text-yellow-300 font-bold text-lg">
                ⚖️
              </div>
              <h3 className="text-lg font-extrabold text-white">
                No active global pacts yet
              </h3>
              <p className="mt-1 max-w-sm text-xs text-zinc-400">
                Be the first to draft and propose a global agreement against
                harmful AI deployment.
              </p>
            </div>
          ) : (
            pacts.map((pact) => {
              const progress = Math.min(
                Math.round((pact?.signCount / pact?.goal) * 100),
                100,
              );

              return (
                <div
                  key={pact.id}
                  className="flex flex-col justify-between gap-6 rounded-2xl border border-zinc-800 bg-zinc-950 p-8 transition hover:border-yellow-300/50 md:flex-row md:items-center"
                >
                  <div className="max-w-3xl">
                    <div className="flex items-center gap-3">
                      <span className="rounded bg-zinc-900 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-zinc-400 border border-zinc-800">
                        {pact.category}
                      </span>
                      <span className="text-xs font-semibold text-zinc-500">
                        Goal: {pact.goal.toLocaleString()} signatures
                      </span>
                    </div>

                    <h2 className="mt-3 text-xl font-extrabold text-white sm:text-2xl line-clamp-1">
                      {pact.title}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base line-clamp-2">
                      {pact?.statement}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-6 max-w-xl">
                      <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                        <span className="text-yellow-300">
                          {pact.signCount.toLocaleString()} Citizens Signed
                        </span>
                        <span className="text-zinc-500">{progress}%</span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-zinc-900">
                        <div
                          className="h-full bg-yellow-300 transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Sign Action Button */}
                  <div className="shrink-0">
                    <button
                      type="button"
                      onClick={() => router.push(`/pacts/${pact.id}`)}
                      className="cursor-pointer w-full rounded-xl px-7 py-4 text-sm font-extrabold transition md:w-auto bg-yellow-300 text-black hover:bg-yellow-400 disabled:opacity-50"
                    >
                      View details
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
      <FooterNavbar />
    </div>
  );
}
