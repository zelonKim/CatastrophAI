"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import HeaderNavbar from "@/components/HeaderNavbar";
import FooterNavbar from "@/components/FooterNavbar";
import { useCreateIncidentMutation } from "@/hooks/incident/useCreateIncidentMutation";
import { CreateIncidentDto } from "@/types/incident/CreateIncidentDto";

import DatePickerModal from "@/components/DatePickerModal";
import { COUNTRIES } from "@/constants/COUNTRIES";
import { INCIDENT_CATEGORIES } from "@/constants/INCIDENT_CATEGORIES";
import { Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getMyProfile } from "@/api/user/getMyProfile";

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
  const hasAlerted = useRef(false);

  const { data: myProfile, isPending: myProfilePending } = useQuery({
    queryKey: ["myProfile"],
    queryFn: getMyProfile,
    retry: false,
  });

  useEffect(() => {
    if (myProfilePending) return;

    if (!myProfile && !hasAlerted.current) {
      hasAlerted.current = true;
      alert("Please log in to submit a new incident.");
      router.replace("/login");
    }
  }, [myProfilePending, myProfile, router]);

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

  if (myProfilePending) {
    return (
      <div className="flex min-h-screen flex-col bg-[#111111] text-white">
        <main className="flex flex-1 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-zinc-800 border-t-yellow-300" />
        </main>
      </div>
    );
  }
  /////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="min-h-screen flex flex-col bg-[#111111] text-white">
      <HeaderNavbar />

      <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-12">
        <div className="mb-8">
          <span className="inline-block rounded    text-xs font-bold uppercase tracking-wider text-yellow-400">
            Public Archive
          </span>
          <h1 className="mt-1 text-3xl font-extrabold text-white sm:text-4xl">
            Report an AI Incident
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Document real-world AI failures, safety violations, and harmful
            system outcomes.
          </p>
        </div>

        <form
          onSubmit={handleIncidentSubmit}
          className="space-y-8 rounded-2xl border border-yellow-300/40 bg-zinc-900 p-8"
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
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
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
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none cursor-pointer"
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
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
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
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm leading-relaxed text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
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
                className="flex w-full items-center justify-between rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-left text-sm transition hover:border-zinc-700 focus:border-yellow-300 focus:outline-none cursor-pointer"
              >
                <span className={occurredAt ? "text-white" : "text-zinc-500"}>
                  {occurredAt || "YYYY-MM-DD"}
                </span>

                <Calendar size={16} />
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
                className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none cursor-pointer"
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
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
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
              className="w-full rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* Error Message */}
          {errorMessage && (
            <p className="-mb-1 text-sm text-center font-medium text-red-500">
              {errorMessage}
            </p>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end gap-3   border-t border-zinc-800 pt-6">
            <button
              type="button"
              onClick={() => router.back()}
              className="rounded-xl border border-zinc-700 px-6 py-3.5 text-sm font-bold text-zinc-400 transition hover:border-red-500  cursor-pointer hover:text-red-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createIncidentPending}
              className="rounded-xl bg-yellow-300 px-8 py-3.5 text-sm font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
            >
              {createIncidentPending ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </main>

      <FooterNavbar />
    </div>
  );
}
