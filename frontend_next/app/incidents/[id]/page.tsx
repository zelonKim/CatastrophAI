// app/incidents/[id]/page.tsx
"use client";

import { useState, use } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

type IncidentStatus = "VERIFIED" | "PENDING";

interface EvidenceItem {
  id: string;
  type: "NEWS ARTICLE" | "SYSTEM LOG" | "LEGAL FILING" | "VIDEO / AUDIO";
  title: string;
  url: string;
  addedBy: string;
}

interface IncidentComment {
  id: string;
  author: string;
  country: string;
  content: string;
  createdAt: string;
}

interface IncidentDetail {
  id: string;
  caseCode: string;
  category: string;
  status: IncidentStatus;
  title: string;
  summary: string;
  fullReport: string;
  country: string;
  occurredDate: string;
  affectedSystem: string;
  estimatedImpact: string;
  reportedBy: string;
  reportedAt: string;
  upvotesCount: number;
  isUpvotedByMe: boolean;
  evidences: EvidenceItem[];
  comments: IncidentComment[];
}

const MOCK_INCIDENT_DETAIL: IncidentDetail = {
  id: "inc-101",
  caseCode: "CASE-2026-0101",
  category: "MISINFORMATION",
  status: "VERIFIED",
  title: "Deepfake Voice Scam Impersonating Emergency Services",
  summary:
    "Automated voice cloning model used at scale to intercept emergency dispatch lines and redirect first responders across multiple municipalities.",
  fullReport: `On November 12, 2026, coordinated automated voice synthesis agents targeted regional emergency dispatch routing centers across three metropolitan jurisdictions. By cloning the vocal timbre and call-sign protocols of senior dispatch supervisors, the automated system injected false stand-down orders and redirected active ambulance and fire response units away from genuine emergencies.

Forensic audio analysis confirmed that the synthetic audio streams exhibited sub-40ms real-time conversational latency, indicating the deployment of an unwatermarked, commercially fine-tuned frontier speech-to-speech model.

Impact & System Failure:
• 17 emergency response units were misrouted over a 4-hour window before manual radio verification protocols were enforced.
• Traditional caller-ID authentication failed because the attack utilized compromised VoIP SIP trunking combined with real-time voice cloning.
• Municipal emergency boards have temporarily suspended automated call-triage routing pending federal telecommunications security audits.`,
  country: "US",
  occurredDate: "November 12, 2026",
  affectedSystem: "Municipal VoIP Emergency Dispatch & Triage Network",
  estimatedImpact: "17 Misrouted Units / 3 Municipalities Affected",
  reportedBy: "CitizenWatch_NY",
  reportedAt: "2 hours ago",
  upvotesCount: 318,
  isUpvotedByMe: false,
  evidences: [
    {
      id: "ev-1",
      type: "NEWS ARTICLE",
      title:
        "Metropolitan Dispatch Audit Confirms Synthetic Voice Spoofing Attack",
      url: "https://example.com/dispatch-audit-report",
      addedBy: "CitizenWatch_NY",
    },
    {
      id: "ev-2",
      type: "SYSTEM LOG",
      title:
        "SIP Trunking Anomaly & Spectral Watermark Absence Dump (SHA-256 Verified)",
      url: "https://example.com/forensic-audio-hash",
      addedBy: "AudioForensicsLab",
    },
    {
      id: "ev-3",
      type: "LEGAL FILING",
      title: "Emergency Telecommunications Emergency Directive #2026-88",
      url: "https://example.com/fcc-emergency-directive",
      addedBy: "LexHumanis",
    },
  ],
  comments: [
    {
      id: "cmt-1",
      author: "AudioForensicsLab",
      country: "DE",
      content:
        "We cross-checked the spectral artifacts from the uploaded sample. Zero cryptographic provenance metadata was present, violating basic model safety standards.",
      createdAt: "1 hour ago",
    },
    {
      id: "cmt-2",
      author: "SeoulCitizen",
      country: "KR",
      content:
        "Similar voice phishing attacks targeting public institutions have been surging in East Asia as well. We need mandatory carrier-level deepfake detection.",
      createdAt: "35 minutes ago",
    },
  ],
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function IncidentDetailPage({ params }: PageProps) {
  const { id } = use(params);

  const [incident, setIncident] =
    useState<IncidentDetail>(MOCK_INCIDENT_DETAIL);
  const [commentInput, setCommentInput] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const handleUpvoteToggle = () => {
    setIncident((prev) => ({
      ...prev,
      isUpvotedByMe: !prev.isUpvotedByMe,
      upvotesCount: prev.isUpvotedByMe
        ? prev.upvotesCount - 1
        : prev.upvotesCount + 1,
    }));
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;

    setIsSubmitting(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000";
      const token = localStorage.getItem("accessToken");

      // 백엔드 연동 엔드포인트 예시
      await fetch(`${apiUrl}/incidents/${id}/comments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ content: commentInput }),
      }).catch(() => null);

      const newComment: IncidentComment = {
        id: `cmt-${Date.now()}`,
        author: "You",
        country: "KR",
        content: commentInput.trim(),
        createdAt: "Just now",
      };

      setIncident((prev) => ({
        ...prev,
        comments: [newComment, ...prev.comments],
      }));
      setCommentInput("");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-black text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-16">
        {/* Back Link */}
        <div className="mb-8">
          <Link
            href="/incidents"
            className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 transition hover:text-yellow-300"
          >
            ← Back to Incident Archive
          </Link>
        </div>

        {/* Top Badges & Case Code */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded bg-yellow-300/10 px-2.5 py-1 font-mono text-xs font-bold text-yellow-300">
              {incident.caseCode}
            </span>
            <span className="rounded border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs font-bold uppercase tracking-wider text-zinc-300">
              {incident.category}
            </span>
            <span className="rounded bg-zinc-900 px-2.5 py-1 text-xs font-bold text-zinc-400">
              {incident.country}
            </span>
          </div>

          <span
            className={`rounded px-3 py-1 text-xs font-black tracking-wider ${
              incident.status === "VERIFIED"
                ? "bg-yellow-300 text-black"
                : "border border-zinc-700 bg-zinc-900 text-zinc-400"
            }`}
          >
            {incident.status}
          </span>
        </div>

        {/* Title & Summary */}
        <h1 className="mt-5 text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
          {incident.title}
        </h1>
        <p className="mt-4 text-base leading-relaxed text-zinc-300 sm:text-lg">
          {incident.summary}
        </p>

        {/* Reporter & Upvote Bar */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-zinc-800 py-4 text-xs text-zinc-400">
          <div className="flex items-center gap-3">
            <span>
              Reported by{" "}
              <strong className="text-white">{incident.reportedBy}</strong>
            </span>
            <span>•</span>
            <span>{incident.reportedAt}</span>
          </div>

          <button
            type="button"
            onClick={handleUpvoteToggle}
            className={`inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-extrabold transition ${
              incident.isUpvotedByMe
                ? "border-yellow-300 bg-yellow-300 text-black hover:bg-yellow-400"
                : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-yellow-300/60 hover:text-yellow-300"
            }`}
          >
            <span>▲</span>
            <span>Corroborate / Upvote ({incident.upvotesCount})</span>
          </button>
        </div>

        {/* Key Incident Metadata Grid */}
        <div className="my-10 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Date of Occurrence
            </span>
            <p className="mt-1.5 text-sm font-bold text-white">
              {incident.occurredDate}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Affected System
            </span>
            <p className="mt-1.5 text-sm font-bold text-white">
              {incident.affectedSystem}
            </p>
          </div>
          <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
              Documented Impact
            </span>
            <p className="mt-1.5 text-sm font-bold text-yellow-300">
              {incident.estimatedImpact}
            </p>
          </div>
        </div>

        {/* Full Incident Report */}
        <section className="mb-12 rounded-2xl border border-zinc-800 bg-zinc-950 p-8">
          <h2 className="mb-5 text-lg font-extrabold text-white">
            Detailed Incident Analysis
          </h2>
          <div className="whitespace-pre-line text-sm leading-relaxed text-zinc-300">
            {incident.fullReport}
          </div>
        </section>

        {/* Verified Evidence & Source Archive */}
        <section className="mb-14">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-white">
              Archived Evidence & Sources ({incident.evidences.length})
            </h2>
            <span className="text-xs text-zinc-500">
              External links open in a new tab
            </span>
          </div>

          <div className="divide-y divide-zinc-900 overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
            {incident.evidences.map((ev) => (
              <div
                key={ev.id}
                className="flex flex-col justify-between gap-3 p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="rounded border border-zinc-800 bg-black px-2 py-0.5 text-[10px] font-bold tracking-wider text-yellow-300">
                      {ev.type}
                    </span>
                    <span className="text-xs text-zinc-500">
                      Added by {ev.addedBy}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm font-bold text-white">
                    {ev.title}
                  </p>
                </div>

                <a
                  href={ev.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-zinc-800 bg-black px-3.5 py-2 text-xs font-bold text-zinc-300 transition hover:border-yellow-300 hover:text-yellow-300"
                >
                  Inspect Source ↗
                </a>
              </div>
            ))}
          </div>
        </section>

        {/* Verification & Citizen Notes (Comments) */}
        <section>
          <h2 className="mb-6 text-lg font-extrabold text-white">
            Citizen Verification & Notes ({incident.comments.length})
          </h2>

          {/* Add Note Form */}
          <form onSubmit={handleCommentSubmit} className="mb-8">
            <textarea
              rows={3}
              placeholder="Share additional context, technical verification, or regional impact notes..."
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-4 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
            />
            <div className="mt-3 flex justify-end">
              <button
                type="submit"
                disabled={isSubmitting || !commentInput.trim()}
                className="rounded-lg bg-yellow-300 px-5 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-40"
              >
                {isSubmitting ? "Posting..." : "Post Verification Note"}
              </button>
            </div>
          </form>

          {/* Comments List */}
          <div className="space-y-4">
            {incident.comments.map((cmt) => (
              <div
                key={cmt.id}
                className="rounded-xl border border-zinc-800 bg-zinc-950 p-5"
              >
                <div className="mb-2 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="rounded border border-zinc-800 bg-black px-2 py-0.5 font-bold text-zinc-300">
                      {cmt.country}
                    </span>
                    <span className="font-bold text-white">{cmt.author}</span>
                  </div>
                  <span className="text-zinc-500">{cmt.createdAt}</span>
                </div>
                <p className="text-sm leading-relaxed text-zinc-300">
                  {cmt.content}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <FooterNavbar />
    </div>
  );
}
