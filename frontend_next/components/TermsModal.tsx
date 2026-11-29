"use client";

import { AgreeModalProps } from "@/types/common/AgreeModalProps";
import { X } from "lucide-react";

export default function TermsModal({ isOpen, onClose }: AgreeModalProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
    >
      {/* 모달 컨테이너 (내부 클릭 시 닫히지 않도록 stopPropagation) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-2xl max-h-[85vh] flex-col rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">Terms of Service</h2>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-4 overflow-y-auto p-6 text-sm leading-relaxed text-zinc-300">
          {/* 1. Acceptance of Terms */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              1. Acceptance of Terms
            </h3>
            <p>
              By accessing or using CatastrophAI (&quot;the Platform&quot;), you
              agree to be bound by these Terms of Service and all applicable
              international laws and regulations. If you do not agree with any
              part of these terms, you are prohibited from utilizing or
              accessing this platform.
            </p>
          </div>

          {/* 2. Purpose and Scope */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              2. Purpose and Scope
            </h3>
            <p>
              CatastrophAI is a global civic community platform dedicated to
              tracking AI safety violations, proposing binding moratorium pacts,
              and facilitating open discussions regarding artificial
              intelligence risks. Content shared on this platform is for public
              awareness, advocacy, and collaborative safety verification.
            </p>
          </div>

          {/* 3. User Conduct and Integrity */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              3. User Conduct and Integrity
            </h3>
            <p className="mb-2">
              Users agree to submit truthful, verifiable evidence regarding AI
              incidents and maintain respectful discourse across forums and live
              action rooms. Prohibited activities include:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-zinc-400">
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
          </div>

          {/* 4. Disclaimer of Liability */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              4. Disclaimer of Liability
            </h3>
            <p>
              The platform and its contents are provided on an &quot;as-is&quot;
              and &quot;as-available&quot; basis. CatastrophAI does not
              guarantee absolute accuracy of user-submitted incident reports or
              third-party external links. Users acknowledge that participation
              in public pacts and discussions is undertaken at their own
              discretion.
            </p>
          </div>

          {/* 5. Modifications to Terms */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              5. Modifications to Terms
            </h3>
            <p>
              We reserve the right to modify these terms at any time. Continued
              use of CatastrophAI following any adjustments constitutes
              acceptance of the updated terms.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-zinc-800 px-6 py-4 ">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300  hover:bg-zinc-800 hover:text-white transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
