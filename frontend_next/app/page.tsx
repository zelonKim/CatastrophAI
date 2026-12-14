"use client";

import { getIncidents } from "@/api/incident/getIncidents";
import { getPacts } from "@/api/pact/getPacts";
import { getAccessToken, removeAccessToken } from "@/api/token";
import { getMyProfile } from "@/api/user/getMyProfile";
import FooterNavbar from "@/components/FooterNavbar";
import HeaderNavbar from "@/components/HeaderNavbar";
import { IncidentItem } from "@/types/incident/IncidentItem";
import { UserProfile } from "@/types/user/UserProfile";
import { calculatePercent } from "@/utils/calculatePercent";
import { formatDateTime } from "@/utils/formatDateTime";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [showDeactivatedModal, setShowDeactivatedModal] = useState(false);
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { data: latestPact, isPending: pactPending } = useQuery({
    queryKey: ["pacts"],
    queryFn: getPacts,
    select: (data) => data?.[0],
  });

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { data: incidents = [], isPending: incidentsPending } = useQuery<
    IncidentItem[]
  >({
    queryKey: ["incidents"],
    queryFn: getIncidents,
  });

  const recentValidIncidents = incidents
    .filter((item) => item.status === "VERIFIED" || item.status === "PENDING")
    .slice(0, 3);

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    getAccessToken().then((token) => {
      setHasToken(!!token);
    });
  }, []);

  const { data: myProfile } = useQuery<UserProfile>({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    enabled: hasToken === true,
  });

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (myProfile?.deactivated) {
      setShowDeactivatedModal(true);
    }
  }, [myProfile]);

  const handleConfirmDeactivated = () => {
    removeAccessToken();
    window.location.href = "/login";
  };

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main>
        {/* 2. Hero Section */}
        <section className="border-b border-zinc-800 px-6 py-20 md:py-28">
          <div className="mx-auto max-w-4xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded  bg-yellow-300/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-yellow-300">
              <span className="h-2.5 w-2.5   bg-yellow-300" />
              Global Citizen Action Network
            </div>

            <h1 className="flex flex-col gap-2 items-center justify-center text-4xl font-black tracking-tight text-white sm:text-6xl md:leading-[1.1]">
              A community to prevent <br></br>
              <span className="bg-yellow-300 px-2 text-black ">
                AI catastrophe
              </span>
            </h1>

            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg ">
              Document real-world AI harms, sign binding public pacts, and unite
              with citizens worldwide to demand human-first accountability
              before it is too late.
            </p>

            {/* Primary Call-To-Action Buttons */}
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/pacts"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-yellow-300 px-7 py-4 text-base font-extrabold text-black transition hover:bg-yellow-400 sm:w-auto"
              >
                Sign the Pacts
                <svg
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                  />
                </svg>
              </Link>

              <Link
                href="/incidents/new"
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-zinc-700 bg-zinc-950 px-7 py-4 text-base font-bold text-white transition hover:border-yellow-300 hover:text-yellow-300 sm:w-auto"
              >
                Report an AI Incidents
              </Link>
            </div>
          </div>
        </section>

        {/* 3. Featured Pact Banner (서명 유도 핵심 섹션) */}
        <section className="border-b border-zinc-800 bg-zinc-950 px-6 py-16">
          <div className="mx-auto max-w-5xl rounded-2xl border border-yellow-300/40 bg-black p-8 md:p-10">
            <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
              <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
                {pactPending ? (
                  <div className="flex flex-col items-center justify-center py-16">
                    <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
                    <p className="mt-4 text-xs font-semibold text-zinc-500">
                      Loading latest pact...
                    </p>
                  </div>
                ) : !latestPact ? (
                  /* 💡 팩트 데이터가 없을 때 (Empty State) */
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-yellow-300">
                      ⚖️
                    </div>
                    <h3 className="mt-4 text-lg font-extrabold text-white">
                      No Active Pacts Found
                    </h3>
                    <p className="mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
                      There are currently no active AI safety agreements
                      registered. Be the first to initiate a new global pact.
                    </p>
                  </div>
                ) : (
                  /* 데이터 로딩 완료 후 기존 팩트 컨텐츠 영역 */
                  <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
                    <div className="max-w-2xl">
                      <span className="inline-block rounded bg-yellow-300 px-2.5 py-1 text-xs font-black uppercase tracking-wider text-black">
                        Latest Pact
                      </span>

                      <h2 className="mt-4 text-2xl font-extrabold text-white sm:text-3xl line-clamp-2">
                        {latestPact.title}
                      </h2>
                      <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base line-clamp-4 md:line-clamp-3">
                        {latestPact.statement}
                      </p>

                      {/* Signature Progress Bar */}
                      <div className="mt-6">
                        <div className="mb-2 flex items-end justify-between text-sm">
                          <span className="font-bold text-yellow-300">
                            {latestPact.signCount.toLocaleString()} Citizens
                            Signed
                          </span>
                          <span className="text-zinc-500">
                            Goal: {latestPact.goal.toLocaleString()} (
                            {calculatePercent(
                              latestPact.signCount,
                              latestPact.goal,
                            )}
                            %)
                          </span>
                        </div>
                        <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-900">
                          <div
                            className="h-full bg-yellow-300 transition-all duration-500"
                            style={{
                              width: `${calculatePercent(latestPact.signCount, latestPact.goal)}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* View details 버튼을 데이터가 존재할 때만 내부로 이동하여 노출 */}
                    <div className="shrink-0">
                      <Link
                        href={`/pacts/${latestPact.id}`}
                        className="inline-flex w-full items-center justify-center rounded-xl bg-yellow-300 px-8 py-4 text-base font-extrabold text-black transition hover:bg-yellow-400 lg:w-auto"
                      >
                        View details
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Recent AI Incidents Feed (사건·사고 제보) */}
        <section className="border-b border-zinc-800 px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-yellow-300">
                  Public Archive
                </p>
                <h2 className="mt-1 text-3xl font-extrabold text-white">
                  Recent AI Incidents
                </h2>
              </div>
              <Link
                href="/incidents"
                className="text-sm font-bold text-yellow-300 hover:underline"
              >
                View All Incidents →
              </Link>
            </div>

            {incidentsPending ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
                <p className="mt-4 text-xs font-semibold text-zinc-500">
                  Loading incidents...
                </p>
              </div>
            ) : recentValidIncidents.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-900 text-yellow-300">
                  📑
                </div>
                <h3 className="mt-4 text-lg font-extrabold text-white">
                  No Valid AI Incidents
                </h3>
                <p className="mt-2 max-w-sm text-xs leading-relaxed text-zinc-400">
                  There are currently no valid AI incidents registered.{" "}
                  <br></br>Be the first to initiate a new incident report.
                </p>
              </div>
            ) : (
              <div
                className={`grid gap-6 ${
                  recentValidIncidents.length === 1
                    ? "md:grid-cols-1"
                    : recentValidIncidents.length === 2
                      ? "md:grid-cols-2"
                      : "md:grid-cols-3"
                }`}
              >
                {recentValidIncidents.map((incident) => (
                  <article
                    key={incident.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-yellow-300/60"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold tracking-wider text-zinc-400">
                          {incident.category}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[11px] font-extrabold ${
                            incident.status === "VERIFIED"
                              ? "bg-yellow-400 text-black"
                              : "border border-zinc-700 bg-zinc-900 text-zinc-400"
                          }`}
                        >
                          {incident.status}
                        </span>
                      </div>

                      <h3 className="mt-4 text-lg font-bold leading-snug text-white line-clamp-3">
                        <Link
                          href={`/incidents/${incident.id}`}
                          className="hover:text-yellow-300"
                        >
                          {incident.title}
                        </Link>
                      </h3>

                      <p className="mt-2.5 text-sm leading-relaxed text-zinc-400 line-clamp-5">
                        {incident.summary}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between border-t border-zinc-900 pt-4 text-xs text-zinc-500">
                      <span>
                        Reported on {formatDateTime(incident.createdAt)}
                      </span>
                      <Link
                        href={`/incidents/${incident.id}`}
                        className="font-semibold text-zinc-300 hover:text-yellow-300"
                      >
                        View details →
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 5. Core Pillars (커뮤니티 & 실시간 채팅 유도) */}
        <section className="px-6 py-20">
          <div className="mx-auto max-w-6xl">
            <div className="grid gap-8 md:grid-cols-2">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-300 font-black text-black">
                  01
                </div>
                <h3 className="text-2xl font-extrabold text-white">
                  Open Citizen Forum
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  Discuss policy proposals, share local organizing strategies,
                  and analyze emerging AI risks with members across the globe.
                </p>
                <Link
                  href="/forum"
                  className="mt-6 inline-block text-sm font-bold text-yellow-300 hover:underline"
                >
                  Enter Forum →
                </Link>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
                <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-300 font-black text-black">
                  02
                </div>
                <h3 className="text-2xl font-extrabold text-white">
                  Real-Time Live Chat
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-zinc-400 sm:text-base">
                  Join live topic chat rooms to coordinate rapid responses,
                  verify breaking incidents, and connect directly with fellow
                  advocates.
                </p>
                <Link
                  href="/chats"
                  className="mt-6 inline-block text-sm font-bold text-yellow-300 hover:underline"
                >
                  Join Live Chat →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {showDeactivatedModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-950 p-6 shadow-2xl">
              <div className="inline-flex items-center gap-2 rounded border border-rose-500/40 bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-rose-400">
                Account Restricted
              </div>
              <h3 className="mt-3 text-lg font-bold text-white">
                🚫 Your account has been deactivated
              </h3>
              <p className="mt-2 text-sm text-zinc-400">
                Your account has been deactivated by an administrator. <br />
                If you would like to submit an appeal, please contact us at{" "}
                <a
                  href="mailto:ksz18601@gmail.com"
                  className="underline text-zinc-300 hover:text-yellow-300"
                >
                  ksz18601@gmail.com
                </a>
              </p>
              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={handleConfirmDeactivated}
                  className="cursor-pointer rounded-lg bg-yellow-400 px-4 py-2 text-sm font-semibold text-black hover:bg-yellow-300 transition"
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <FooterNavbar />
    </div>
  );
}
