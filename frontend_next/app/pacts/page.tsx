// app/pacts/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { useRouter } from "next/navigation";

interface Pact {
  id: string;
  title: string;
  description: string;
  category: string;
  signaturesCount: number;
  targetCount: number;
  isSignedByMe?: boolean;
}

const INITIAL_PACTS: Pact[] = [
  {
    id: "pact-001",
    title: "Global Moratorium on Unregulated Frontier AI Deployment",
    description:
      "We demand immediate transparency, mandatory third-party safety audits, and strict legal accountability before deploying autonomous frontier AI systems into critical infrastructure.",
    category: "INFRASTRUCTURE & SAFETY",
    signaturesCount: 14820,
    targetCount: 50000,
    isSignedByMe: false,
  },
  {
    id: "pact-002",
    title: "Ban on Fully Autonomous Lethal Weapon Systems",
    description:
      "Prohibit the development, integration, and deployment of AI systems capable of selecting and engaging targets without meaningful human intervention.",
    category: "MILITARY & ETHICS",
    signaturesCount: 32150,
    targetCount: 50000,
    isSignedByMe: true,
  },
  {
    id: "pact-003",
    title: "Mandatory Watermarking & Provenance for Synthetic Media",
    description:
      "Require all commercial AI generative models and platforms to embed cryptographic watermarks and unalterable provenance metadata to combat automated disinformation.",
    category: "MISINFORMATION",
    signaturesCount: 28400,
    targetCount: 40000,
    isSignedByMe: false,
  },
];

export default function PactsPage() {
  const router = useRouter();
  const [pacts, setPacts] = useState<Pact[]>(INITIAL_PACTS);
  const [signingId, setSigningId] = useState<string | null>(null);

  const handleSign = async (pactId: string) => {
    setSigningId(pactId);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
      const token = localStorage.getItem("accessToken");

      const response = await fetch(`${apiUrl}/pacts/${pactId}/sign`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!response.ok) {
        throw new Error("Failed to sign the pact.");
      }

      // 프론트엔드 상태 즉시 반영 (낙관적 업데이트)
      setPacts((prev) =>
        prev.map((p) =>
          p.id === pactId
            ? {
                ...p,
                signaturesCount: p.isSignedByMe
                  ? p.signaturesCount - 1
                  : p.signaturesCount + 1,
                isSignedByMe: !p.isSignedByMe,
              }
            : p,
        ),
      );
    } catch (err) {
      alert("Please log in to sign public pacts.");
    } finally {
      setSigningId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-6 py-16">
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

          <Link
            href="/pacts/new"
            className="inline-flex items-center justify-center rounded-lg bg-yellow-300 px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-yellow-400"
          >
            Propose New Pact
          </Link>
        </div>

        {/* Pacts Grid */}
        <div className="grid gap-6">
          {pacts.map((pact) => {
            const progress = Math.min(
              Math.round((pact.signaturesCount / pact.targetCount) * 100),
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
                      Goal: {pact.targetCount.toLocaleString()} signatures
                    </span>
                  </div>

                  <h2 className="mt-3 text-xl font-extrabold text-white sm:text-2xl">
                    {pact.title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base">
                    {pact.description}
                  </p>

                  {/* Progress Bar */}
                  <div className="mt-6 max-w-xl">
                    <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                      <span className="text-yellow-300">
                        {pact.signaturesCount.toLocaleString()} Citizens Signed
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
                    onClick={() => router.push(`pacts/${pact.id}`)}
                    disabled={signingId === pact.id}
                    className={`cursor-pointer w-full rounded-xl px-7 py-4 text-sm font-extrabold transition md:w-auto ${"bg-yellow-300 text-black hover:bg-yellow-400"} disabled:opacity-50`}
                  >
                    View details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>
      <FooterNavbar />
    </div>
  );
}
