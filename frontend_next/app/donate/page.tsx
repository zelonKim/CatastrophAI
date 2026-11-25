// app/donate/page.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

const PRESET_AMOUNTS = [5, 10, 20, 30, 50, 100];

export default function DonatePage() {
  const [selectedAmount, setSelectedAmount] = useState<number | "CUSTOM">(50);
  const [customAmount, setCustomAmount] = useState<string>("");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const handleDonateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountToCharge =
      selectedAmount === "CUSTOM" ? Number(customAmount) : selectedAmount;

    if (!amountToCharge || amountToCharge <= 0) {
      alert("Please select or enter a valid donation amount.");
      return;
    }

    setIsProcessing(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
      const token = localStorage.getItem("accessToken");

      // 결제 세션 생성 백엔드 연동 예시 (Stripe / Toss Payments 등)
      const response = await fetch(`${apiUrl}/donations/checkout`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ amount: amountToCharge, currency: "USD" }),
      }).catch(() => null);

      if (response && response.ok) {
        const data = await response.json();
        if (data.checkoutUrl) {
          window.location.href = data.checkoutUrl;
          return;
        }
      }

      // 백엔드 미연결 시 시뮬레이션 알림
      alert(
        `Thank you for supporting CatastrophAI! ($${amountToCharge} simulation session initialized)`,
      );
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Header Section */}
        <div className="border-b border-zinc-800 pb-10 text-center sm:text-left">
          <span className="rounded bg-yellow-300/10 px-3 py-1 font-mono text-xs font-bold text-yellow-300">
            FINANCIAL INDEPENDENCE
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Support CatastrophAI
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
            We are 100% independently funded by global citizens. Your donations
            directly cover high-performance server infrastructure, Socket.io
            real-time gateways, and open-source safety tool maintenance.
          </p>
        </div>

        {/* Donation Form Container */}
        <div className="mt-12 rounded-2xl border border-zinc-800 bg-zinc-950 p-8 sm:p-12">
          <form onSubmit={handleDonateSubmit}>
            {/* Step 1: Select Amount */}
            <h2 className="text-base font-extrabold text-white">
              1. Select Contribution Amount (USD)
            </h2>
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {PRESET_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(amt);
                    setCustomAmount("");
                  }}
                  className={`rounded-xl border py-4 text-sm font-black transition ${
                    selectedAmount === amt
                      ? "border-yellow-300 bg-yellow-300 text-black"
                      : "border-zinc-800 bg-black text-zinc-300 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>

            {/* Custom Amount Input */}
            <div className="mt-4">
              <div className="relative">
                <span className="absolute left-4 top-3.5 text-sm font-bold text-zinc-500">
                  $
                </span>
                <input
                  type="number"
                  placeholder="Enter custom amount"
                  value={customAmount}
                  onChange={(e) => {
                    setSelectedAmount("CUSTOM");
                    setCustomAmount(e.target.value);
                  }}
                  className={`w-full rounded-xl border bg-black py-3.5 pl-8 pr-4 text-sm text-white placeholder-zinc-600 focus:outline-none ${
                    selectedAmount === "CUSTOM"
                      ? "border-yellow-300"
                      : "border-zinc-800"
                  }`}
                />
              </div>
            </div>

            {/* Impact Breakdown Note */}
            <div className="my-8 rounded-xl border border-zinc-900 bg-black p-5 text-xs leading-relaxed text-zinc-400">
              <strong className="text-yellow-300">
                Where your donation goes:
              </strong>
              <ul className="mt-2 list-disc space-y-1 pl-4">
                <li>
                  AWS Lightsail & NeonDB cluster maintenance for incident
                  archives.
                </li>
                <li>
                  Real-time chat gateway stability for international action
                  networks.
                </li>
                <li>
                  Zero corporate sponsorship guarantees absolute editorial
                  independence.
                </li>
              </ul>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="cursor-pointer w-full rounded-xl bg-yellow-300 py-4 text-base font-black text-black transition hover:bg-yellow-400 disabled:opacity-50"
            >
              {isProcessing ? "Processing Secure Checkout..." : "Donate Now"}
            </button>
          </form>
        </div>
      </main>

      <FooterNavbar />
    </div>
  );
}
