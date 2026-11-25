// app/incidents/page.tsx
"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";

type IncidentStatus = "VERIFIED" | "PENDING";

interface Incident {
  id: string;
  category: string;
  status: IncidentStatus;
  title: string;
  summary: string;
  country: string;
  reportedBy: string;
  reportedAt: string;
  evidenceCount: number;
}

const CATEGORIES = [
  "ALL",
  "MISINFORMATION",
  "LABOR & ECONOMY",
  "PRIVACY BREACH",
  "AUTONOMOUS RISK",
  "ALGORITHM BIAS",
];

const MOCK_INCIDENTS: Incident[] = [
  {
    id: "inc-101",
    category: "MISINFORMATION",
    status: "VERIFIED",
    title: "Deepfake Voice Scam Impersonating Emergency Services",
    summary:
      "Automated voice cloning model used at scale to intercept emergency dispatch lines and redirect first responders across multiple municipalities.",
    country: "US",
    reportedBy: "CitizenWatch_NY",
    reportedAt: "2 hours ago",
    evidenceCount: 4,
  },
  {
    id: "inc-102",
    category: "LABOR & ECONOMY",
    status: "VERIFIED",
    title: "Mass Layoffs Replaced by Unaudited Automated Triage",
    summary:
      "Over 3,000 customer support and insurance claims specialists terminated without human-in-the-loop oversight protocols, resulting in wrongful claim denials.",
    country: "GB",
    reportedBy: "LondonUnionRep",
    reportedAt: "5 hours ago",
    evidenceCount: 7,
  },
  {
    id: "inc-103",
    category: "PRIVACY BREACH",
    status: "PENDING",
    title: "Unauthorized Scraping of Private Medical Records for Training",
    summary:
      "Dataset leak reveals millions of unredacted patient diagnostics ingested into open-weight foundation models without patient consent.",
    country: "KR",
    reportedBy: "DataAuditor_KR",
    reportedAt: "1 day ago",
    evidenceCount: 2,
  },
  {
    id: "inc-104",
    category: "AUTONOMOUS RISK",
    status: "VERIFIED",
    title: "Autonomous Logistics Drone Swarm Navigation Failure",
    summary:
      "GPS spoofing vulnerability caused 14 commercial delivery drones to deviate into restricted urban airspace before manual override succeeded.",
    country: "DE",
    reportedBy: "AeroSafetyBerlin",
    reportedAt: "2 days ago",
    evidenceCount: 5,
  },
  {
    id: "inc-105",
    category: "ALGORITHM BIAS",
    status: "PENDING",
    title: "Automated Hiring Filter Rejecting Non-Native Accent Profiles",
    summary:
      "Video interview screening AI systematically downgraded qualified candidates based on regional speech cadence and facial micro-expression scoring.",
    country: "CA",
    reportedBy: "FairHireAdvocate",
    reportedAt: "3 days ago",
    evidenceCount: 3,
  },
];

export default function IncidentsPage() {
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | IncidentStatus>(
    "ALL",
  );
  const [searchQuery, setSearchQuery] = useState<string>("");

  const filteredIncidents = useMemo(() => {
    return MOCK_INCIDENTS.filter((incident) => {
      const matchesCategory =
        selectedCategory === "ALL" || incident.category === selectedCategory;
      const matchesStatus =
        statusFilter === "ALL" || incident.status === statusFilter;
      const matchesSearch =
        incident.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
        incident.country.toLowerCase().includes(searchQuery.toLowerCase());

      return matchesCategory && matchesStatus && matchesSearch;
    });
  }, [selectedCategory, statusFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[#111111] text-white selection:bg-yellow-300 selection:text-black">
      <HeaderNavbar />

      <main className="mx-auto max-w-6xl px-6 py-16">
        {/* Header Section */}
        <div className="mb-10 flex flex-col justify-between gap-6 border-b border-zinc-800 pb-10 md:flex-row md:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded bg-yellow-300/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-yellow-300">
              <span className="h-2 w-2  bg-yellow-300" />
              Global Reports
            </div>
            <h1 className="mt-3 text-3xl font-black tracking-tight text-white sm:text-5xl">
              Reported AI Incidents
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-zinc-400 sm:text-base">
              Verified public records of real-world harms, safety failures, and
              rights violations caused by unregulated AI systems.
            </p>
          </div>

          <Link
            href="/incidents/new"
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-yellow-300 px-6 py-3.5 text-sm font-extrabold text-black transition hover:bg-yellow-400"
          >
            <svg
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4.5v15m7.5-7.5h-15"
              />
            </svg>
            Report an Incident
          </Link>
        </div>

        {/* Search & Status Filter Controls */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search by keyword, harm, or country code (e.g., US, KR)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-2.5 pl-10 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
            />
            <svg
              className="absolute left-3.5 top-3 h-4 w-4 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 103.5 10.5a7.5 7.5 0 0013.15 6.15z"
              />
            </svg>
          </div>

          {/* Status Toggle */}
          <div className="flex items-center gap-2">
            {(["ALL", "VERIFIED", "PENDING"] as const).map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setStatusFilter(status)}
                className={`rounded-lg px-3.5 py-2 text-xs font-extrabold tracking-wider transition ${
                  statusFilter === status
                    ? "bg-yellow-300 text-black"
                    : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-white"
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="mb-10 flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold tracking-wider transition ${
                selectedCategory === category
                  ? "border border-yellow-300 bg-yellow-300/15 text-yellow-300"
                  : "border border-zinc-800 bg-zinc-950 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

        {/* Incidents List */}
        {filteredIncidents.length === 0 ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-12 text-center">
            <p className="text-base font-bold text-white">
              No incidents match your current filters.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Try adjusting your search keywords or resetting the category
              filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("ALL");
                setStatusFilter("ALL");
                setSearchQuery("");
              }}
              className="mt-5 rounded-lg border border-zinc-700 px-4 py-2 text-xs font-bold text-yellow-300 transition hover:border-yellow-300"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {filteredIncidents.map((incident) => (
              <article
                key={incident.id}
                className="flex flex-col justify-between rounded-2xl border border-zinc-800 bg-zinc-950 p-7 transition hover:border-yellow-300/60"
              >
                <div>
                  {/* Top Metadata Row */}
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded border border-zinc-800 bg-black px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-zinc-300">
                        {incident.category}
                      </span>
                      <span className="rounded bg-zinc-900 px-2 py-0.5 text-[11px] font-bold text-zinc-400">
                        {incident.country}
                      </span>
                    </div>

                    <span
                      className={`rounded px-2.5 py-0.5 text-[11px] font-extrabold tracking-wider ${
                        incident.status === "VERIFIED"
                          ? "bg-yellow-300 text-black"
                          : "border border-zinc-700 bg-zinc-900 text-zinc-400"
                      }`}
                    >
                      {incident.status}
                    </span>
                  </div>

                  {/* Title & Summary */}
                  <h2 className="mt-4 text-xl font-extrabold leading-snug text-white">
                    <Link
                      href={`/incidents/${incident.id}`}
                      className="transition hover:text-yellow-300"
                    >
                      {incident.title}
                    </Link>
                  </h2>

                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-400">
                    {incident.summary}
                  </p>
                </div>

                {/* Footer Metadata */}
                <div className="mt-6 flex items-center justify-between border-t border-zinc-900 pt-4 text-xs text-zinc-500">
                  <div className="flex items-center gap-3">
                    <span>
                      By{" "}
                      <strong className="text-zinc-300">
                        {incident.reportedBy}
                      </strong>
                    </span>
                    <span>•</span>
                    <span>{incident.reportedAt}</span>
                  </div>

                  <Link
                    href={`/incidents/${incident.id}`}
                    className="font-bold text-yellow-300 hover:underline"
                  >
                    View details →
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
      <FooterNavbar />
    </div>
  );
}
