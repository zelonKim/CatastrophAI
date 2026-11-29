// app/terms/page.tsx
"use client";

import FooterNavbar from "@/components/FooterNavbar";
import HeaderNavbar from "@/components/HeaderNavbar";
import Link from "next/link";

export default function TermsPage() {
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
            LEGAL AGREEMENT
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-5xl">
            Terms of Service
          </h1>
          <p className="mt-3 text-sm text-zinc-400">
            Last updated:{" "}
            <strong className="text-zinc-200">{lastUpdated}</strong>
          </p>
        </div>

        {/* Terms Content Body */}
        <div className="mt-12 space-y-6 text-sm leading-relaxed text-zinc-200">
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              1. Acceptance of Terms
            </h2>
            <p className="mt-3 text-zinc-200">
              By accessing or using CatastrophAI (&quot;the Platform&quot;), you
              agree to be bound by these Terms of Service and all applicable
              international laws and regulations. If you do not agree with any
              part of these terms, you are prohibited from utilizing or
              accessing this platform.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              2. Purpose and Scope
            </h2>
            <p className="mt-3 text-zinc-200">
              CatastrophAI is a global civic community platform dedicated to
              tracking AI safety violations, proposing binding moratorium pacts,
              and facilitating open discussions regarding artificial
              intelligence risks. Content shared on this platform is for public
              awareness, advocacy, and collaborative safety verification.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              3. User Conduct and Integrity
            </h2>
            <p className="mt-3 text-zinc-200">
              Users agree to submit truthful, verifiable evidence regarding AI
              incidents and maintain respectful discourse across forums and live
              action rooms. Prohibited activities include:
            </p>
            <ul className="mt-4 list-disc space-y-2 pl-5 text-zinc-400">
              <li>
                Submitting intentionally fabricated incident logs or malicious
                deepfakes.
              </li>
              <li>
                Harassing, threatening, or impersonating other global advocates
                or researchers.
              </li>
              <li>
                Bypassing platform security, rate limits, or socket
                communication gateways.
              </li>
            </ul>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              4. Disclaimer of Liability
            </h2>
            <p className="mt-3 text-zinc-200">
              The platform and its contents are provided on an &quot;as-is&quot;
              and &quot;as-available&quot; basis. CatastrophAI does not
              guarantee absolute accuracy of user-submitted incident reports or
              third-party external links. Users acknowledge that participation
              in public pacts and discussions is undertaken at their own
              discretion.
            </p>
          </section>

          <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8">
            <h2 className="text-lg font-extrabold text-yellow-400">
              5. Modifications to Terms
            </h2>
            <p className="mt-3 text-zinc-200">
              We reserve the right to modify these terms at any time. Continued
              use of CatastrophAI following any adjustments constitutes
              acceptance of the updated terms.
            </p>
          </section>
        </div>
      </main>

      <FooterNavbar />
    </div>
  );
}
