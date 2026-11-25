// app/pacts/[id]/page.tsx
"use client";

import { useState, use } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

interface Signatory {
  id: string;
  nickname: string;
  country: string;
  signedAt: string;
}

interface PactDetail {
  id: string;
  title: string;
  category: string;
  description: string;
  fullContent: string;
  signaturesCount: number;
  targetCount: number;
  isSignedByMe: boolean;
  signatories: Signatory[];
}

// 임시 상세 데이터 (실제 연동 시 API로 대체)
const MOCK_PACT_DETAIL: PactDetail = {
  id: "pact-001",
  title: "Global Moratorium on Unregulated Frontier AI Deployment",
  category: "INFRASTRUCTURE & SAFETY",
  description:
    "We demand immediate transparency, mandatory third-party safety audits, and strict legal accountability before deploying autonomous frontier AI systems into critical infrastructure.",
  fullContent: `As frontier artificial intelligence systems scale rapidly toward artificial general intelligence, the absence of enforceable international safety standards poses an existential threat to global critical infrastructure, economic stability, and public security. 

We, the undersigned global citizens, researchers, and advocates, hereby demand that all relevant governing bodies and technology laboratories commit to the following binding measures:

1. Mandatory Pre-Deployment Audits: No autonomous frontier model exceeding compute thresholds of 10^26 FLOP shall be deployed into public or critical infrastructure networks without independent third-party safety verification.
2. Criminal and Civil Liability: Technology lab executives and board members shall be held legally accountable for catastrophic harms resulting from unverified model failures or deliberate safety protocol bypasses.
3. Emergency Kill-Switch Mandate: All commercial-scale foundation models must incorporate verifiable, unalterable emergency shutdown protocols accessible by authorized international oversight consortia.`,
  signaturesCount: 14820,
  targetCount: 50000,
  isSignedByMe: false,
  signatories: [
    {
      id: "sig-1",
      nickname: "LexHumanis",
      country: "US",
      signedAt: "10 minutes ago",
    },
    {
      id: "sig-2",
      nickname: "CodeGuardian",
      country: "DE",
      signedAt: "1 hour ago",
    },
    {
      id: "sig-3",
      nickname: "SeoulCitizen",
      country: "KR",
      signedAt: "3 hours ago",
    },
    {
      id: "sig-4",
      nickname: "AeroSafetyBerlin",
      country: "DE",
      signedAt: "5 hours ago",
    },
  ],
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function PactDetailPage({ params }: PageProps) {
  // Next.js 15 컴파일 타겟 기준 params 언랩
  const { id } = use(params);

  const [pact, setPact] = useState<PactDetail>(MOCK_PACT_DETAIL);
  const [isSigning, setIsSigning] = useState<boolean>(false);

  const handleSignToggle = async () => {
    setIsSigning(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
      const token = localStorage.getItem("accessToken");

      const response = await fetch(`${apiUrl}/pacts/${id}/sign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error("Failed to process signature.");
      }

      // 낙관적 업데이트 적용
      setPact((prev) => {
        const nextSignedState = !prev.isSignedByMe;
        const newSignatory: Signatory = {
          id: `sig-${Date.now()}`,
          nickname: "You",
          country: "KR",
          signedAt: "Just now",
        };

        return {
          ...prev,
          isSignedByMe: nextSignedState,
          signaturesCount: nextSignedState
            ? prev.signaturesCount + 1
            : prev.signaturesCount - 1,
          signatories: nextSignedState
            ? [newSignatory, ...prev.signatories]
            : prev.signatories.filter((s) => s.nickname !== "You"),
        };
      });
    } catch (err) {
      alert("Please log in to sign this pact.");
    } finally {
      setIsSigning(false);
    }
  };

  const progress = Math.min(
    Math.round((pact.signaturesCount / pact.targetCount) * 100),
    100,
  );

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto max-w-4xl flex-1 px-6 py-16 w-full">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/pacts"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
          >
            ← Back to Global Pacts
          </Link>
        </div>

        {/* Header Section */}
        <div>
          <div className="flex items-center gap-3">
            <span className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-bold uppercase tracking-wider text-zinc-300">
              {pact.category}
            </span>
            <span className="text-xs font-semibold text-zinc-500">
              Goal: {pact.targetCount.toLocaleString()} signatures
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
            {pact.title}
          </h1>
          <p className="mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
            {pact.description}
          </p>
        </div>

        {/* Progress & Sign Action Box */}
        <div className="my-10 rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
          <div className="mb-4 flex items-center justify-between text-sm font-extrabold">
            <span className="text-yellow-300">
              {pact.signaturesCount.toLocaleString()} Citizens Signed
            </span>
            <span className="text-zinc-500">{progress}% of Target</span>
          </div>

          <div className="h-3 w-full overflow-hidden rounded-full bg-zinc-900 mb-8">
            <div
              className="h-full bg-yellow-300 transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-bold text-white">
                {pact.isSignedByMe
                  ? "You have successfully signed this pact."
                  : "Add your voice to hold frontier AI labs accountable."}
              </p>
              <p className="text-xs text-zinc-500 mt-0.5">
                Your digital signature is permanently recorded in the global
                archive.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSignToggle}
              disabled={isSigning}
              className={`rounded-xl px-8 py-4 text-sm font-black transition ${
                pact.isSignedByMe
                  ? "border border-zinc-700 bg-zinc-900 text-zinc-300 hover:border-red-500 hover:text-red-400"
                  : "bg-yellow-300 text-black hover:bg-yellow-400"
              } disabled:opacity-50`}
            >
              {isSigning
                ? "Processing..."
                : pact.isSignedByMe
                  ? "Withdraw Signature ✓"
                  : "Sign This Pact Now"}
            </button>
          </div>
        </div>

        {/* Full Agreement Text */}
        <div className="mb-14 rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
          <h2 className="text-lg font-extrabold text-white mb-6">
            Agreement Terms & Manifesto
          </h2>
          <div className="space-y-4 text-sm leading-relaxed text-zinc-400 whitespace-pre-line">
            {pact.fullContent}
          </div>
        </div>

        {/* Recent Signatories Section */}
        <div>
          <h2 className="text-lg font-extrabold text-white mb-4">
            Recent Global Signatories
          </h2>
          <div className="divide-y divide-zinc-900 rounded-2xl border border-zinc-800 bg-zinc-950 overflow-hidden">
            {pact.signatories.map((sig) => (
              <div
                key={sig.id}
                className="flex items-center justify-between px-6 py-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="rounded bg-black px-2.5 py-1 text-xs font-bold text-zinc-300 border border-zinc-800">
                    {sig.country}
                  </span>
                  <span className="font-bold text-white">{sig.nickname}</span>
                </div>
                <span className="text-xs text-zinc-500">{sig.signedAt}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      <FooterNavbar />
    </div>
  );
}
