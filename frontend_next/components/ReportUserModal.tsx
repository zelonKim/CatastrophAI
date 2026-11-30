"use client";

import { useState } from "react";
import { X, AlertTriangle } from "lucide-react";
import { useCreateReportMutation } from "@/hooks/report/useReportMutation";

interface ReportUserModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ReportUserModal({
  isOpen,
  onClose,
}: ReportUserModalProps) {
  const [nickname, setNickname] = useState("");
  const [reason, setReason] = useState("");
  const [detail, setDetail] = useState("");

  const { mutate: reportUserMutate, isPending } = useCreateReportMutation({
    onSuccessCallback: () => {
      onClose();
      setNickname("");
      setDetail("");
    },
  });

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!nickname.trim()) {
      alert("Please provide nickname for the report.");
      return;
    }

    if (!reason.trim()) {
      alert("Please provide reason for the report.");
      return;
    }

    if (!detail.trim()) {
      alert("Please provide details for the report.");
      return;
    }

    reportUserMutate({
      nickname,
      reason,
      detail: detail.trim(),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-red-500/30 bg-zinc-950 p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-red-400 font-semibold text-lg">
            <AlertTriangle size={22} />
            <h2>Report User</h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white transition cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase font-bold tracking-wider text-zinc-400 mb-2">
              Nickname
            </label>
            <input
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              placeholder="Please enter the user`s nickname."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-red-500 resize-none"
              required
            />
          </div>

          {/* Reason Select */}
          <div>
            <label className="block text-xs font-bold tracking-wider text-zinc-400 mb-2">
              REASON
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none focus:border-red-500"
            >
              <option value="">select the reason</option>
              <option value="Inappropriate behavior">
                Inappropriate Behavior
              </option>

              <option value="Spam or Scam">Spam or Scam</option>
              <option value="Harassment">Harassment</option>
              <option value="Hate Speech">Hate Speech</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Detail Textarea */}
          <div>
            <label className="block text-xs font-bold tracking-wider text-zinc-400 mb-2">
              DETAILS
            </label>
            <textarea
              rows={4}
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Please describe the reason in detail..."
              className="w-full rounded-lg border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white placeholder-zinc-600 outline-none focus:border-red-500 resize-none"
              required
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="flex-1 rounded-lg border border-zinc-800 py-3 text-sm font-semibold text-zinc-300 hover:bg-zinc-900 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-lg bg-red-500 py-3 text-sm font-extrabold text-white transition hover:bg-red-600 disabled:opacity-50 cursor-pointer"
            >
              {isPending ? "Submitting..." : "Submit"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
