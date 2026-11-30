"use client";

import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getPactDetail } from "@/api/pact/getPactDetail";
import { useSignPactMutation } from "@/hooks/pact/useSignPactMutation";
import { useEffect, useRef, useState } from "react";
import { calculatePercent } from "@/utils/calculatePercent";
import Link from "next/link";
import { useDeletePactMutation } from "@/hooks/pact/useDeletePactMutation";
import { getMyProfile } from "@/api/user/getMyProfile";

export default function PactDetailPage() {
  const router = useRouter();
  const { id: pactId } = useParams<{ id: string }>();
  const [agreePact, setAgreePact] = useState<boolean>(false);

  const hasAlerted = useRef(false);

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
      alert("Please log in to view details.");
    }
  }, [myProfilePending, myProfile, router]);

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const {
    data: pact,
    isPending,
    error,
  } = useQuery({
    queryKey: ["pact", pactId],
    queryFn: () => getPactDetail(pactId),
    enabled: !!pactId,
  });

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: signPactMutate, isPending: signPactPending } =
    useSignPactMutation(pactId);

  const handleSignPact = () => {
    if (!agreePact) {
      alert("Please check the agreement box.");
      return;
    }
    signPactMutate(pactId);
  };

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: deletePactMutate, isPending: deletePactPending } =
    useDeletePactMutation();

  const handleDeletePact = () => {
    if (window.confirm("Are you sure you want to delete this pact?")) {
      deletePactMutate(pactId);
    }
  };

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

  if (error || !pact) {
    return (
      <div className="min-h-screen flex flex-col bg-[#111111] text-white">
        <HeaderNavbar />
        <main className="flex-1 flex flex-col items-center justify-center px-6">
          <h2 className="text-lg font-bold text-white">Failed to load pact</h2>
          <p className="mt-1 text-xs text-zinc-400">
            The pact may not exist or an error occurred.
          </p>
          <button
            type="button"
            onClick={() => router.push("/pacts")}
            className="mt-6 rounded-xl bg-yellow-300 px-6 py-3 text-xs font-extrabold text-black"
          >
            Back to Pacts
          </button>
        </main>
        <FooterNavbar />
      </div>
    );
  }

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-white">
      <HeaderNavbar />

      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-12">
        <div className="mb-8">
          <Link
            href="/pacts"
            className=" inline-flex items-center  gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
          >
            ← Back to Pact Archive
          </Link>
        </div>

        {/* 카테고리 & 목표 */}
        <div className="flex items-center gap-3">
          <span className="rounded bg-zinc-900 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-zinc-400 border border-zinc-800">
            {pact.category}
          </span>
          <span className="text-xs font-semibold text-zinc-500">
            Goal: {pact.goal.toLocaleString()} signatures
          </span>
        </div>

        {/* 타이틀 */}
        <h1 className="mt-4 text-2xl font-extrabold text-white sm:text-4xl">
          {pact.title}
        </h1>

        {myProfile?.role === "ADMIN" && (
          <div className="flex justify-end -mb-5 mr-1">
            <button
              type="button"
              onClick={handleDeletePact}
              disabled={deletePactPending}
              className="rounded-xl border border-red-900/60 bg-red-950/30 px-3 py-1 text-xs font-bold text-red-400 transition hover:bg-red-900/40 hover:text-red-500 disabled:opacity-50 cursor-pointer"
            >
              {deletePactPending ? "Deleting..." : "Delete"}
            </button>
          </div>
        )}

        {/* 스테이트먼트 본문 */}
        <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-yellow-400 mb-3">
            Statement & Terms
          </h3>
          <p className="text-sm leading-relaxed text-zinc-300 sm:text-base whitespace-pre-wrap">
            {pact.statement}
          </p>

          {/* 동의 체크박스 영역 */}
          <div className="mt-10 mb-6  flex items-center justify-center gap-3 border-t border-zinc-900 pt-6">
            <input
              type="checkbox"
              id="agree-checkbox"
              checked={agreePact}
              onChange={(e) => setAgreePact(e.target.checked)}
              className="h-4 w-4 rounded border-zinc-700 bg-zinc-900 text-yellow-300 focus:ring-yellow-300 accent-yellow-300 cursor-pointer"
            />
            <label
              htmlFor="agree-checkbox"
              className="text-sm text-zinc-300 cursor-pointer select-none"
            >
              I fully understand and agree to the terms of this global pact.
            </label>
          </div>

          {/* 서명하기 버튼 영역 */}
          <div className="mt-4 flex items-center justify-center">
            <button
              type="button"
              onClick={handleSignPact}
              disabled={signPactPending}
              className="rounded-xl bg-yellow-300 px-32 py-4 text-base font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
            >
              {signPactPending ? "Signing..." : "Sign this Pact"}
            </button>
          </div>
        </div>

        {/* 최근 서명한 20명 리스트 */}
        <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
          <div className="flex items-center justify-between text-xs font-semibold mb-2">
            <span className="text-yellow-300 font-bold text-sm">
              {pact.signCount.toLocaleString()} Citizens Signed
            </span>
            <span className="text-zinc-500">
              {calculatePercent(pact.signCount, pact.goal)}%{"  "}(
              {pact.signCount} / {pact.goal})
            </span>
          </div>
          <div className="mb-6 h-3 w-full overflow-hidden rounded-full bg-zinc-900">
            <div
              className="h-full bg-yellow-300 transition-all duration-500"
              style={{
                width: `${calculatePercent(pact.signCount, pact.goal)}%`,
              }}
            />
          </div>
          <h3 className="text-sm font-extrabold text-white mb-4">
            Recent Signers
          </h3>

          {pact.recentSigners.length === 0 ? (
            <p className="text-xs text-zinc-500">
              No signatures yet. Be the first to sign!
            </p>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {pact.recentSigners.map((signer) => (
                <div
                  key={signer.signId}
                  className="flex items-center gap-3 rounded-xl border border-zinc-900 bg-zinc-900/50 p-3"
                >
                  <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-zinc-800 border border-zinc-700">
                    {signer.avatarUrl ? (
                      <img
                        src={signer.avatarUrl}
                        alt={signer.nickname}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs font-bold text-yellow-300">
                        {signer.nickname.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-white truncate">
                      {signer.nickname}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {signer.country || "Global Citizen"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <FooterNavbar />
    </div>
  );
}
