"use client";

import { AgreeModalProps } from "@/types/common/AgreeModalProps";
import { X } from "lucide-react";

export default function PrivacyPolicyModal({
  isOpen,
  onClose,
}: AgreeModalProps) {
  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
    >
      {/* 모달 컨테이너 (내부 클릭 시 닫힘 방지) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex w-full max-w-2xl max-h-[85vh] flex-col rounded-2xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <h2 className="text-lg font-bold text-white">Privacy Policy</h2>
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
          {/* 1. Information We Collect */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              1. Information We Collect
            </h3>
            <p className="mb-2">
              To provide secure access and maintain community integrity,
              CatastrophAI collects minimal necessary information when you
              register, sign public pacts, report AI incidents, or participate
              in discussions:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-zinc-400">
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
          </div>

          {/* 2. How We Use Your Information */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              2. How We Use Your Information
            </h3>
            <p className="mb-2">
              Collected information is utilized strictly for platform operations
              and advocacy coordination:
            </p>
            <ul className="list-disc space-y-1.5 pl-5 text-zinc-400">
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
          </div>

          {/* 3. Data Security and Storage */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              3. Data Security and Storage
            </h3>
            <p>
              We employ industry-standard encryption protocols (HTTPS, secure
              token hashing) to safeguard your personal data. Public actions
              such as pact signatures and forum posts are visible in the global
              archive according to your chosen profile visibility.
            </p>
          </div>

          {/* 4. Your Data Rights */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              4. Your Data Rights
            </h3>
            <p>
              You retain full control over your account data. You may request
              account deletion, withdrawal of pact signatures, or correction of
              your profile metadata at any time through your account settings or
              by contacting our support team.
            </p>
          </div>

          {/* 5. Contact Us */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-800 p-5">
            <h3 className="mb-2 text-base font-bold text-yellow-400">
              5. Contact Us
            </h3>
            <p className="mb-2">
              If you have any questions or concerns regarding this Privacy
              Policy or data handling practices, please reach out via our open
              community channels or contact email:
            </p>
            <p className="font-semibold text-yellow-300">
              * Contact Email: ksz18601@gmail.com
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 border-t border-zinc-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-300 hover:bg-zinc-800 hover:text-white transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
