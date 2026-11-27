"use client";

import { useState, useEffect } from "react";
import { useUpdateIncidentMutation } from "@/hooks/incident/useUpdateIncidentMutation";
import { UpdateIncidentDto } from "@/types/incident/UpdateIncidentDto";
import { EditIncidentModalProps } from "@/types/incident/EditIncidentModalProps";
import { INCIDENT_CATEGORIES } from "@/constants/INCIDENT_CATEGORIES";
import { IncidentStatus } from "@/types/incident/IncidentStatus";
import DatePickerModal from "./DatePickerModal";
import { Calendar } from "lucide-react";
import { COUNTRIES } from "@/constants/COUNTRIES";

export default function EditIncidentModal({
  isOpen,
  onClose,
  isAdmin = false,
  incident,
}: EditIncidentModalProps) {
  const [title, setTitle] = useState(incident.title);
  const [summary, setSummary] = useState(incident.summary);
  const [detail, setDetail] = useState(incident.detail || "");
  const [category, setCategory] = useState(incident.category);
  const [occurredAt, setOccurredAt] = useState(
    incident.occurredAt ? incident.occurredAt.slice(0, 10) : "",
  );
  const [country, setCountry] = useState(incident.country);
  const [impactScale, setImpactScale] = useState(incident.impactScale || "");
  const [sourceUrl, setSourceUrl] = useState(incident.sourceUrl || "");
  const [status, setStatus] = useState<IncidentStatus>(incident.status);
  const [isDateModalOpen, setIsDateModalOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  const { mutate: updateIncidentMutate, isPending } = useUpdateIncidentMutation(
    incident.id,
  );

  const handleIncidentSubmit = (e: React.SubmitEvent) => {
    e.preventDefault();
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

    const updateIncidentPayload: UpdateIncidentDto = {
      title: title.trim(),
      summary: summary.trim(),
      detail: detail.trim(),
      category,
      country,
      occurredAt: occurredAt ? new Date(occurredAt).toISOString() : "",
      impactScale: impactScale.trim() || "",
      sourceUrl: sourceUrl.trim() || "",
      ...(isAdmin ? { status } : {}),
    };

    updateIncidentMutate(updateIncidentPayload, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  useEffect(() => {
    if (isOpen) {
      setTitle(incident.title);
      setSummary(incident.summary);
      setDetail(incident.detail || "");
      setCategory(incident.category);
      setOccurredAt(
        incident.occurredAt ? incident.occurredAt.slice(0, 10) : "",
      );
      setCountry(incident.country);
      setImpactScale(incident.impactScale || "");
      setSourceUrl(incident.sourceUrl || "");
      setStatus(incident.status);
    }
  }, [isOpen, incident]);

  if (!isOpen) return null;

  ////////////////////////////////////////////////////////////////////////////////////////////////////////////////

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-yellow-300/40 bg-zinc-950 p-6 sm:p-8 scrollbar-none">
        <div className="mb-6 flex items-center justify-between border-b border-zinc-700 pb-4">
          <h2 className="text-lg font-extrabold text-white">
            Edit Incident Report
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-2.5 py-1 text-xs font-bold text-zinc-400 hover:bg-zinc-900 hover:text-red-500 cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleIncidentSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-yellow-400">
              Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-xl border border-zinc-600  bg-zinc-900/80 px-4 py-3 text-left transition  text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* Category & Country */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-yellow-400">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
              >
                {INCIDENT_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-yellow-400">
                Country
              </label>
              <select
                required
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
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

          {/* Occurred Date & Impact Scale */}
          <div className="grid gap-6 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-bold text-yellow-400">
                Date of Occurrence
              </label>
              <button
                type="button"
                onClick={() => setIsDateModalOpen(true)}
                className="flex w-full items-center justify-between rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-left text-sm transition hover:border-zinc-700 focus:border-yellow-300 focus:outline-none cursor-pointer"
              >
                <span className={occurredAt ? "text-white" : "text-zinc-500"}>
                  {occurredAt || "YYYY-MM-DD"}
                </span>

                <Calendar size={14} />
              </button>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-yellow-400">
                Estimated Impact
              </label>
              <input
                type="text"
                placeholder='e.g. "12,000 jobs cut", "$4.5M lost"'
                value={impactScale}
                onChange={(e) => setImpactScale(e.target.value)}
                className="w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
              />
            </div>
          </div>

          {/* Source URL */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-yellow-400">
              Link URL
            </label>
            <input
              type="url"
              placeholder="https://..."
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* Summary */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-yellow-400">
              Summary
            </label>
            <textarea
              rows={3}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>

          {/* Detailed Analysis */}
          <div>
            <label className="mb-1.5 block text-xs font-bold text-yellow-400">
              Detailed Incident Analysis
            </label>
            <textarea
              rows={9}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900/80 px-4 py-3  text-sm text-white focus:border-yellow-300 focus:outline-none"
            />
          </div>
          {/* Admin 전용 Status 변경 */}
          {isAdmin && (
            <div>
              <label className="mt-8 mb-1.5 block text-xs font-bold text-yellow-400">
                Status <span className="italic text-red-400">(Admin Only)</span>
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as IncidentStatus)}
                className=" w-full rounded-xl border border-yellow-300/40 bg-zinc-900/80 px-4 py-3 text-sm text-white focus:border-yellow-300 focus:outline-none"
              >
                {(["PENDING", "VERIFIED", "REJECTED"] as const).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}

          {errorMessage && (
            <p className="-mb-1 text-[13px] text-center font-medium text-red-500">
              {errorMessage}
            </p>
          )}
          <div className="flex justify-end gap-3 border-t border-zinc-700 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-zinc-700 hover:border-red-500 bg-zinc-900 px-5 py-2.5 text-xs font-bold text-zinc-300 hover:text-red-500 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="rounded-xl bg-yellow-300 px-6 py-2.5 text-xs font-extrabold text-black transition hover:bg-yellow-400 disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
      <DatePickerModal
        isOpen={isDateModalOpen}
        onClose={() => setIsDateModalOpen(false)}
        selectedDate={occurredAt}
        onSelectDate={(date) => setOccurredAt(date)}
      />
    </div>
  );
}
