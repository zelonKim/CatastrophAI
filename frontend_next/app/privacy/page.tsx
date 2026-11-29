"use client";

import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

export default function PrivacyPage() {
  const lastUpdated = "November 25, 2026";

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
        <div className="border-b border-zinc-800 pb-10">
          <span className="rounded bg-yellow-300/10 px-3 py-1 font-mono text-xs font-bold text-yellow-300">
            DATA PROTECTION
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Privacy Policy
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            Last updated:{" "}
            <strong className="text-zinc-200">{lastUpdated}</strong>
          </p>
        </div>

        {/* Privacy Content Body */}
        <div className="mt-12 space-y-6 text-sm leading-relaxed text-zinc-300">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              1. Information We Collect
            </h2>
            <p className="mt-3 text-zinc-200">
              To provide secure access and maintain community integrity,
              CatastrophAI collects minimal necessary information when you
              register, sign public pacts, report AI incidents, or participate
              in discussions:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-zinc-200">
              <li>
                Account credentials (nickname, email address, country code).
              </li>
              <li>
                User-generated contributions (incident reports, evidence links,
                forum posts, chat messages).
              </li>
              <li>
                Authentication tokens and technical connection metadata (IP
                addresses, session timestamps) for gateway security.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              2. How We Use Your Information
            </h2>
            <p className="mt-3 text-zinc-200">
              Collected information is utilized strictly for platform operations
              and advocacy coordination:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-zinc-200">
              <li>Verifying digital signatures on global safety pacts.</li>
              <li>
                Facilitating real-time communication via Socket.io coordination
                channels.
              </li>
              <li>
                Preventing malicious bot submissions, deepfake spam, and
                platform security breaches.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              3. Data Security and Storage
            </h2>
            <p className="mt-3 text-zinc-200">
              We employ industry-standard encryption protocols (HTTPS, secure
              token hashing) to safeguard your personal data. Public actions
              such as pact signatures and forum posts are visible in the global
              archive according to your chosen profile visibility.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              4. Your Data Rights
            </h2>
            <p className="mt-3 text-zinc-200">
              You retain full control over your account data. You may request
              account deletion, withdrawal of pact signatures, or correction of
              your profile metadata at any time through your account settings or
              by contacting our support team.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              5. Contact Us
            </h2>
            <p className="mt-3 text-zinc-200">
              If you have any questions or concerns regarding this Privacy
              Policy or data handling practices, please reach out via our open
              community channels or contact email
            </p>
            <p className="mt-3 ms-1 font-bold text-white">
              <span className="text-yellow-300">* Contact Email:</span>{" "}
              ksz18601@gmail.com
            </p>
          </section>
        </div>
      </main>

      <FooterNavbar />
    </div>
  );
}
