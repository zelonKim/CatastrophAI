"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { useCreateIncidentMutation } from "@/hooks/incident/useCreateIncidentMutation";
import { CreateIncidentDto } from "@/types/incident/CreateIncidentDto";

import DatePickerModal from "@/components/DatePickerModal";
import { COUNTRIES } from "@/constants/COUNTRIES";
import { INCIDENT_CATEGORIES } from "@/constants/INCIDENT_CATEGORIES";

export default function NewIncidentPage() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [summary, setSummary] = useState("");
  const [detail, setDetail] = useState("");
  const [category, setCategory] = useState("");
  const [occurredAt, setOccurredAt] = useState("");
  const [country, setCountry] = useState("");
  const [impactScale, setImpactScale] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: createIncidentMutate, isPending: createIncidentPending } =
    useCreateIncidentMutation();

  const handleIncidentSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
    setErrorMessage("");

    if (!title.trim()) {
      setErrorMessage("Please enter the title");
      return;
    }

    if (!category.trim()) {
      setErrorMessage("Please specify the category");
      return;
    }

    if (!summary.trim()) {
      setErrorMessage("Please enter the  summary");
      return;
    }

    if (!detail.trim()) {
      setErrorMessage("Please enter the  detail");
      return;
    }

    if (!occurredAt) {
      setErrorMessage("Please select the occurrence date");
      return;
    }

    if (!country.trim()) {
      setErrorMessage("Please specify the country");
      return;
    }

    if (sourceUrl.trim()) {
      try {
        new URL(sourceUrl.trim());
      } catch {
        setErrorMessage("Source URL must be a valid URL");
        return;
      }
    }

    const createIncidentPayload: CreateIncidentDto = {
      title: title.trim(),
      summary: summary.trim(),
      detail: detail.trim(),
      category: category.trim(),
      occurredAt: new Date(occurredAt).toISOString(),
      country: country.trim(),
      ...(impactScale.trim() ? { impactScale: impactScale.trim() } : {}),
      ...(sourceUrl.trim() ? { sourceUrl: sourceUrl.trim() } : {}),
    };

    createIncidentMutate(createIncidentPayload);
  };

  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-white">
      <HeaderNavbar />

      <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-12">
        <div className="mb-8">
          <span className="inline-block rounded bg-zinc-900 border border-zinc-800 px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-yellow-300">
            Public Archive
          </span>
          <h1 className="mt-3 text-3xl font-extrabold text-white sm:text-4xl">
            Report an AI Incident
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Document real-world AI failures, safety violations, and harmful
            system outcomes.
          </p>
        </div>

        <form
          onSubmit={handleIncidentSubmit}
          className="space-y-8 rounded-2xl border border-yellow-300/40 bg-zinc-950 p-8"
        >
          {/* 1. Title */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Autonomous trading agent executed unauthorized liquidation"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* 2. Category */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
              Category *
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none cursor-pointer"
            >
              <option value="" disabled>
                Select an category
              </option>
              {INCIDENT_CATEGORIES.map((cat) => (
                <option key={cat.value} value={cat.value}>
                  {cat.label}
                </option>
              ))}
            </select>
          </div>

          {/* 5. Summary (Textarea) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
              Summary *
            </label>
            <textarea
              rows={4}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Please enter the summary of incident."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
              Detail *
            </label>
            <textarea
              rows={12}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Please enter the detail of incident."
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>
          {/* 3. Occurred At & Country (Grid) */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
                Occurrence Date *
              </label>
              <button
                type="button"
                onClick={() => setIsDateModalOpen(true)}
                className="flex w-full items-center justify-between rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-left text-sm transition hover:border-zinc-700 focus:border-yellow-300 focus:outline-none cursor-pointer"
              >
                <span className={occurredAt ? "text-white" : "text-zinc-500"}>
                  {occurredAt || "YYYY-MM-DD"}
                </span>
                {/* 밝은 캘린더 SVG 아이콘 */}
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 text-yellow-300"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
              </button>

              {/* 달력 모달 */}
              <DatePickerModal
                isOpen={isDateModalOpen}
                onClose={() => setIsDateModalOpen(false)}
                selectedDate={occurredAt}
                onSelectDate={(date) => setOccurredAt(date)}
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
                Country *
              </label>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none cursor-pointer"
              >
                <option value="" disabled>
                  Select a country
                </option>
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 4. Impact Scale */}
          <div>
            <label className="mt-6 block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
              Impact Scale{" "}
              <span className="text-zinc-500 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={impactScale}
              onChange={(e) => setImpactScale(e.target.value)}
              placeholder="e.g., '12,000 jobs cut', '$4.5M lost'"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* 6. Source URL */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-yellow-400 mb-2">
              Source URL{" "}
              <span className="text-zinc-500 font-normal">(Optional)</span>
            </label>
            <input
              type="text"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              placeholder="https://"
              className="w-full rounded-xl border border-zinc-800 bg-zinc-900/80 px-4 py-3 text-sm text-white placeholder-zinc-600 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* Error Message */}
          {errorMessage && (
            <p className="-mb-1 text-sm text-center font-medium text-red-500">
              {errorMessage}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 border-t border-zinc-900 pt-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-xl border border-zinc-800 px-6 py-3.5 text-sm font-bold text-zinc-400 transition hover:border-red-500  cursor-pointer hover:text-red-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createIncidentPending}
              className="rounded-xl bg-yellow-300 px-8 py-3.5 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
            >
              {createIncidentPending ? "Submitting..." : "Submit Report"}
            </button>
          </div>
        </form>
      </main>

      <FooterNavbar />
    </div>
  );
}
